import React, { useState, useEffect, useCallback, useRef, useMemo, CSSProperties } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { Chess, Move, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChessOpening, ResourceContext, Video } from '../../../shared/src';
import {
  PlansWithDiagram,
  VideoGallery,
  StudiesGallery,
  ExplorerCard,
  MasterGamesCard,
} from '../components/detail';
import type { Study, SearchLinks } from '../components/detail/StudiesGallery';
import MobileDataSurface from '../components/detail/mobile/MobileDataSurface';
import MobileResources from '../components/detail/mobile/MobileResources';
import PositionSheet from '../components/detail/mobile/PositionSheet';
import styles from './OpeningDetailPage.module.css';
import practiceStyles from '../components/detail/PracticeControls.module.css';
import { VideoErrorBoundary } from '../components/shared/VideoErrorBoundary';
import {
  ArrowUpDown,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ChevronDown,
  ExternalLink,
  MoreHorizontal,
  Play,
} from 'lucide-react';
import { useAudio } from '../hooks/useAudio';
import { useRepertoireToast } from '../hooks/useRepertoireToast';
import { Toast } from '../components/shared/Toast';
import { useExplorerQuery, useExplorerResult, type PageBands } from '../hooks/useExplorerResult';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useMyLevel } from '../hooks/useMyLevel';
import { recordRecentOpening } from '../lib/recentOpenings';
import { fetchOpeningPage } from '../lib/openingPage';
import { prerenderFor } from '../lib/prerender';
import type { BandId } from '../lib/lichessExplorer';
import { StarButton } from '../components/shared/StarButton';
import { StyleTags } from '../components/shared/StyleTags';
import { levelLabel, type StyleProfile } from '../lib/styleProfile';
import type { TreeContext, TreeNode } from '../hooks/useOpeningTree';
import { buildOpeningDescription, buildOpeningTitle, SITE_NAME } from '../lib/siteConfig';
import { trackEvent } from '../lib/analytics';
import type { MoveSort } from '../lib/moveSort';
import { annotationColour, moveSquares } from '../lib/boardArrows';
import { PLAY_THROUGH_ON } from '../lib/playThroughSwitch';
import { LINE_END_ON } from '../lib/waysOn';
import { prefetchTest, testLevel } from '../lib/playThroughTest';

// The play-through is its own chunk (about 7 KB gzipped), so a page view that
// never practises doesn't pay for it; with the flag on, the page fetches it
// after render so Practice opens without a wait. Not React.lazy: a lazy
// component suspends on its first render even with its chunk loaded, and the
// board blanked for ~300 ms (owner, 2026-12-12). The page board stays until the
// module is in hand, then practice replaces it in one render.
type PlayThroughComponent = (typeof import('../components/detail/PlayThrough'))['default'];
let loadedPlayThrough: PlayThroughComponent | null = null;
const loadPlayThrough = () =>
  import('../components/detail/PlayThrough').then((m) => (loadedPlayThrough = m.default));

// Use ChessOpening type from shared
type Opening = ChessOpening & {
  src?: string;
  /** families.json id, sent by the page aggregate. */
  family_id?: string;
  scid?: string;
  aliases?: Record<string, string>;
  analysis?: {
    description?: string;
    style_tags?: string[];
    popularity?: number;
    complexity?: string;
  };
  analysis_json?: {
    description?: string;
    style_tags?: string[];
    tactical_tags?: string[];
    positional_tags?: string[];
    player_style_tags?: string[];
    phase_tags?: string[];
    complexity?: string;
    strategic_themes?: string[];
    common_plans?: string[];
    version?: string;
    last_enriched_at?: string;
  };
  // Direct properties that come from the API
  description?: string;
  style_tags?: string[];
  tactical_tags?: string[];
  positional_tags?: string[];
  player_style_tags?: string[];
  phase_tags?: string[];
  complexity?: string;
  strategic_themes?: string[];
  common_plans?: string[];
  games_analyzed?: number;
  popularity_rank?: number;
  white_win_rate?: number;
  black_win_rate?: number;
  draw_rate?: number;
  style_profile?: StyleProfile | null;
  // Another page has this name; the title names the line (see buildOpeningTitle).
  shares_name?: boolean;
};

interface PopularityStats {
  games_analyzed?: number;
  white_win_rate?: number;
  black_win_rate?: number;
  draw_rate?: number;
  avg_rating?: number;
  analysis_date?: string;
}

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

type OpeningPageData = {
  opening: Opening;
  stats: PopularityStats | null;
  videos: Video[];
  videoContext?: ResourceContext | null;
  courses:
    ({ courses: Study[]; searchLinks: SearchLinks | null } & Partial<ResourceContext>) | null;
  tree: TreeContext | null;
  /** Every Lichess band here and one move back; null if unreadable. */
  bands?: PageBands | null;
  parentBands?: PageBands | null;
};

const OpeningDetailPage: React.FC = () => {
  const { fen } = useParams<{ fen: string }>();
  // The middleware's content for this URL, if this is the visit's first page.
  const prerender = prerenderFor(useLocation().pathname);
  // The play-through (experiment, Gate C): Practice opens it behind
  // ?lab=playthrough, and by default on Vercel previews, whose protection breaks
  // query-string URLs to opening pages. Open is a history entry, so the phone's
  // Back button closes it instead of leaving the page.
  const location = useLocation();
  const navigate = useNavigate();
  const labPlayThrough =
    PLAY_THROUGH_ON ||
    new URLSearchParams(location.search).get('lab') === 'playthrough' ||
    window.location.hostname.endsWith('.vercel.app');
  const [PlayThrough, setPlayThrough] = useState<PlayThroughComponent | null>(
    () => loadedPlayThrough
  );
  // A chunk that never comes (an old tab asking for one a deploy replaced)
  // leaves Practice as the old practice mode, not a page with nothing on it.
  const [playThroughFailed, setPlayThroughFailed] = useState(false);
  useEffect(() => {
    if (labPlayThrough && !PlayThrough && !playThroughFailed)
      void loadPlayThrough()
        .then((c) => setPlayThrough(() => c))
        .catch(() => setPlayThroughFailed(true));
  }, [labPlayThrough, PlayThrough, playThroughFailed]);
  const locationState = useMemo(
    () => (location.state ?? {}) as Record<string, unknown>,
    [location.state]
  );
  const playThroughOpen = labPlayThrough && locationState.playThrough === true;
  // The line's end offers the ways on (experiment): ?lab=lineend, and on Vercel
  // previews, where the owner tries it.
  const labLineEnd =
    LINE_END_ON ||
    new URLSearchParams(location.search).get('lab') === 'lineend' ||
    window.location.hostname.endsWith('.vercel.app');
  // The side the learner switched to on this page, so reopening after Back
  // keeps it (cold tester, round 2 night 1).
  const [pickedSide, setPickedSide] = useState<{ fen: string; side: 'white' | 'black' } | null>(
    null
  );
  const [practiceSlot, setPracticeSlot] = useState<HTMLDivElement | null>(null);
  const openedPlayThrough = useRef(false);
  const openPlayThrough = useCallback(() => {
    openedPlayThrough.current = true;
    navigate(location.pathname + location.search, {
      // Opened from the button, practice starts at the first move.
      state: { ...locationState, playThrough: true, playThroughFrom: undefined },
    });
  }, [navigate, location.pathname, location.search, locationState]);
  const closePlayThrough = useCallback(() => {
    if (openedPlayThrough.current) {
      openedPlayThrough.current = false;
      navigate(-1);
    } else {
      // Reopened from history (a reload): there is no entry of ours to go back over.
      navigate(location.pathname + location.search, {
        replace: true,
        state: { ...locationState, playThrough: false },
      });
    }
  }, [navigate, location.pathname, location.search, locationState]);
  const [opening, setOpening] = useState<Opening | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [game, setGame] = useState(new Chess());
  const [gameHistory, setGameHistory] = useState<string[]>([]);
  const [fenCopied, setFenCopied] = useState(false);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  // How Next moves is ranked. Kept here so it holds from one opening to the next.
  const [moveSort, setMoveSort] = useState<MoveSort>('popular');
  // The next move being pointed at. It carries its page's FEN because following
  // the link unmounts the row without a mouseleave to clear it.
  const [previewMove, setPreviewMove] = useState<{ fen: string; san: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailure, setLoadFailure] = useState<'not-found' | 'failed' | null>(null);
  const [popularityStats, setPopularityStats] = useState<PopularityStats | null>(null);
  const [treeData, setTreeData] = useState<TreeContext | null>(null);
  const [treeLoading, setTreeLoading] = useState(false);
  const [studies, setStudies] = useState<Study[]>([]);
  const [searchLinks, setSearchLinks] = useState<SearchLinks | null>(null);
  // Shelf attribution (review V1): exact-position matches vs family fallback
  const [videoContext, setVideoContext] = useState<ResourceContext | null>(null);
  const [studyContext, setStudyContext] = useState<ResourceContext | null>(null);

  const { isSaved, toggleWithToast, toast } = useRepertoireToast();

  // Level lens (sidebar unification): one band choice governs the Win rates
  // panel and the Opening book's move stats. It is the saved "my level", so a
  // change on Discover or in another tab shows here too. Default to the "All"
  // level so the book shows live win rates + off-book moves on first load,
  // without waiting for an explicit level choice.
  const [myLevel, saveMyLevel] = useMyLevel();
  const band: BandId = myLevel ?? 'all';
  // Practice's puzzles, fetched with the page so its Puzzles step shows as it
  // opens (owner, 2026-12-13). Small and CDN-cached; only while practice is on.
  const openingFen = opening?.fen;
  useEffect(() => {
    if (labPlayThrough && openingFen) prefetchTest(openingFen, testLevel(myLevel));
  }, [labPlayThrough, openingFen, myLevel]);
  const setBand = useCallback(
    (next: BandId | null) => {
      if (next) saveMyLevel(next, 'detail');
    },
    [saveMyLevel]
  );
  // undefined until the page response arrives; see useExplorerQuery.
  const [pageBands, setPageBands] = useState<{
    bands: PageBands | null;
    parentBands: PageBands | null;
  }>();
  const explorerQuery = useExplorerQuery(opening?.fen ?? null, band, pageBands?.bands);
  const parentFen =
    treeData?.ancestors && treeData.ancestors.length > 0
      ? treeData.ancestors[treeData.ancestors.length - 1].fen
      : null;
  const parentExplorer = useExplorerResult(parentFen, band, pageBands?.parentBands);

  // Mobile overhaul (Opening Details Mobile 2a): ≤767px renders a
  // single-column layout with its own board controls, position sheet and
  // data surface. Desktop keeps the two-column tree untouched.
  const isMobile = useIsMobile();
  const [positionSheetOpen, setPositionSheetOpen] = useState(false);
  const [moveListExpanded, setMoveListExpanded] = useState(false);
  // Whether the collapsed carousel actually hides moves off its right edge —
  // the expand toggle only appears when there's something more to reveal.
  const [moveStripOverflows, setMoveStripOverflows] = useState(false);
  const [overviewExpanded, setOverviewExpanded] = useState(false);

  // Practice mode state
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceColor, setPracticeColor] = useState<'white' | 'black'>('white');
  // The study board's side (#232). Practice's "Playing as" wins while it runs.
  const [flipped, setFlipped] = useState(false);
  const studySide = flipped ? 'black' : 'white';
  const toggleFlip = () => {
    trackEvent('board_flipped', { to: flipped ? 'white' : 'black' });
    setFlipped((f) => !f);
  };
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceGame, setPracticeGame] = useState<Chess | null>(null);
  const [incorrectAttempts, setIncorrectAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [highlightSquares, setHighlightSquares] = useState<Record<string, CSSProperties>>({});
  const [isComplete, setIsComplete] = useState(false);
  const autoPlayTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const prevFenRef = useRef<string | undefined>(fen);
  const moveStripRef = useRef<HTMLDivElement>(null);

  // Click-to-move state
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  // Track the last move for visual highlighting
  const [lastMoveSquares, setLastMoveSquares] = useState<{ from: string; to: string } | null>(null);
  const { playAudio } = useAudio();

  const setupGame = useCallback((openingData: Opening) => {
    try {
      const newGame = new Chess();

      // Check if moves exist and is a string
      if (!openingData.moves || typeof openingData.moves !== 'string') {
        console.warn('No valid moves found in opening data');
        setGameHistory(['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1']);
        setGame(new Chess());
        setCurrentMoveIndex(0);
        return;
      }

      // Parse moves properly - remove move numbers and split
      const movesArray = openingData.moves
        .replace(/\d+\./g, '') // Remove move numbers like "1.", "2.", etc.
        .split(/\s+/)
        .filter((move) => move.trim() !== '' && !move.includes('.'));

      const history: string[] = ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'];

      // Apply moves one by one to build game history
      for (const move of movesArray) {
        try {
          const result = newGame.move(move);
          if (result) {
            history.push(newGame.fen());
          }
        } catch {
          console.warn('Invalid move:', move);
          break;
        }
      }

      setGameHistory(history);
      // Initialize to final position (end of opening sequence)
      const finalIndex = history.length - 1;
      setCurrentMoveIndex(finalIndex);
      setGame(new Chess(history[finalIndex]));
    } catch (e) {
      console.error('Error setting up game:', e);
    }
  }, []);

  const loadPage = useCallback(
    async (fenString: string) => {
      try {
        setLoading(true);
        setTreeLoading(true);
        setLoadFailure(null);

        const response = await fetchOpeningPage(fenString);

        // Only the API's own 404 means the position does not exist. A timeout,
        // a 5xx or a crawler's renderer declining the request is a failed load,
        // and "not found" painted over the middleware's pre-rendered content is
        // what Search Console reads as a soft 404.
        if (response.status === 404) {
          setLoadFailure('not-found');
          return;
        }

        const data = (await response.json()) as ApiResponse<OpeningPageData> | null;

        if (data?.success && data.data?.opening) {
          const page = data.data;
          setOpening(page.opening);
          setupGame(page.opening);
          recordRecentOpening({
            fen: page.opening.fen,
            name: page.opening.name,
            eco: page.opening.eco,
            moves: page.opening.moves,
          });
          setPopularityStats(page.stats || null);
          setVideos(page.videos || []);
          setVideoContext(page.videoContext || null);
          setStudies(page.courses?.courses || []);
          setSearchLinks(page.courses?.searchLinks || null);
          setStudyContext(
            page.courses?.source
              ? { source: page.courses.source, family: page.courses.family || null }
              : null
          );
          setTreeData(page.tree || null);
          setPageBands({ bands: page.bands ?? null, parentBands: page.parentBands ?? null });
        } else {
          setLoadFailure('failed');
        }
      } catch (err) {
        console.error('Error loading opening:', err);
        setLoadFailure('failed');
      } finally {
        setLoading(false);
        setTreeLoading(false);
      }
    },
    [setupGame]
  );

  useEffect(() => {
    if (fen) {
      loadPage(decodeURIComponent(fen));
    }
  }, [fen, loadPage]);

  // New position: close mobile overlays and re-collapse the overview.
  useEffect(() => {
    setPositionSheetOpen(false);
    setOverviewExpanded(false);
  }, [fen]);

  // Auto-scroll move strip to keep active move visible. Scroll the strip
  // container horizontally ONLY — scrollIntoView also scrolls the page
  // vertically to reveal the strip, which made the detail page open
  // scrolled down to the board on load.
  useEffect(() => {
    const container = moveStripRef.current;
    if (!container) return;
    const pairIndex = currentMoveIndex === 0 ? 0 : Math.ceil(currentMoveIndex / 2);
    const activeEl = container.querySelector(
      currentMoveIndex === 0 ? `.${styles.startPosition}` : `[data-move-pair="${pairIndex}"]`
    ) as HTMLElement | null;
    if (!activeEl) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const left =
      container.scrollLeft +
      (activeRect.left - containerRect.left) -
      (containerRect.width - activeRect.width) / 2;
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ left, behavior: 'smooth' });
    } else {
      container.scrollLeft = left;
    }
    // Re-run when the strip's width changes, not just the move: showing the
    // expand toggle shrinks the strip after first paint, and collapsing the
    // expanded grid brings the carousel back — both leave the old scroll
    // offset stale (last moves clipped off the right edge) until we re-centre.
  }, [currentMoveIndex, moveStripOverflows, moveListExpanded]);

  // Show the expand toggle only when the collapsed carousel overflows (moves
  // hidden off the right edge). A line that already fits has nothing to
  // expand — offering the toggle there would just puff the box out. Re-measure
  // on move changes and container resize.
  useEffect(() => {
    if (!isMobile || moveListExpanded) return;
    const el = moveStripRef.current;
    if (!el) return;
    const measure = () => setMoveStripOverflows(el.scrollWidth > el.clientWidth + 1);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isMobile, moveListExpanded, gameHistory]);

  const goToMove = (moveIndex: number) => {
    if (moveIndex >= 0 && moveIndex < gameHistory.length) {
      setCurrentMoveIndex(moveIndex);
      const newGame = new Chess(gameHistory[moveIndex]);
      setGame(newGame);
    }
  };

  const nextMove = () => {
    if (currentMoveIndex < gameHistory.length - 1) {
      goToMove(currentMoveIndex + 1);
    }
  };

  const previousMove = () => {
    if (currentMoveIndex > 0) {
      goToMove(currentMoveIndex - 1);
    }
  };

  const getMovesList = useCallback((): string[] => {
    if (!opening?.moves) return [];
    return opening.moves
      .replace(/\d+\./g, '') // Remove move numbers like "1.", "2.", etc.
      .split(/\s+/)
      .filter((move) => move.trim() !== '' && !move.includes('.'));
  }, [opening]);

  // ── Practice-line extension ──
  // Short named lines ("Move 1 of 1") extend into the most popular book
  // continuations from the opening tree, turning stub-depth pages into real
  // training. The extended line is computed ahead of time and snapshotted at
  // practice start, so a drill never changes underneath the learner.
  const [practiceLine, setPracticeLine] = useState<string[]>([]);
  const [activePracticeLine, setActivePracticeLine] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    const base = getMovesList();
    setPracticeLine(base);

    const children = treeData?.children;
    // Only short lines need depth (the "Move 1 of 1" problem) — longer named
    // lines are real drills already, and skipping them keeps the tree-walk
    // fetches off the vast majority of page views.
    const SHORT_LINE_PLIES = 8;
    if (base.length === 0 || base.length >= SHORT_LINE_PLIES || !children || children.length === 0)
      return;

    const MAX_EXTENSION_PLIES = 6;

    const parsePlies = (moves: string): string[] =>
      moves
        .replace(/\d+\./g, '')
        .split(/\s+/)
        .filter((m) => m.trim() !== '' && !m.includes('.'));

    const pickBest = (nodes: TreeNode[]): TreeNode | undefined =>
      [...nodes].sort(
        (a, b) =>
          (b.gamesPlayed || 0) - (a.gamesPlayed || 0) ||
          (b.descendantCount || 0) - (a.descendantCount || 0)
      )[0];

    const isLegalLine = (plies: string[]): boolean => {
      try {
        const g = new Chess();
        for (const ply of plies) {
          if (!g.move(ply)) return false;
        }
        return true;
      } catch {
        return false;
      }
    };

    (async () => {
      let line = base;
      let candidates: TreeNode[] = children;
      while (alive && line.length - base.length < MAX_EXTENSION_PLIES) {
        const best = pickBest(candidates);
        if (!best) break;
        const childPlies = parsePlies(best.moves || '');
        if (childPlies.length <= line.length || !isLegalLine(childPlies)) break;
        line = childPlies;
        if (line.length - base.length >= MAX_EXTENSION_PLIES || !best.hasChildren) break;
        try {
          const res = await fetch(
            `/api/openings/fen/${encodeURIComponent(best.fen)}/tree/children`
          );
          const json = await res.json();
          if (!json?.success || !json.data?.children?.length) break;
          candidates = json.data.children as TreeNode[];
        } catch {
          break;
        }
      }
      if (alive) setPracticeLine(line.slice(0, base.length + MAX_EXTENSION_PLIES));
    })();

    return () => {
      alive = false;
    };
  }, [getMovesList, treeData]);

  // Practice mode functions
  const startPractice = useCallback(() => {
    const line = practiceLine.length > 0 ? practiceLine : getMovesList();
    setActivePracticeLine(line);
    const newGame = new Chess();
    setPracticeGame(newGame);
    setPracticeIndex(0);
    setIncorrectAttempts(0);
    setShowHint(false);
    setHighlightSquares({});
    setIsComplete(false);
    setPracticeMode(true);
    // Clear any click-to-move selection and last move
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMoveSquares(null);

    // If playing as black, auto-play white's first move
    if (practiceColor === 'black') {
      if (line.length > 0) {
        setTimeout(() => {
          const tempGame = new Chess();
          const move = tempGame.move(line[0]);
          if (move) {
            setPracticeGame(new Chess(tempGame.fen()));
            setPracticeIndex(1);
            // Set last move to show white's opening move
            setLastMoveSquares({ from: move.from, to: move.to });
            playAudio('move');
          }
        }, 400);
      }
    }
  }, [practiceColor, practiceLine, getMovesList, playAudio]);

  // Only the Practice button counts as a start; restarts also call startPractice.
  // The play-through ends by offering the most played named line from here,
  // opened straight into its own play-through.
  const nextChild = treeData?.children?.length
    ? treeData.children.reduce((a, b) => (b.gamesPlayed > a.gamesPlayed ? b : a))
    : null;
  const nextLine = nextChild
    ? {
        name: nextChild.name,
        // Tree labels come as both "4...Nf6" and "6. cxd4".
        move: nextChild.move.replace(/\.\s+/, '.'),
        onGo: (side: 'white' | 'black') => {
          trackEvent('playthrough_next');
          navigate(`/opening/${encodeURIComponent(nextChild.fen)}${location.search}`, {
            // Replace, never push: Back from the next line should not reopen this one.
            replace: true,
            state: { playThrough: true, playThroughSide: side },
          });
          openedPlayThrough.current = false;
        },
      }
    : null;

  // The end of a line opens the way on the learner picked in its own practice.
  const onward = useMemo(() => {
    if (!labLineEnd) return null;
    // The lines practised one after another to get here, this one last.
    const before = locationState.practised;
    const practised = [...(Array.isArray(before) ? (before as string[][]) : []), getMovesList()];
    return {
      practised,
      onGo: (way: {
        fen: string;
        side: 'white' | 'black';
        from: number;
        kind: 'on' | 'branch';
        rank: number;
      }) => {
        trackEvent('playthrough_next', { kind: way.kind, rank: way.rank });
        navigate(`/opening/${encodeURIComponent(way.fen)}${location.search}`, {
          // Replace, never push: Back from the next line should not reopen this one.
          replace: true,
          state: {
            playThrough: true,
            playThroughSide: way.side,
            playThroughFrom: way.from,
            practised,
          },
        });
        openedPlayThrough.current = false;
      },
    };
  }, [labLineEnd, locationState, getMovesList, navigate, location.search]);

  // Only once the chunk is in hand: until then the page keeps its content.
  const playingThrough = playThroughOpen && !!opening?.moves && !!PlayThrough;
  // Closing gives keyboard focus back to the Practice button that opened it,
  // whichever layout's is showing (cold tester, round 2 night 1).
  const wasPlayingThrough = useRef(false);
  useEffect(() => {
    if (wasPlayingThrough.current && !playingThrough) {
      const buttons = document.querySelectorAll<HTMLElement>('[data-practice-button]');
      [...buttons].find((b) => b.offsetParent !== null)?.focus({ preventScroll: true });
    }
    wasPlayingThrough.current = playingThrough;
  }, [playingThrough]);

  // The finish's "Read the plans": close, then bring the plans into view once
  // they are back on the page.
  const toPlans = useRef(false);
  const readPlans = useCallback(() => {
    toPlans.current = true;
    closePlayThrough();
  }, [closePlayThrough]);
  useEffect(() => {
    if (playingThrough || !toPlans.current) return;
    toPlans.current = false;
    // A frame later: closing is a Back, and the browser's own scroll restore
    // for it lands after this effect and would undo the scroll.
    const frame = requestAnimationFrame(() => {
      const plans = document.getElementById('common-plans');
      plans?.scrollIntoView({ block: 'start' });
      // Focus follows, so the next Tab starts in the plans, not back at Practice.
      plans?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [playingThrough]);

  const handlePracticeClick = useCallback(() => {
    if (labPlayThrough && !playThroughFailed) {
      trackEvent('playthrough_start');
      openPlayThrough();
      return;
    }
    trackEvent('practice_start');
    startPractice();
  }, [startPractice, labPlayThrough, playThroughFailed, openPlayThrough]);

  const exitPractice = useCallback(() => {
    if (autoPlayTimeoutRef.current) {
      clearTimeout(autoPlayTimeoutRef.current);
    }
    setPracticeMode(false);
    setPracticeGame(null);
    setPracticeIndex(0);
    setIncorrectAttempts(0);
    setShowHint(false);
    setHighlightSquares({});
    setIsComplete(false);
    // Clear any click-to-move selection and last move
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMoveSquares(null);
  }, []);

  // Only the Exit button counts; leaving the opening also calls exitPractice.
  const handleExitClick = useCallback(() => {
    if (!isComplete) {
      trackEvent('practice_abandon', { moves: practiceIndex, of: activePracticeLine.length });
    }
    exitPractice();
  }, [isComplete, practiceIndex, activePracticeLine.length, exitPractice]);

  // A line completes in two places: the user's last move or the auto-reply.
  useEffect(() => {
    if (isComplete) trackEvent('practice_complete', { moves: activePracticeLine.length });
  }, [isComplete, activePracticeLine.length]);

  const isUserTurn = useCallback((): boolean => {
    if (!practiceGame) return false;
    const turn = practiceGame.turn();
    return (
      (turn === 'w' && practiceColor === 'white') || (turn === 'b' && practiceColor === 'black')
    );
  }, [practiceGame, practiceColor]);

  const getExpectedMove = useCallback((): string | null => {
    if (practiceIndex >= activePracticeLine.length) return null;
    return activePracticeLine[practiceIndex];
  }, [activePracticeLine, practiceIndex]);

  const getHintSquare = useCallback((): string | null => {
    if (!practiceGame) return null;
    const expectedMove = getExpectedMove();
    if (!expectedMove) return null;

    // Try to find the source square by testing the move
    const tempGame = new Chess(practiceGame.fen());
    const move = tempGame.move(expectedMove);
    return move?.from || null;
  }, [practiceGame, getExpectedMove]);

  const showHintHighlight = useCallback(() => {
    setShowHint(true);
  }, []);

  const handleCorrectMove = useCallback(
    (move: Move) => {
      if (!practiceGame) return;

      const movesArray = activePracticeLine;
      const newIndex = practiceIndex + 1;

      // Update game state with the move
      const newGame = new Chess(practiceGame.fen());
      newGame.move(move.san);
      setPracticeGame(newGame);
      setPracticeIndex(newIndex);
      setIncorrectAttempts(0);
      setShowHint(false);

      // Set the last move for highlighting
      setLastMoveSquares({ from: move.from, to: move.to });
      playAudio('move');

      // Check for completion
      if (newIndex >= movesArray.length) {
        setIsComplete(true);
        playAudio('success');
        return;
      }

      // Auto-play opponent's move if it exists
      if (newIndex < movesArray.length) {
        const nextMove = movesArray[newIndex];
        const nextTurnIsUser =
          (newGame.turn() === 'w' && practiceColor === 'white') ||
          (newGame.turn() === 'b' && practiceColor === 'black');

        if (!nextTurnIsUser) {
          autoPlayTimeoutRef.current = setTimeout(() => {
            const autoGame = new Chess(newGame.fen());
            const autoMove = autoGame.move(nextMove);
            if (autoMove) {
              setPracticeGame(new Chess(autoGame.fen()));
              setPracticeIndex(newIndex + 1);
              // Update last move to show opponent's move
              setLastMoveSquares({ from: autoMove.from, to: autoMove.to });
              playAudio('move');

              // Check completion after auto-play
              if (newIndex + 1 >= movesArray.length) {
                setIsComplete(true);
                playAudio('success');
              }
            }
          }, 400);
        }
      }
    },
    [practiceGame, practiceIndex, practiceColor, activePracticeLine, playAudio]
  );

  const handleIncorrectMove = useCallback(() => {
    const newAttempts = incorrectAttempts + 1;
    setIncorrectAttempts(newAttempts);

    // Auto-show hint after 2 failed attempts
    if (newAttempts >= 2) {
      showHintHighlight();
    }
  }, [incorrectAttempts, showHintHighlight]);

  // Get legal moves for a given square (for click-to-move)
  const getLegalMovesForSquare = useCallback(
    (square: string): string[] => {
      if (!practiceGame) return [];
      const moves = practiceGame.moves({ square: square as Square, verbose: true });
      return moves.map((m) => m.to);
    },
    [practiceGame]
  );

  // Clear click-to-move selection
  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  // Function to handle move from click (defined before handleSquareClick to avoid undefined reference)
  const validateAndHandleMoveFromClick = useCallback(
    (sourceSquare: string, targetSquare: string): boolean => {
      if (!practiceGame || !isUserTurn()) return false;

      const expectedMove = getExpectedMove();
      if (!expectedMove) return false;

      // Try the move on a temp instance
      const tempGame = new Chess(practiceGame.fen());
      const attempt = tempGame.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Auto-promote to queen for simplicity
      });

      if (!attempt) return false; // Illegal move

      // Compare with expected move
      const isCorrect = attempt.san === expectedMove;

      if (isCorrect) {
        handleCorrectMove(attempt);
      } else {
        handleIncorrectMove();
      }

      return isCorrect;
    },
    [practiceGame, isUserTurn, getExpectedMove, handleCorrectMove, handleIncorrectMove]
  );

  // Handle square click for click-to-move functionality
  const handleSquareClick = useCallback(
    ({ piece, square }: { piece: { pieceType: string } | null; square: string }) => {
      if (!practiceGame || !isUserTurn() || isComplete) return;

      // If we have a selected square and clicking on a legal move target
      if (selectedSquare && legalMoves.includes(square)) {
        // Execute the move
        validateAndHandleMoveFromClick(selectedSquare, square);
        clearSelection();
        return;
      }

      // If clicking on a piece that belongs to the current player
      if (piece) {
        // pieceType format is like "wP" (white Pawn), "bN" (black Knight)
        // First character is the color: 'w' for white, 'b' for black
        const pieceColor = piece.pieceType.charAt(0) === 'w' ? 'white' : 'black';
        const currentTurn = practiceGame.turn() === 'w' ? 'white' : 'black';

        if (pieceColor === currentTurn) {
          // Select this piece
          if (selectedSquare === square) {
            // Clicking the same square deselects
            clearSelection();
          } else {
            // Select new piece
            setSelectedSquare(square);
            setLegalMoves(getLegalMovesForSquare(square));
          }
          return;
        }
      }

      // Clicking on empty square or opponent piece (not a legal capture) - clear selection
      clearSelection();
    },
    [
      practiceGame,
      isUserTurn,
      isComplete,
      selectedSquare,
      legalMoves,
      getLegalMovesForSquare,
      clearSelection,
      validateAndHandleMoveFromClick,
    ]
  );

  const validateAndHandleMove = useCallback(
    ({
      sourceSquare,
      targetSquare,
    }: {
      sourceSquare: string;
      targetSquare: string | null;
    }): boolean => {
      // If source and target are the same, it's a click not a drag - let onSquareClick handle it
      if (sourceSquare === targetSquare) return false;

      // Clear any click-to-move selection when dragging
      clearSelection();
      if (!practiceGame || !isUserTurn() || !targetSquare) return false;

      const expectedMove = getExpectedMove();
      if (!expectedMove) return false;

      // Try the move on a temp instance
      const tempGame = new Chess(practiceGame.fen());
      const attempt = tempGame.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Auto-promote to queen for simplicity
      });

      if (!attempt) return false; // Illegal move

      // Compare with expected move
      const isCorrect = attempt.san === expectedMove;

      if (isCorrect) {
        handleCorrectMove(attempt);
      } else {
        handleIncorrectMove();
      }

      return isCorrect;
    },
    [
      practiceGame,
      isUserTurn,
      getExpectedMove,
      handleCorrectMove,
      handleIncorrectMove,
      clearSelection,
    ]
  );

  // Cleanup auto-play timeout on unmount
  useEffect(() => {
    return () => {
      if (autoPlayTimeoutRef.current) {
        clearTimeout(autoPlayTimeoutRef.current);
      }
    };
  }, []);

  // Update highlight squares when selection, last move, or hint changes
  useEffect(() => {
    if (!practiceMode) return;

    const newHighlights: Record<string, CSSProperties> = {};

    // 1. Previous move highlighting (lowest priority - can be overridden)
    if (lastMoveSquares) {
      const prevMoveStyle = { backgroundColor: 'rgba(186, 202, 68, 0.4)' };
      newHighlights[lastMoveSquares.from] = prevMoveStyle;
      newHighlights[lastMoveSquares.to] = prevMoveStyle;
    }

    // 2. Selected square - bright yellow like Lichess/Chess.com (overrides previous move)
    if (selectedSquare) {
      newHighlights[selectedSquare] = { backgroundColor: 'rgba(255, 255, 0, 0.5)' };
    }

    // 3. Legal move squares - dots for empty, rings for captures
    if (selectedSquare && practiceGame) {
      legalMoves.forEach((square) => {
        const piece = practiceGame.get(square as Square);
        if (piece) {
          // Capture indicator: hollow ring around enemy piece
          newHighlights[square] = {
            background: 'radial-gradient(circle, transparent 64%, rgba(0, 0, 0, 0.14) 65%)',
            cursor: 'pointer',
          };
        } else {
          // Empty square: small centered dot
          newHighlights[square] = {
            background: 'radial-gradient(circle, rgba(0, 0, 0, 0.14) 22%, transparent 23%)',
            cursor: 'pointer',
          };
        }
      });
    }

    // 4. Hint highlighting (highest priority - persists until correct move)
    if (showHint) {
      const hintSquare = getHintSquare();
      if (hintSquare) {
        newHighlights[hintSquare] = { backgroundColor: 'rgba(255, 170, 0, 0.5)' };
      }
    }

    setHighlightSquares(newHighlights);
  }, [
    selectedSquare,
    legalMoves,
    lastMoveSquares,
    practiceMode,
    practiceGame,
    showHint,
    getHintSquare,
  ]);

  // Reset practice mode when opening changes
  useEffect(() => {
    if (prevFenRef.current && prevFenRef.current !== fen && practiceMode) {
      exitPractice();
    }
    prevFenRef.current = fen;
  }, [fen, practiceMode, exitPractice]);

  // Next moves are played from the line's last position, so that is what the
  // board shows under the arrow, wherever the reader had stepped back to.
  const preview = useMemo(() => {
    if (!previewMove || previewMove.fen !== opening?.fen) return null;
    const position = gameHistory[gameHistory.length - 1];
    const squares = position && moveSquares(position, previewMove.san);
    if (!squares) return null;
    return {
      position,
      arrows: [{ startSquare: squares.from, endSquare: squares.to, color: annotationColour() }],
    };
  }, [previewMove, opening, gameHistory]);

  // Our own middleware's escaped HTML, from this same response.
  const prerendered = prerender && <div dangerouslySetInnerHTML={{ __html: prerender }} />;

  if (loading) {
    if (prerendered) return <div className="detail-page-body">{prerendered}</div>;
    return (
      <div className="detail-page-body">
        <div className="loading-state">
          <h2>Loading opening...</h2>
        </div>
      </div>
    );
  }

  if (loadFailure === 'failed') {
    return (
      <div className="detail-page-body">
        <div className="error-state">
          <h2>This opening didn't load</h2>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => fen && loadPage(decodeURIComponent(fen))}
          >
            Try again
          </button>
        </div>
        {prerendered}
      </div>
    );
  }

  if (loadFailure || !opening) {
    return (
      <div className="detail-page-body">
        <div className="error-state">
          <h2>Opening not found</h2>
          <Link to="/" className="back-link">
            ← Back to search results
          </Link>
        </div>
      </div>
    );
  }

  const seoTitle = opening
    ? buildOpeningTitle({
        name: opening.name,
        eco: opening.eco,
        moves: opening.moves,
        sharesName: opening.shares_name,
      })
    : `Chess Opening — ${SITE_NAME}`;
  // Must match what middleware.ts already wrote into <head>: React 19 hoists
  // these tags beside the existing ones rather than replacing them, so a
  // divergence leaves the crawler's rendered DOM holding both versions.
  //
  // Canonical, og:url and the JSON-LD block are deliberately not re-rendered
  // here. The middleware emits all three and is the only side that knows which
  // FEN owns a duplicated position; a second WebPage entity disagreeing on
  // name and url is worse than none.
  const seoDescription = opening
    ? buildOpeningDescription({
        name: opening.name,
        eco: opening.eco,
        moves: opening.moves,
        description:
          opening.description ||
          opening.analysis?.description ||
          opening.analysis_json?.description,
      })
    : 'Explore this chess opening. Learn key ideas, watch videos, and practise.';

  // This page's own enriched plans. /fen/:fen (formatOpeningData) returns
  // common_plans top-level — the only source. Plans must come from the exact
  // position; ECO-bucket lookups mixed in sibling openings' plans
  // (docs/proposals/2026-06-12-common-plans-provenance.md).
  const commonPlans = opening.common_plans ?? [];

  const overviewText =
    opening.description ||
    opening.analysis?.description ||
    opening.analysis_json?.description ||
    // No written overview yet: state only what the data shows, never a
    // generic claim ("offers strategic opportunities for both sides").
    `The ${opening?.name || 'opening'} is classified under ECO code ${opening?.eco || 'unknown'}.` +
      (opening?.games_analyzed
        ? ` It appears in ${opening.games_analyzed.toLocaleString()} rated Lichess games.`
        : '');
  // Clamp heuristic: below this the text fits three lines at 390px anyway,
  // so a Read-more toggle would be dead weight.
  const overviewClampable = overviewText.length > 220;

  // Move strip — position scrubber. Desktop renders it full-width under the
  // nav buttons; mobile inlines it between the nav chevrons and the
  // Practice button (design 2a's single control row).
  // Shared move nodes (Start + numbered pairs) rendered by both the compact
  // horizontal carousel and the expanded full-line grid, so the two views
  // stay identical in behaviour.
  const renderMoveNodes = (): React.ReactNode[] => {
    const nodes: React.ReactNode[] = [
      <span
        key="start"
        className={`${styles.startPosition} ${currentMoveIndex === 0 ? styles.startPositionActive : ''}`}
        onClick={() => goToMove(0)}
      >
        Start
      </span>,
    ];

    getMovesList().forEach((move, i) => {
      if (i % 2 !== 0) return; // only start a node on White's move
      const moveNum = Math.floor(i / 2) + 1;
      const moveIndex = i + 1; // gameHistory index (0 = start position)
      const isActive = currentMoveIndex === moveIndex;
      const blackMove = getMovesList()[i + 1];
      const blackIndex = i + 2;
      const blackActive = currentMoveIndex === blackIndex;
      const pairActive = isActive || blackActive;
      const pairFuture = !pairActive && currentMoveIndex < moveIndex;

      nodes.push(
        <span
          key={moveNum}
          className={`${styles.movePair} ${pairActive ? styles.movePairActive : ''} ${pairFuture ? styles.movePairFuture : ''}`}
          data-move-pair={moveNum}
          onClick={() => goToMove(isActive ? moveIndex : blackActive ? blackIndex : moveIndex)}
        >
          <span className={styles.moveNumber}>{moveNum}.</span>
          <span
            style={
              isActive ? { textDecoration: 'underline', textUnderlineOffset: '3px' } : undefined
            }
            onClick={(e) => {
              e.stopPropagation();
              goToMove(moveIndex);
            }}
          >
            {move}
          </span>
          {blackMove && (
            <span
              style={
                blackActive
                  ? { textDecoration: 'underline', textUnderlineOffset: '3px' }
                  : undefined
              }
              onClick={(e) => {
                e.stopPropagation();
                goToMove(blackIndex);
              }}
            >
              {blackMove}
            </span>
          )}
        </span>
      );
    });

    return nodes;
  };

  const renderMoveStrip = (inline = false) => {
    if (getMovesList().length === 0) return null;
    return (
      <div
        className={`${styles.moveStrip} ${inline ? styles.moveStripInline : ''}`}
        ref={moveStripRef}
      >
        {renderMoveNodes()}
      </div>
    );
  };

  const handleToggleRepertoire = () => {
    toggleWithToast({
      fen: opening.fen,
      name: opening.name,
      eco: opening.eco,
      moves: opening.moves,
      complexity: levelLabel(opening.style_profile),
    });
  };

  return (
    <div className="detail-page-body">
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      {/* Page Title Area */}
      <div className={`page-title-area centered ${styles.titleArea}`}>
        <div className={styles.titleWithStar}>
          <h1 className="opening-name">
            {(() => {
              const colonIdx = opening.name.indexOf(':');
              if (colonIdx === -1) return opening.name;
              return (
                <>
                  <span className={styles.titleFamily}>{opening.name.slice(0, colonIdx)}</span>
                  <span className={styles.titleColon}>:</span>
                  <span className={styles.titleVariation}>
                    {opening.name.slice(colonIdx + 1).trimStart()}
                  </span>
                </>
              );
            })()}
          </h1>
          <StarButton filled={isSaved(opening.fen)} onClick={handleToggleRepertoire} size="md" />
        </div>
        <StyleTags
          profile={opening.style_profile}
          showPlans
          centred
          className={styles.tagPillsRow}
        />
      </div>

      {/* Two-Column Layout */}
      <div className="two-column-layout">
        {/* Left Column - Position Explorer (45%) */}
        <div className="left-column position-explorer">
          {/* Practice takes the page's own board (experiment, Gate C). */}
          {playingThrough && PlayThrough ? (
            <PlayThrough
              key={opening.fen}
              name={opening.name}
              family={opening.family_id}
              fen={opening.fen}
              moves={getMovesList()}
              band={myLevel}
              onBandChange={(next) => saveMyLevel(next, 'detail')}
              onClose={closePlayThrough}
              panelSlot={isMobile ? null : practiceSlot}
              onPlans={commonPlans.length > 0 ? readPlans : undefined}
              next={nextLine}
              onward={onward}
              from={
                typeof locationState.playThroughFrom === 'number'
                  ? locationState.playThroughFrom
                  : undefined
              }
              initialSide={
                locationState.playThroughSide === 'white' ||
                locationState.playThroughSide === 'black'
                  ? locationState.playThroughSide
                  : pickedSide?.fen === opening.fen
                    ? pickedSide.side
                    : undefined
              }
              onSideChange={(side) => setPickedSide({ fen: opening.fen, side })}
            />
          ) : (
            /* Interactive Chessboard with immediate navigation */
            <div className={`chessboard-section ${styles.boardSectionCompact}`}>
              <div
                className="chessboard-container"
                style={practiceMode ? { touchAction: 'none' } : undefined}
                // react-chessboard makes every piece a focusable "button" even
                // when dragging is off; inert keeps them out of the tab order.
                inert={!practiceMode}
              >
                <Chessboard
                  options={{
                    position: practiceMode
                      ? practiceGame?.fen()
                      : (preview?.position ?? game.fen()),
                    arrows: practiceMode ? [] : (preview?.arrows ?? []),
                    boardOrientation: practiceMode ? practiceColor : studySide,
                    allowDragging: practiceMode && isUserTurn() && !isComplete,
                    dragActivationDistance: 5, // Lower threshold - library v5.2.2+ properly handles tap vs drag on mobile
                    onPieceDrop: practiceMode ? validateAndHandleMove : undefined,
                    onSquareClick:
                      practiceMode && isUserTurn() && !isComplete ? handleSquareClick : undefined,
                    squareStyle: {
                      touchAction: practiceMode ? 'none' : 'auto',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                    },
                    squareStyles: highlightSquares,
                    boardStyle: {
                      borderRadius: '8px',
                      touchAction: practiceMode ? 'none' : 'auto',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                    },
                  }}
                />
              </div>

              {/* Practice Mode Controls */}
              {practiceMode ? (
                <>
                  {/* Desktop controls — hidden on mobile via CSS */}
                  <div className={`${practiceStyles.controls} ${practiceStyles.desktopOnly}`}>
                    <div className={practiceStyles.row}>
                      <div className={practiceStyles.colorToggle}>
                        <span className={practiceStyles.label}>Playing as:</span>
                        <div className={practiceStyles.pillGroup}>
                          <button
                            className={`${practiceStyles.colorBtn} ${practiceColor === 'white' ? practiceStyles.colorBtnActive : ''}`}
                            aria-pressed={practiceColor === 'white'}
                            onClick={() => {
                              setPracticeColor('white');
                              if (practiceMode) startPractice();
                            }}
                            disabled={isComplete}
                          >
                            White
                          </button>
                          <button
                            className={`${practiceStyles.colorBtn} ${practiceColor === 'black' ? practiceStyles.colorBtnActive : ''}`}
                            aria-pressed={practiceColor === 'black'}
                            onClick={() => {
                              setPracticeColor('black');
                              if (practiceMode) {
                                const newGame = new Chess();
                                const movesArray =
                                  activePracticeLine.length > 0
                                    ? activePracticeLine
                                    : getMovesList();
                                if (movesArray.length > 0) {
                                  const move = newGame.move(movesArray[0]);
                                  if (move) {
                                    setPracticeGame(new Chess(newGame.fen()));
                                    setPracticeIndex(1);
                                    setIncorrectAttempts(0);
                                    setShowHint(false);
                                    setHighlightSquares({});
                                    setIsComplete(false);
                                  }
                                }
                              }
                            }}
                            disabled={isComplete}
                          >
                            Black
                          </button>
                        </div>
                      </div>

                      <div className={practiceStyles.progress}>
                        {isComplete ? (
                          <span className={practiceStyles.complete}>Complete!</span>
                        ) : (
                          <span className={practiceStyles.counter}>
                            Move {Math.floor(practiceIndex / 2) + 1} of{' '}
                            {Math.ceil(activePracticeLine.length / 2)}
                            {activePracticeLine.length > getMovesList().length && (
                              <span
                                className={practiceStyles.extensionTag}
                                title="The named line is extended with the most popular book continuation"
                              >
                                incl. book continuation
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      <div className={practiceStyles.actions}>
                        {!isComplete && !showHint && (
                          <button
                            className={`${practiceStyles.btn} ${practiceStyles.hintBtn}`}
                            onClick={showHintHighlight}
                            title="Show which piece to move"
                          >
                            Hint
                          </button>
                        )}
                        <button
                          className={`${practiceStyles.btn} ${practiceStyles.exitBtn}`}
                          onClick={handleExitClick}
                        >
                          Exit
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mobile bottom bar — shown only on mobile via CSS */}
                  <div className={practiceStyles.mobileBar}>
                    <div className={practiceStyles.mobilePillGroup}>
                      <button
                        className={`${practiceStyles.mobileColorBtn} ${practiceColor === 'white' ? practiceStyles.mobileColorBtnActive : ''}`}
                        aria-pressed={practiceColor === 'white'}
                        onClick={() => {
                          setPracticeColor('white');
                          if (practiceMode) startPractice();
                        }}
                        disabled={isComplete}
                        title="Play as White"
                      >
                        W
                      </button>
                      <button
                        className={`${practiceStyles.mobileColorBtn} ${practiceColor === 'black' ? practiceStyles.mobileColorBtnActive : ''}`}
                        aria-pressed={practiceColor === 'black'}
                        onClick={() => {
                          setPracticeColor('black');
                          if (practiceMode) {
                            const newGame = new Chess();
                            const movesArray =
                              activePracticeLine.length > 0 ? activePracticeLine : getMovesList();
                            if (movesArray.length > 0) {
                              const move = newGame.move(movesArray[0]);
                              if (move) {
                                setPracticeGame(new Chess(newGame.fen()));
                                setPracticeIndex(1);
                                setIncorrectAttempts(0);
                                setShowHint(false);
                                setHighlightSquares({});
                                setIsComplete(false);
                              }
                            }
                          }
                        }}
                        disabled={isComplete}
                        title="Play as Black"
                      >
                        B
                      </button>
                    </div>

                    <div className={practiceStyles.mobileProgress}>
                      {isComplete ? (
                        <span className={practiceStyles.mobileComplete}>Complete!</span>
                      ) : (
                        <span className={practiceStyles.mobileCounter}>
                          Move {Math.floor(practiceIndex / 2) + 1}/
                          {Math.ceil(activePracticeLine.length / 2)}
                        </span>
                      )}
                    </div>

                    <div className={practiceStyles.mobileActions}>
                      {!isComplete && !showHint && (
                        <button
                          className={`${practiceStyles.mobileBtn} ${practiceStyles.mobileHintBtn}`}
                          onClick={showHintHighlight}
                          title="Show which piece to move"
                        >
                          Hint
                        </button>
                      )}
                      <button
                        className={`${practiceStyles.mobileBtn} ${practiceStyles.mobileExitBtn}`}
                        onClick={handleExitClick}
                        title="Exit practice mode"
                      >
                        Exit
                      </button>
                    </div>
                  </div>
                </>
              ) : isMobile ? (
                /* Mobile (design 2a): a compact control row (nav chevrons,
                 Practice, "…" position sheet) above a full-width move row —
                 a horizontal carousel by default, expandable to the whole
                 line so long openings can be read at a glance. */
                <div className={styles.mobileBoardControls}>
                  <div className={styles.mobileControls}>
                    <button
                      onClick={() => goToMove(0)}
                      className={styles.mobileNavBtn}
                      disabled={currentMoveIndex === 0}
                      title="Go to start"
                    >
                      <ChevronsLeft size={18} />
                    </button>
                    <button
                      onClick={previousMove}
                      className={styles.mobileNavBtn}
                      disabled={currentMoveIndex === 0}
                      title="Previous move"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={nextMove}
                      className={styles.mobileNavBtn}
                      disabled={currentMoveIndex >= getMovesList().length}
                      title="Next move"
                    >
                      <ChevronRight size={18} />
                    </button>
                    <button
                      onClick={toggleFlip}
                      className={styles.mobileNavBtn}
                      aria-label="Flip board"
                      aria-pressed={flipped}
                      title="Flip board"
                    >
                      <ArrowUpDown size={16} />
                    </button>
                    <button
                      className={styles.mobilePracticeBtn}
                      onClick={handlePracticeClick}
                      data-practice-button
                      title="Practise this opening"
                    >
                      <Play size={12} />
                      Practice
                    </button>
                    <button
                      className={styles.mobileNavBtn}
                      onClick={() => setPositionSheetOpen(true)}
                      aria-label="Position tools"
                      title="Position tools"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                  {getMovesList().length > 0 && (
                    <div className={styles.mobileMoveRow}>
                      {moveListExpanded ? (
                        <div className={styles.moveListExpanded}>{renderMoveNodes()}</div>
                      ) : (
                        renderMoveStrip(true)
                      )}
                      {(moveStripOverflows || moveListExpanded) && (
                        <button
                          className={styles.moveExpandBtn}
                          onClick={() => setMoveListExpanded((v) => !v)}
                          aria-expanded={moveListExpanded}
                          aria-label={moveListExpanded ? 'Collapse move list' : 'Show full line'}
                          title={moveListExpanded ? 'Collapse moves' : 'Show full line'}
                        >
                          <ChevronDown
                            size={18}
                            className={`${styles.moveExpandChevron} ${moveListExpanded ? styles.moveExpandChevronOpen : ''}`}
                          />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Navigation Controls - Shown when not in practice mode */
                <div className="chessboard-navigation">
                  <button
                    onClick={() => goToMove(0)}
                    className="chessboard-nav-btn"
                    disabled={currentMoveIndex === 0}
                    title="Go to start"
                  >
                    <ChevronsLeft size={20} />
                  </button>
                  <button
                    onClick={previousMove}
                    className="chessboard-nav-btn"
                    disabled={currentMoveIndex === 0}
                    title="Previous move"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={nextMove}
                    className="chessboard-nav-btn"
                    disabled={currentMoveIndex >= getMovesList().length}
                    title="Next move"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <button
                    onClick={() => goToMove(getMovesList().length)}
                    className="chessboard-nav-btn"
                    disabled={currentMoveIndex >= getMovesList().length}
                    title="Go to end"
                  >
                    <ChevronsRight size={20} />
                  </button>
                  <button
                    onClick={toggleFlip}
                    className="chessboard-nav-btn"
                    aria-label="Flip board"
                    aria-pressed={flipped}
                    title="Flip board"
                  >
                    <ArrowUpDown size={18} />
                  </button>
                  <button
                    className="chessboard-nav-btn practice-toggle-btn"
                    onClick={handlePracticeClick}
                    data-practice-button
                    title="Practise this opening"
                  >
                    <Play size={14} />
                    Practice
                  </button>
                </div>
              )}

              {/* Move Strip - position scrubber (desktop; mobile inlines it above) */}
              {!practiceMode && !isMobile && renderMoveStrip()}

              {/* FEN Utilities - desktop only; mobile moves these into the position sheet */}
              {!practiceMode && !isMobile && (
                <div className="chessboard-fen-utilities">
                  <label className="fen-utilities-label">Position (FEN)</label>
                  <div className="fen-display">
                    <input type="text" value={game.fen()} readOnly className="fen-input" />
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(game.fen());
                          setFenCopied(true);
                          window.setTimeout(() => setFenCopied(false), 1500);
                        } catch {
                          // Clipboard can be unavailable; the FEN stays selectable in the field.
                        }
                      }}
                      className="copy-btn"
                    >
                      {fenCopied ? 'Copied' : 'Copy'}
                    </button>
                    <a
                      href={`https://lichess.org/analysis/${game.fen()}`}
                      aria-label="Open this position on Lichess (new tab)"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="analyze-btn"
                    >
                      Lichess
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {isMobile ? (
          /* Mobile (design 2a): overview under the board, then the one data
             surface, master games, plans and resources in a single stack */
          <div className={styles.mobileStack}>
            {/* While practising, the stack under the practice card starts at the
                videos: Overview read as part of the practice, and Common plans'
                diagram put a second board under the practice board (design
                pass, round 2 night 1). */}
            {opening?.eco && !playingThrough && (
              <div className={styles.mobileSection}>
                <h2 className={styles.mobileSectionHeading}>Overview</h2>
                <div className={styles.mobileOverview}>
                  <p
                    className={`${styles.mobileOverviewText} ${
                      overviewClampable && !overviewExpanded ? styles.mobileOverviewClamped : ''
                    }`}
                  >
                    {overviewText}
                  </p>
                  {overviewClampable && (
                    <button
                      type="button"
                      className={styles.mobileOverviewToggle}
                      onClick={() => setOverviewExpanded(!overviewExpanded)}
                    >
                      {overviewExpanded ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* While practising, the explorer would describe the page's position,
                not the one on the practice board (as on desktop). */}
            {!playingThrough && (
              <MobileDataSurface
                fen={opening.fen}
                band={band}
                onBandChange={setBand}
                popularityStats={popularityStats}
                explorer={explorerQuery}
                parentExplorer={parentExplorer}
                treeData={treeData}
                sort={moveSort}
                onSortChange={setMoveSort}
              />
            )}

            {/* Straight after the explorer surface, because this is more of the
                same thing: who played the position and how it went. What follows
                is a gradient away from the page — how to play it, then go watch
                someone explain it, then go search for yourself — and master
                games sits on the data side of that line. Collapsed it costs one
                row, so it barely moves Common plans down; the reverse is not
                true, and putting a tall section in front strands a data row
                behind a screen of scrolling.

                This REVERSES the UX-review spec's decision table, which sent it
                below Learning resources on the grounds that doing so "makes both
                breakpoints agree on block order". It does the opposite: desktop
                renders master games in the right rail under the explorer card,
                with Learning resources full-width below the grid, so desktop has
                always had this order. So does the bundle's preview card. See
                §3.2 of docs/superpowers/specs/2026-07-27-ux-review-implementation-design.md
                before moving it back, and the order guard in
                pages/__tests__/mobile-stack-order.test.tsx. */}
            {!playingThrough && <MasterGamesCard fen={opening.fen} variant="accordion" />}

            {commonPlans.length > 0 && !playingThrough && (
              <div
                className={`${styles.mobileSection} ${styles.plansAnchor}`}
                id="common-plans"
                tabIndex={-1}
              >
                <h2 className={styles.mobileSectionHeading}>Common plans</h2>
                <PlansWithDiagram
                  fen={opening.fen}
                  moves={getMovesList()}
                  plans={commonPlans}
                  variant="mobile"
                  interactive={!practiceMode}
                  orientation={studySide}
                />
              </div>
            )}

            <MobileResources
              videos={videos}
              videoContext={videoContext}
              studies={studies}
              studyContext={studyContext}
              searchLinks={searchLinks}
              openingName={opening?.name || ''}
            />
          </div>
        ) : (
          /* Right column — Overview, then one bordered explorer card holding
             the level filter and everything it governs, then master games
             outside that border because the filter does not reach them. */
          <div className={`right-column ${styles.rightColumn}`}>
            {/* While practising, the steps take this column: the explorer below
                would describe the page's position, not the one on the board. */}
            <div ref={setPracticeSlot} />
            {!playingThrough && (
              <>
                {/* Overview — about this opening */}
                {opening?.eco && (
                  <div className={styles.overviewCard}>
                    <h2 className={styles.overviewLabel}>Overview</h2>
                    <p className={styles.overviewText}>{overviewText}</p>
                  </div>
                )}

                <ExplorerCard
                  fen={opening.fen}
                  band={band}
                  onBandChange={setBand}
                  popularityStats={popularityStats}
                  explorer={explorerQuery}
                  parentExplorer={parentExplorer}
                  treeData={treeData}
                  treeLoading={treeLoading}
                  sort={moveSort}
                  onSortChange={setMoveSort}
                  onPreviewMove={(san) =>
                    setPreviewMove(san === null ? null : { fen: opening.fen, san })
                  }
                />

                <MasterGamesCard fen={opening.fen} />
              </>
            )}
          </div>
        )}
      </div>

      {/* Mobile overlay: position tools sheet */}
      {isMobile && (
        <PositionSheet
          fen={game.fen()}
          open={positionSheetOpen}
          onClose={() => setPositionSheetOpen(false)}
        />
      )}

      {/* Not gated on isMobile: the star deserves the same undo at every width. */}
      {toast && <Toast message={toast.message} onUndo={toast.onUndo} />}

      {/* Full-width sections below two-column layout (desktop only — the
          mobile stack renders plans + resources itself) */}
      {/* While practising, the page below steps aside on desktop as it does on a
          phone, so the practice reads as a mode (owner feedback, #249). */}
      {!isMobile && !playingThrough && (
        <div className={styles.fullWidthSections}>
          {/* Plans */}
          {commonPlans.length > 0 && (
            <div
              className={`${styles.stackedSection} ${styles.plansAnchor}`}
              id="common-plans"
              tabIndex={-1}
            >
              {/* The diagram stays beside the plans while they scroll, because
                  by now the main board is off screen (#228). */}
              <PlansWithDiagram
                heading={<h2 className={styles.sectionHeading}>Common plans</h2>}
                fen={opening.fen}
                moves={getMovesList()}
                plans={commonPlans}
                variant="desktop"
                interactive={!practiceMode}
                orientation={studySide}
              />
            </div>
          )}

          {/* Learning Resources — combined videos + studies */}
          {(videos.length > 0 || studies.length > 0 || searchLinks) && (
            <div className={styles.stackedSection}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionHeading}>Learning resources</h2>
                {searchLinks && (
                  <div className={styles.searchPills}>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent((opening?.name || '') + ' chess opening')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.searchPill}
                    >
                      Search YouTube
                    </a>
                    <a
                      href={searchLinks.lichess}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.searchPill}
                    >
                      Search Lichess Studies
                    </a>
                    <a
                      href={searchLinks.chessable}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.searchPill}
                    >
                      Search Chessable
                    </a>
                  </div>
                )}
              </div>
              {(videos.length > 0 || studies.length > 0) &&
                (() => {
                  // When one column falls back to the opening family, it gains an
                  // extra note line. Reserve that line in both columns so the two
                  // galleries stay aligned at the top on desktop (side-by-side).
                  const familyFallback =
                    videoContext?.source === 'family' || studyContext?.source === 'family';
                  const noteSlot = (isFamily: boolean, text: string) => {
                    if (!familyFallback) return null;
                    return isFamily ? (
                      <p className={styles.resourceFallbackNote}>{text}</p>
                    ) : (
                      <p className={styles.resourceFallbackNote} aria-hidden="true">
                        &nbsp;
                      </p>
                    );
                  };
                  return (
                    <div
                      className={`${styles.resourcesGrid} ${
                        videos.length === 0 || studies.length === 0
                          ? styles.resourcesGridSingle
                          : ''
                      }`}
                    >
                      {videos.length > 0 && (
                        <div>
                          <h3 className={styles.resourceLabel}>
                            {videoContext?.source === 'family' && videoContext.family
                              ? `Videos from the ${videoContext.family.name} family (${videos.length})`
                              : `Videos (${videos.length})`}
                          </h3>
                          {noteSlot(
                            videoContext?.source === 'family',
                            'No videos focus on this exact position yet.'
                          )}
                          <VideoErrorBoundary>
                            <VideoGallery videos={videos} hideTitle />
                          </VideoErrorBoundary>
                        </div>
                      )}
                      {studies.length > 0 && (
                        <div>
                          <h3 className={styles.resourceLabel}>
                            {studyContext?.source === 'family' && studyContext.family
                              ? `Studies from the ${studyContext.family.name} family (${studies.length})`
                              : `Studies (${studies.length})`}
                          </h3>
                          {noteSlot(
                            studyContext?.source === 'family',
                            'No studies focus on this exact position yet.'
                          )}
                          <StudiesGallery
                            studies={studies}
                            openingName={opening?.name || ''}
                            fromFamily={studyContext?.source === 'family'}
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OpeningDetailPage;
