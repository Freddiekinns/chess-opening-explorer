import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useNavigationType } from 'react-router-dom';
import { ArrowUpDown, ChevronLeft, ChevronRight, Play, RotateCcw, Search } from 'lucide-react';
import homeBoard from 'virtual:home-board';
import type { Chess as ChessClass } from 'chess.js';
import { BoardPractice } from '../components/home/BoardPractice';
import { ExplorerBoard, type MoveArrow } from '../components/home/ExplorerBoard';
import { HomePicks } from '../components/home/HomePicks';
import { MoveStrip } from '../components/home/MoveStrip';
import { OpeningName } from '../components/home/OpeningName';
import {
  OpeningPanel,
  OutOfBook,
  START_HEADING,
  StartPanel,
} from '../components/home/OpeningPanel';
import { PlayThrough, preloadTabs } from '../components/home/openingTabs';
import { PhoneOpening } from '../components/home/PhoneOpening';
import { WaysOn } from '../components/home/WaysOn';
import { PopularOpeningsGrid } from '../components/landing/PopularOpeningsGrid';
import { SearchBar } from '../components/shared/SearchBar';
import SearchOverlay from '../components/shared/SearchOverlay';
import { Toast } from '../components/shared/Toast';
import { useBoardLine } from '../hooks/useBoardLine';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useMyLevel } from '../hooks/useMyLevel';
import { useOpenOpening } from '../hooks/useOpenOpening';
import { useRepertoire } from '../hooks/useRepertoire';
import { useRepertoireToast } from '../hooks/useRepertoireToast';
import { SETTLED_MS, useSettled } from '../hooks/useSettled';
import { useShareLink } from '../hooks/useShareLink';
import { trackEvent } from '../lib/analytics';
import {
  decodeLine,
  encodeLine,
  openingPath,
  positionKey,
  replayLine,
  sansFromMoves,
  sharedHash,
  sideFor,
  type PanelTab,
  type Side,
} from '../lib/boardLine';
import {
  movesView,
  prefetchPosition,
  prefetchReplies,
  shareText,
  usePosition,
  type BoardOpening,
} from '../lib/boardPosition';
import { fetchResources } from '../lib/boardResources';
import { replayEarlyInput } from '../lib/earlyInput';
import { sideOf, type Pick } from '../lib/homePicks';
import { rankingBand } from '../lib/lichessExplorer';
import type { PlanReference } from '../lib/planReferences';
import { practiceLine } from '../lib/practiceLine';
import { prefetchTest, testLevel } from '../lib/playThroughTest';
import { prerenderFor } from '../lib/prerender';
import { SEARCH_HINT } from '../lib/searchQuery';
import { recordRecentOpening } from '../lib/recentOpenings';
import {
  buildOpeningDescription,
  buildOpeningTitle,
  buildSiteUrl,
  SITE_NAME,
} from '../lib/siteConfig';
import { mayPrefetch, whenIdle } from '../lib/staticData';
import { levelLabel } from '../lib/styleProfile';
import styles from './BoardHomePage.module.css';

/** Looked at for this long is an opening you have been to, not one passed on
 *  the way to another. */
const VISITED_MS = 1500;

/** A line in the address needs the rules, then its position. Asked for as this
 *  file loads, or each would wait for the page to draw first. */
const arrivedOn = decodeLine(window.location.hash).sans;
if (arrivedOn.length > 0) {
  import('chess.js')
    .then(({ Chess }) =>
      prefetchPosition(positionKey(replayLine(Chess, arrivedOn).fens.slice(-1)[0]))
    )
    .catch(() => {});
}

/** Arrows are for the moves people play; a sixth is a tangle. */
const MAX_ARROWS = 5;
const MIN_ARROW_SHARE = 0.025;

/** First moves go to one place, so their arrows needn't wait for chess.js. */
function firstMoveSquares(san: string) {
  return san.length === 2
    ? { from: `${san[0]}2`, to: san }
    : { from: san[1] < 'e' ? 'b1' : 'g1', to: san.slice(1) };
}

/**
 * The board, and what it teaches (#304): the home page, where you find an
 * opening, and every opening's page, whichever way you came to it. One component
 * for both routes (pages/index.ts), so playing from the first move into the
 * Sicilian and following a link to it end in the same place, and Back finds the
 * home page as it was.
 *
 * Where the board is, is the address: see hooks/useBoardLine.ts.
 */
const BoardHomePage: React.FC = () => {
  const navigationType = useNavigationType();
  const openOpening = useOpenOpening();
  const phone = useIsMobile();

  // --- The rules of chess, once the page has settled or somebody needs them.
  const [Chess, setChess] = useState<typeof ChessClass | null>(null);
  const loadChess = useCallback(() => {
    void import('chess.js').then((m) => setChess(() => m.Chess)).catch(() => {});
  }, []);
  const board = useBoardLine(Chess, phone);
  const { up, atStart, state, position, opening, fen, line, ply, side, go, pathKeys } = board;
  /** The board has the screen, and the home content is out of sight. */
  const away = up || atStart;
  useEffect(() => {
    if (Chess) return;
    if (away) return loadChess();
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(loadChess, { timeout: 3000 });
      return () => cancelIdleCallback(id);
    }
    const timer = setTimeout(loadChess, 1500);
    return () => clearTimeout(timer);
  }, [Chess, away, loadChess]);
  const waiting = up && !Chess;
  const game = useMemo(() => {
    try {
      return Chess && new Chess(fen);
    } catch {
      return null; // An address can say anything; `board.missing` answers it.
    }
  }, [Chess, fen]);

  const [myLevel, saveMyLevel] = useMyLevel();
  const band = rankingBand(myLevel) ?? 'all';
  const view = useMemo(() => movesView(position, band), [position, band]);
  const { position: before } = usePosition(ply > 0 ? (pathKeys[ply - 1] ?? null) : null);
  /** What the page is about when the position on the board has no name. */
  const about = opening ?? board.lastNamed?.position.opening ?? null;

  // --- What the visitor is likely to ask for next, fetched while they read.
  const boardShown = !phone || away;
  useEffect(() => {
    if (!position || !boardShown) return;
    return whenIdle(() => prefetchReplies(position, view));
  }, [position, view, boardShown]);
  /** An opening's link, pointed at or pressed: its position, before the click. */
  const onLikely = (e: React.SyntheticEvent) => {
    const link = (e.target as HTMLElement).closest?.('a[href^="/opening/"]');
    if (!link) return;
    const linked = decodeURIComponent(link.getAttribute('href')!.slice('/opening/'.length));
    prefetchPosition(positionKey(linked));
  };

  // What was typed or pressed while this was only index.html's drawing of it.
  useEffect(replayEarlyInput, []);

  const boardRef = useRef<HTMLDivElement>(null);
  /** Back to the board, for whoever played a move from further down the page. */
  const toBoard = () => {
    if ((boardRef.current?.getBoundingClientRect().top ?? 0) < 0) window.scrollTo(0, 0);
  };
  /** To another point, by a move or a link. The first leaves the page arrived
   *  at for Back; the rest replace each other, however far the line goes. */
  const wander = (next: string[], ahead?: string[]) => {
    go(next, {
      push: !state.wandered,
      ahead,
      state: { wandered: true, exploring: !up || state.exploring },
    });
    toBoard();
  };
  const playOn = (next: string[], via: 'board' | 'list' | 'instead', ahead?: string[]) => {
    trackEvent('board_move', { via });
    if (!up) trackEvent('board_open', { from: 'move' });
    wander(next, ahead);
  };
  const play = (san: string, via: 'board' | 'list') => {
    const next = [...line.slice(0, ply), san];
    playOn(next, via, next.every((move, i) => move === line[i]) ? line : undefined);
  };
  const step = useCallback(
    (to: number) => {
      if (to < 0 || to > line.length) return;
      trackEvent('page_action', { what: 'step' });
      const { wandered, exploring } = state;
      go(line.slice(0, to), { ahead: line, state: { wandered, exploring, scrub: true } });
    },
    [go, line, state]
  );
  const toParent = (parent: { fen: string; name: string }) => {
    const at = pathKeys.indexOf(positionKey(parent.fen));
    if (at < 0) return openOpening(parent, 'parent', side);
    trackEvent('board_open', { from: 'parent' });
    wander(line.slice(0, at), line);
  };

  // --- The board.
  // Drawn for someone finding an opening by its moves. On an opening they came
  // to by name they'd be read as its own, so there they wait to be asked for.
  const [arrowsAsked, setArrowsAsked] = useState<boolean | null>(null);
  const arrowsWanted = arrowsAsked ?? (!up || state.exploring === true);
  const arrows = useMemo<MoveArrow[]>(() => {
    if (!view || waiting) return [];
    const { moves, totalGames } = view.result;
    const legal = ply === 0 ? null : game?.moves({ verbose: true });
    return moves
      .filter((move) => move.games / totalGames >= MIN_ARROW_SHARE)
      .slice(0, MAX_ARROWS)
      .flatMap((move) => {
        const squares = legal
          ? legal.find((m) => m.san === move.san)
          : ply === 0
            ? firstMoveSquares(move.san)
            : undefined;
        return squares
          ? {
              san: move.san,
              from: squares.from,
              to: squares.to,
              share: move.games / totalGames,
              tag: shareText(move.games, totalGames),
            }
          : [];
      });
  }, [view, waiting, ply, game]);
  const noMoves = position !== null && !waiting && arrows.length === 0;
  const showArrows = arrowsWanted && !noMoves;

  const legal = useCallback(
    (from: string) =>
      game ? game.moves({ square: from as never, verbose: true }).map((m) => m.to) : [],
    [game]
  );
  const onMove = (from: string, to: string) => {
    // A pawn reaching the end offers four moves, the knight first. It is a queen.
    const move = game
      ?.moves({ verbose: true })
      .find((m) => m.from === from && m.to === to && (m.promotion ?? 'q') === 'q');
    const san = move?.san ?? arrows.find((a) => a.from === from && a.to === to)?.san;
    if (san) play(san, 'board');
  };

  // --- What is said beside the board, or under it.
  const { askedTab } = board;
  const [tab, setTab] = useState<PanelTab>(askedTab ?? 'moves');
  // A shared link pasted over this page is a new address, not a new page.
  useEffect(() => {
    if (askedTab) setTab(askedTab);
  }, [askedTab]);
  const [plan, setPlan] = useState<PlanReference | null>(null);
  const changeTab = (next: PanelTab) => {
    if (next !== tab) trackEvent('board_tab', { tab: next });
    setTab(next);
  };
  const [kind, setKind] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const { toggleWithToast, toast } = useRepertoireToast();
  const { repertoire } = useRepertoire();

  const pick = (chosen: Pick, from: 'pick' | 'surprise') => {
    setKind(chosen.kind);
    setTab('moves');
    openOpening({ ...chosen, moves: chosen.sans.join(' ') }, from, sideOf(chosen));
  };
  const surprise = () => {
    const others = homeBoard.picks.filter((p) => p.fen !== opening?.fen);
    pick(others[Math.floor(Math.random() * others.length)], 'surprise');
  };
  const { share, copy, message: shareMessage } = useShareLink(phone);
  const sharePosition = () => {
    const sans = line.slice(0, ply);
    const at = opening?.fen ?? board.pageFen;
    const url = new URL(at ? openingPath(at) : '/', window.location.origin);
    url.hash = opening
      ? sharedHash(
          { sans, side, tab: phone ? undefined : tab },
          { sans: sansFromMoves(opening.moves), side: sideFor(opening.name, opening.family_id) }
        )
      : encodeLine({ sans, side });
    void share(url.href, opening ? `${opening.name} on ${SITE_NAME}` : SITE_NAME);
  };
  const copyFen = () => void copy(fen, 'FEN copied', 'Couldn’t copy the FEN.');
  // By position, not by FEN: 271 openings share their board with another page,
  // and may have been saved from that one, under its name.
  const savedAs = opening
    ? repertoire.find((entry) => positionKey(entry.fen) === positionKey(opening.fen))
    : undefined;
  const save = (chosen: BoardOpening) =>
    toggleWithToast(
      savedAs ?? {
        fen: chosen.fen,
        name: chosen.name,
        eco: chosen.eco,
        moves: chosen.moves,
        complexity: levelLabel(chosen.style_profile),
        color: side,
      }
    );
  const visited = useSettled(up ? opening : null, VISITED_MS);
  useEffect(() => {
    if (visited) recordRecentOpening(visited);
  }, [visited]);

  // --- Practice, on the page's own board.
  const canPractise = !!opening && sansFromMoves(opening.moves).length >= 2;
  const practising = canPractise && state.practising === true;
  const [practiceSlot, setPracticeSlot] = useState<HTMLElement | null>(null);
  const practiceButton = useRef<HTMLButtonElement>(null);
  const openedPractice = useRef(false);
  const openingFen = opening?.fen;
  useEffect(() => {
    if (canPractise && openingFen) prefetchTest(openingFen, testLevel(band));
  }, [canPractise, openingFen, band]);
  // The tabs and practice, so that neither opens on "Loading".
  useEffect(() => {
    if (!up || !opening || !Chess || !mayPrefetch()) return;
    let cancel = () => {};
    const timer = setTimeout(() => {
      cancel = whenIdle(() => {
        preloadTabs(opening);
        fetchResources(opening.fen).catch(() => {});
        if (!canPractise) return;
        PlayThrough.preload().catch(() => {});
        void practiceLine(Chess, sansFromMoves(opening.moves), side, band);
      });
    }, SETTLED_MS);
    return () => {
      clearTimeout(timer);
      cancel();
    };
  }, [up, opening, Chess, canPractise, side, band]);
  const { restate } = board;
  const practise = () => {
    trackEvent('playthrough_start');
    window.scrollTo(0, 0);
    openedPractice.current = true;
    restate({ practising: true, practice: undefined }, { push: true });
  };
  const navigate = useNavigate();
  const closePractice = () => {
    if (openedPractice.current) {
      openedPractice.current = false;
      navigate(-1);
    } else {
      restate({ practising: false });
    }
  };
  const wasPractising = useRef(false);
  /** Practice is closing to show the plans, which on a phone are down the page. */
  const toPlans = useRef(false);
  useEffect(() => {
    const closed = wasPractising.current && !practising;
    wasPractising.current = practising;
    if (!closed) return;
    if (!toPlans.current) {
      practiceButton.current?.focus();
      return;
    }
    toPlans.current = false;
    // A frame later: closing is a Back, and the browser's own scroll for it
    // lands after this and would undo it.
    const frame = requestAnimationFrame(() => {
      const plans = panelRef.current?.querySelector<HTMLElement>('[data-section="plans"]');
      plans?.scrollIntoView();
      plans?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [practising]);

  // A switch of sides is kept for the next time.
  const [pickedSide, setPickedSide] = useState<{ fen: string; side: Side } | null>(null);
  const practiceSide =
    pickedSide && pickedSide.fen === openingFen ? pickedSide.side : (state.practiceSide ?? side);

  const panelRef = useRef<HTMLDivElement>(null);

  // --- Scrolling. The home content stays mounted under an opening, so Back
  // finds its filters and its place.
  const homeScroll = useRef(0);
  const wasAway = useRef(away);
  useEffect(() => {
    const remember = () => {
      if (!wasAway.current) homeScroll.current = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);
  useLayoutEffect(() => {
    if (wasAway.current === away && !state.chosen) return;
    const returning = wasAway.current && !away;
    wasAway.current = away;
    const top = returning && navigationType === 'POP' ? homeScroll.current : 0;
    window.scrollTo(0, top);
    if (!returning) return;
    // Again a frame later: the browser's own restore for a Back can land after this.
    const frame = requestAnimationFrame(() => window.scrollTo(0, top));
    return () => cancelAnimationFrame(frame);
  }, [away, state.chosen, navigationType, board.entry]);

  // A phone's sections are where a computer's tabs are. What is above one is
  // still loading as the link opens, so it is held there until the visitor moves.
  const settledHere = useSettled(openingFen);
  useEffect(() => {
    const panel = panelRef.current;
    if (!phone || !askedTab || askedTab === 'moves' || !settledHere || !panel) return;
    const show = () => panel.querySelector(`[data-section="${askedTab}"]`)?.scrollIntoView();
    show();
    if (typeof ResizeObserver === 'undefined') return;
    const grown = new ResizeObserver(show);
    grown.observe(panel);
    const leave = () => grown.disconnect();
    const moves = ['touchstart', 'pointerdown', 'wheel', 'keydown'] as const;
    moves.forEach((move) => window.addEventListener(move, leave, { passive: true }));
    return () => {
      leave();
      moves.forEach((move) => window.removeEventListener(move, leave));
    };
  }, [phone, askedTab, settledHere]);

  // The tile or link pressed is hidden once its opening is up, and a hidden
  // element drops focus to the top of the page. So it moves to the opening's
  // name, and Back returns it to the tile.
  const homeFocus = useRef<HTMLElement | null>(null);
  const keepHomeFocus = (e: React.FocusEvent<HTMLElement>) => {
    // Not the search box: focus there opens its list over the page.
    homeFocus.current = e.target.closest('input') ? null : e.target;
  };
  const nameShown = position !== null || board.failed;
  const arrivedAt = useRef(board.entry);
  useEffect(() => {
    // Arriving on the page is not a move within it.
    if (arrivedAt.current === board.entry) return;
    arrivedAt.current = '';
    // The browser may not have dropped it yet, so a hidden one counts as lost.
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('[hidden]')) return;
    const target = away
      ? page.current?.querySelector<HTMLElement>('h1[tabindex]')
      : homeFocus.current;
    if (!away) homeFocus.current = null;
    if (away && !nameShown) return;
    target?.focus({ preventScroll: true });
  }, [away, nameShown, openingFen, board.entry]);

  useEffect(() => {
    if (practising) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (target.closest('input, select, textarea, [role="tablist"], [role="dialog"]')) return;
      if (e.key === 'ArrowLeft') step(ply - 1);
      else if (e.key === 'ArrowRight') step(ply + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [practising, step, ply]);

  const page = useRef<HTMLDivElement>(null);
  const allRef = useRef<HTMLElement>(null);
  const toAll = () => allRef.current?.scrollIntoView({ block: 'start' });
  const seeAll = (style: string) => {
    const params = new URLSearchParams(window.location.search);
    params.delete('family');
    params.set('style', style);
    navigate({ pathname: '/', search: `?${params}` }, { replace: true });
    toAll();
  };

  // Kept once it has been shown, for Back. Not made at all for someone who came
  // straight to an opening: it is another page's heading and links.
  const [homeSeen, setHomeSeen] = useState(!away);
  if (!away && !homeSeen) setHomeSeen(true);

  const landed = up && !position ? prerenderFor(window.location.pathname) : null;
  const prerender = landed && <div dangerouslySetInnerHTML={{ __html: landed }} />;

  if (board.missing) {
    return (
      <div className="detail-page-body">
        <title>{`Opening not found — ${SITE_NAME}`}</title>
        <div className="error-state">
          <h1>Opening not found</h1>
          <Link to="/" className="back-link">
            Find an opening
          </Link>
        </div>
      </div>
    );
  }
  // What this response's HTML already said about the opening, until there is more.
  if (prerender) {
    return (
      <div className="detail-page-body">
        {board.failed && (
          <div className="error-state">
            <h2>This opening didn&rsquo;t load</h2>
            <button type="button" className="btn btn--secondary" onClick={board.retry}>
              Try again
            </button>
          </div>
        )}
        {prerender}
      </div>
    );
  }

  const changeBand = (next: typeof band) => saveMyLevel(next, up ? 'detail' : 'landing');
  const playListed = (san: string) => play(san, 'list');
  const tools = { fen, side, onShare: sharePosition, onCopyFen: copyFen };
  const lastSan = ply > 0 ? line[ply - 1] : undefined;
  const moves = about &&
    position && {
      here: { position, view },
      before: before && { position: before, view: movesView(before, band) },
      ply,
      played: lastSan,
      opening: about,
      onPlay: playListed,
      onInstead: (san: string) => playOn([...line.slice(0, ply - 1), san], 'instead'),
      onParent: toParent,
    };
  const loading = board.failed ? (
    <p className={styles.note}>
      This position didn&rsquo;t load.{' '}
      <button type="button" onClick={board.retry}>
        Try again
      </button>
    </p>
  ) : (
    <p className={styles.note} role="status">
      Loading…
    </p>
  );
  const openingName = about?.name ?? board.name;
  const name = (
    <OpeningName
      name={atStart ? START_HEADING : openingName}
      note={up && position && !opening ? (about ? 'Out of book. Last in:' : 'Out of book') : null}
      phone={phone}
      saved={!!savedAs}
      onSave={opening ? () => save(opening) : undefined}
      tools={position && up && !practising ? tools : undefined}
    />
  );

  return (
    <div
      ref={page}
      className={`landing-page ${styles.page} ${away ? styles.up : ''}`}
      onPointerOver={onLikely}
      onPointerDown={onLikely}
      onFocus={onLikely}
    >
      {up ? <OpeningHead opening={about} /> : <HomeHead />}

      <div className={`${styles.top} ${practising ? styles.practising : ''}`}>
        {/* In practice too, so that the board stays where it is. */}
        {phone && away && name}
        <div className={styles.boardColumn} hidden={phone && !away}>
          {phone && !away ? null : practising && opening ? (
            <BoardPractice
              Chess={Chess}
              opening={opening}
              side={practiceSide}
              onSideChange={(next) => setPickedSide({ fen: opening.fen, side: next })}
              band={band}
              onBandChange={changeBand}
              slot={phone ? null : practiceSlot}
              onClose={closePractice}
              onPlans={
                opening.common_plans.length > 0
                  ? () => {
                      setTab('plans');
                      toPlans.current = phone;
                      closePractice();
                    }
                  : undefined
              }
              cameFrom={practiceSide === state.practiceSide ? state.practice : undefined}
              onNext={(sans, chosen, practice) => {
                openedPractice.current = false;
                go(sans, {
                  state: { practising: true, practiceSide: chosen, side: chosen, practice },
                });
              }}
            />
          ) : (
            <>
              <div ref={boardRef} className={styles.board}>
                <ExplorerBoard
                  fen={fen}
                  side={side}
                  lastMove={board.lastMove}
                  arrows={showArrows ? arrows : []}
                  legal={legal}
                  onMove={onMove}
                  plan={plan}
                  home={!away}
                  onTouched={Chess ? undefined : loadChess}
                />
              </div>
              {plan ? (
                <p className={styles.plan} role="status">
                  {plan.description}
                </p>
              ) : (
                <MoveStrip
                  line={line}
                  ply={ply}
                  onStep={step}
                  empty={
                    up
                      ? ''
                      : showArrows
                        ? 'Play a move. The percentage is how often it’s played.'
                        : 'Play a move on the board.'
                  }
                />
              )}
              <div className={styles.controls}>
                {(up || line.length > 0) && (
                  <>
                    <button
                      type="button"
                      className={styles.icon}
                      aria-label="Previous move"
                      disabled={ply === 0}
                      onClick={() => step(ply - 1)}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      className={styles.icon}
                      aria-label="Next move"
                      disabled={ply >= line.length}
                      onClick={() => step(ply + 1)}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={styles.icon}
                  aria-label="Turn the board round"
                  title="Turn the board round"
                  onClick={() => {
                    trackEvent('board_flipped', { to: side === 'white' ? 'black' : 'white' });
                    board.turn();
                  }}
                >
                  <ArrowUpDown size={18} />
                </button>
                {/* To a fresh board: on a phone, home has none. */}
                {phone && (up || line.length > 0) && (
                  <button
                    type="button"
                    className={`${styles.icon} ${styles.again}`}
                    aria-label="Start again"
                    onClick={() => navigate(`/#${side}`)}
                  >
                    <RotateCcw size={18} />
                  </button>
                )}
                {!phone && away && (
                  <button type="button" className={styles.reset} onClick={() => navigate('/')}>
                    <RotateCcw size={16} aria-hidden="true" />
                    Start again
                  </button>
                )}
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={`${styles.show} ${showArrows ? styles.on : ''}`}
                    aria-pressed={showArrows}
                    disabled={noMoves}
                    onClick={() => {
                      trackEvent('page_action', { what: 'arrows' });
                      setArrowsAsked(!arrowsWanted);
                    }}
                  >
                    {showArrows ? 'Hide arrows' : 'Show arrows'}
                  </button>
                  {canPractise && (
                    <button
                      ref={practiceButton}
                      type="button"
                      className={styles.practise}
                      title="Practise this opening"
                      onClick={practise}
                    >
                      <Play size={13} aria-hidden="true" />
                      Practice
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className={styles.side}>
          {!phone && practising && name}
          <div ref={setPracticeSlot} hidden={!practising} />
          {atStart && position && (
            <StartPanel
              heading={!phone}
              position={position}
              view={view}
              band={band}
              onBandChange={changeBand}
              onPlay={playListed}
            />
          )}
          {!practising && up && (
            <div ref={panelRef}>
              {position && !opening ? (
                <OutOfBook
                  position={position}
                  ply={ply}
                  line={line}
                  lastNamed={
                    board.lastNamed && {
                      ...board.lastNamed,
                      view: movesView(board.lastNamed.position, band),
                    }
                  }
                  onPlay={playListed}
                  onBackTo={(to, san) =>
                    san ? playOn([...line.slice(0, to), san], 'instead') : step(to)
                  }
                  tools={phone ? undefined : tools}
                />
              ) : phone ? (
                moves ? (
                  <PhoneOpening
                    {...moves}
                    band={band}
                    onBandChange={changeBand}
                    side={side}
                    board={boardRef}
                  />
                ) : (
                  loading
                )
              ) : (
                <>
                  {moves ? (
                    <OpeningPanel
                      {...moves}
                      head={name}
                      band={band}
                      onBandChange={changeBand}
                      tab={tab}
                      onTab={changeTab}
                      onPlan={setPlan}
                    />
                  ) : (
                    <>
                      {name}
                      {loading}
                    </>
                  )}
                </>
              )}
            </div>
          )}
          {homeSeen && (
            <div className={styles.home} hidden={away} onFocus={keepHomeFocus}>
              <h1>Find an opening to explore</h1>
              <div className={styles.search}>
                <Search size={18} aria-hidden="true" />
                {/* A phone's opens over the page, as every search there does. */}
                <SearchBar
                  placeholder={SEARCH_HINT}
                  onSelect={(found) => openOpening(found, 'search')}
                  onSurprise={surprise}
                  onActivate={phone ? () => setSearching(true) : undefined}
                />
              </div>
              <HomePicks
                phone={phone}
                shown={!away}
                saved={repertoire}
                kind={kind}
                onKind={(next) => {
                  trackEvent('page_action', { what: 'pick_kind' });
                  setKind(next);
                }}
                onPick={(p) => pick(p, 'pick')}
                onSaved={(entry, from) => openOpening(entry, 'repertoire', from)}
                onSeeAll={seeAll}
              />
              <WaysOn phone={phone} onBrowse={toAll} />
            </div>
          )}
        </div>
      </div>

      {homeSeen && (
        <section ref={allRef} className={styles.all} hidden={away} onFocus={keepHomeFocus}>
          <PopularOpeningsGrid paused={away} onOpen={(card) => openOpening(card, 'card')} />
        </section>
      )}

      <SearchOverlay open={searching} onClose={() => setSearching(false)} />

      {shareMessage ? (
        <Toast message={shareMessage} showStar={false} />
      ) : (
        toast && <Toast message={toast.message} onUndo={toast.onUndo} />
      )}
    </div>
  );
};

const HomeHead = () => {
  const url = buildSiteUrl('/');
  const title = `${SITE_NAME} — Discover, explore and learn chess openings`;
  const description =
    'Explore 12,000+ chess openings with videos, studies, win rates, and practice tools. Find the perfect opening for your style.';
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  );
};

/**
 * Must match what middleware.ts already wrote into <head>: React 19 hoists these
 * beside the existing ones rather than replacing them. Canonical, og:url and the
 * JSON-LD are the middleware's alone, because only it knows which address owns a
 * position that has two.
 */
const OpeningHead: React.FC<{ opening: BoardOpening | null }> = ({ opening }) => {
  if (!opening) return <title>{`Chess opening — ${SITE_NAME}`}</title>;
  const title = buildOpeningTitle({ ...opening, sharesName: opening.shares_name });
  const description = buildOpeningDescription(opening);
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
    </>
  );
};

export default BoardHomePage;
