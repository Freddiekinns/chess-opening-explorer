import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import {
  ArrowUpDown,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  MoveUpRight,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import homeBoard from 'virtual:home-board';
import type { Chess as ChessClass } from 'chess.js';
import { ExplorerBoard, type MoveArrow } from '../components/home/ExplorerBoard';
import { HomePicks, OtherOpenings, Tile } from '../components/home/HomePicks';
import { OpeningPanel } from '../components/home/OpeningPanel';
import { PopularOpeningsGrid } from '../components/landing/PopularOpeningsGrid';
import { Toast } from '../components/shared/Toast';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useMyLevel } from '../hooks/useMyLevel';
import { useOpenOpening } from '../hooks/useOpenOpening';
import { useRepertoire } from '../hooks/useRepertoire';
import { useRepertoireToast } from '../hooks/useRepertoireToast';
import { trackEvent } from '../lib/analytics';
import { HOME_BOARD_ON } from '../lib/homeSwitch';
import { useShareLink } from '../hooks/useShareLink';
import {
  decodeLine,
  encodeLine,
  type PanelTab,
  numbered,
  positionKey,
  replayLine,
  sansFromMoves,
  sideFor,
  type Side,
} from '../lib/boardLine';
import {
  movesView,
  nameAt,
  shareText,
  useLastNamed,
  usePosition,
  type BoardOpening,
} from '../lib/boardPosition';
import { sideOf, type Pick } from '../lib/homePicks';
import { rankingBand } from '../lib/lichessExplorer';
import type { PlanReference } from '../lib/planReferences';
import { practiceLine, type PracticeLine } from '../lib/practiceLine';
import { prefetchTest, testLevel } from '../lib/playThroughTest';
import { levelLabel } from '../lib/styleProfile';
import { loadFullSearchIndex } from '../lib/searchIndex';
import { buildSiteUrl, SITE_NAME } from '../lib/siteConfig';
import styles from './BoardHomePage.module.css';

// Both parse games, so both need chess.js; neither is wanted on arrival.
const PGNInputModal = lazy(() =>
  import('../components/shared/PGNInputModal').then((m) => ({ default: m.PGNInputModal }))
);
const PlayThrough = lazy(() => import('../components/detail/PlayThrough'));

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Arrows are for the moves people play; a sixth is a tangle. */
const MAX_ARROWS = 5;
const MIN_ARROW_SHARE = 0.025;

/** Kept beside the address: moves ahead of the one shown, and whether practice is open. */
interface LineState {
  line?: string[];
  chosen?: boolean;
  practising?: boolean;
  practiceSide?: Side;
}

/** First moves go to one place, so their arrows needn't wait for chess.js. */
function firstMoveSquares(san: string) {
  return san.length === 2
    ? { from: `${san[0]}2`, to: san }
    : { from: san[1] < 'e' ? 'b1' : 'g1', to: san.slice(1) };
}

const startsWith = (line: string[], start: string[]) =>
  line.length >= start.length && start.every((san, i) => san === line[i]);

/**
 * The home page as a board you can play on (#304). With nothing played it says
 * what to learn; with an opening on the board the same screen teaches it. Off
 * until `homeSwitch.ts` says otherwise; LandingPage.tsx is what visitors see.
 *
 * The line is in the address (lib/boardLine.ts), so every way in — a pick, a
 * card, search, the repertoire, a pasted game, a move — is a navigation, and
 * Back undoes it.
 */
const BoardHomePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const openOpening = useOpenOpening();
  const phone = useIsMobile();
  const state = useMemo(() => (location.state as LineState | null) ?? {}, [location.state]);

  // --- The rules of chess, once the page has settled or somebody needs them.
  const [Chess, setChess] = useState<typeof ChessClass | null>(null);
  const loadChess = useCallback(() => {
    void import('chess.js').then((m) => setChess(() => m.Chess)).catch(() => {});
  }, []);
  const {
    sans: asked,
    side,
    tab: askedTab,
  } = useMemo(() => decodeLine(location.hash), [location.hash]);
  const up = asked.length > 0;
  useEffect(() => {
    if (Chess) return;
    if (up) return loadChess();
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(loadChess, { timeout: 3000 });
      return () => cancelIdleCallback(id);
    }
    const timer = setTimeout(loadChess, 1500);
    return () => clearTimeout(timer);
  }, [Chess, up, loadChess]);

  // --- The line, and where on it the board is.
  const replayed = useMemo(() => {
    if (!Chess) return null;
    const here = replayLine(Chess, asked);
    const ahead = state.line ? replayLine(Chess, state.line) : here;
    return { ...(startsWith(ahead.sans, here.sans) ? ahead : here), ply: here.sans.length };
  }, [Chess, asked, state.line]);
  const ply = replayed?.ply ?? 0;
  const line = useMemo(() => replayed?.sans ?? [], [replayed]);
  const fen = replayed?.fens[ply] ?? START_FEN;
  const waiting = up && !replayed;
  const key = waiting ? null : positionKey(fen);
  const game = useMemo(() => (Chess ? new Chess(fen) : null), [Chess, fen]);

  const { position, failed, retry } = usePosition(key);
  const opening = position?.opening ?? null;
  const [myLevel, saveMyLevel] = useMyLevel();
  const band = rankingBand(myLevel) ?? 'all';
  const view = useMemo(() => movesView(position, band), [position, band]);
  const pathKeys = useMemo(
    () => (replayed ? replayed.fens.slice(0, ply + 1).map(positionKey) : []),
    [replayed, ply]
  );
  const lastNamed = useLastNamed(pathKeys, ply > 0 && position !== null && !opening);

  const go = useCallback(
    (sans: string[], options: { side?: Side; ahead?: string[]; push?: boolean } = {}) => {
      const next: LineState = options.ahead ? { line: options.ahead } : {};
      navigate(
        {
          pathname: '/',
          search: location.search,
          hash: encodeLine({ sans, side: options.side ?? side }),
        },
        { replace: !options.push, state: next }
      );
    },
    [navigate, location.search, side]
  );

  /** Plays a move from here. The first one is a history entry; the rest replace
   *  it, so one Back is home however far the line went. */
  const play = useCallback(
    (san: string) => {
      const next = [...line.slice(0, ply), san];
      if (ply === 0) trackEvent('board_open', { from: 'move' });
      go(next, { push: ply === 0, ahead: startsWith(line, next) ? line : undefined });
    },
    [go, line, ply]
  );
  const step = useCallback(
    (to: number) => {
      if (to >= 0 && to <= line.length) go(line.slice(0, to), { ahead: line });
    },
    [go, line]
  );

  // --- The board.
  const [showArrows, setShowArrows] = useState(true);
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

  const legal = useCallback(
    (from: string) =>
      game ? game.moves({ square: from as never, verbose: true }).map((m) => m.to) : [],
    [game]
  );
  const onMove = useCallback(
    (from: string, to: string) => {
      const move = game?.moves({ verbose: true }).find((m) => m.from === from && m.to === to);
      // A pawn reaching the end offers four moves; the queen is listed first.
      const san = move?.san ?? arrows.find((a) => a.from === from && a.to === to)?.san;
      if (san) play(san);
    },
    [game, arrows, play]
  );

  // --- The panel.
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
  const [kind, setKind] = useState('classical');
  const { isSaved, toggleWithToast, toast } = useRepertoireToast();
  const { repertoire } = useRepertoire();

  const pick = (chosen: Pick, from: 'pick' | 'other' | 'surprise') => {
    setKind(chosen.kind);
    setTab('moves');
    openOpening({ ...chosen, moves: chosen.sans.join(' ') }, from, sideOf(chosen));
  };
  const surprise = () => {
    const others = homeBoard.picks.filter((p) => p.fen !== opening?.fen);
    pick(others[Math.floor(Math.random() * others.length)], 'surprise');
  };
  const { share, message: shareMessage } = useShareLink(phone);
  const sharePosition = () => {
    // The address as it is now, less whatever a campaign or another site added.
    const url = new URL(HOME_BOARD_ON ? '/' : `/${location.search}`, window.location.origin);
    url.hash = encodeLine({ sans: line.slice(0, ply), side, tab: opening ? tab : undefined });
    void share(url.href, opening ? `${opening.name} on ${SITE_NAME}` : SITE_NAME);
  };
  const save = (chosen: BoardOpening) =>
    toggleWithToast({
      fen: chosen.fen,
      name: chosen.name,
      eco: chosen.eco,
      moves: chosen.moves,
      complexity: levelLabel(chosen.style_profile),
    });

  // --- Practice: the opening page's own, on this page's board.
  const canPractise = !!opening && sansFromMoves(opening.moves).length >= 2;
  const practising = canPractise && state.practising === true;
  const [practiceSlot, setPracticeSlot] = useState<HTMLElement | null>(null);
  const practiceButton = useRef<HTMLButtonElement>(null);
  const openedPractice = useRef(false);
  const openingFen = opening?.fen;
  useEffect(() => {
    if (canPractise && openingFen) prefetchTest(openingFen, testLevel(band));
  }, [canPractise, openingFen, band]);
  const practise = () => {
    trackEvent('playthrough_start');
    // Scrolled down a phone's panel, the board would go with it: nothing is
    // pinned in practice, where the steps need the room.
    window.scrollTo(0, 0);
    openedPractice.current = true;
    navigate(location, { state: { ...state, practising: true } });
  };
  const closePractice = () => {
    if (openedPractice.current) {
      openedPractice.current = false;
      navigate(-1);
    } else {
      navigate(location, { replace: true, state: { ...state, practising: false } });
    }
  };
  const wasPractising = useRef(false);
  useEffect(() => {
    if (wasPractising.current && !practising) practiceButton.current?.focus();
    wasPractising.current = practising;
  }, [practising]);

  // The line practice plays, worked out when it opens. Not again when the level
  // is changed inside it: that would swap the line under the learner.
  const practiceSide = state.practiceSide ?? side;
  const [drill, setDrill] = useState<(PracticeLine & { from: string }) | null>(null);
  const drillFrom = `${openingFen} ${practiceSide}`;
  const drillBand = useRef(band);
  drillBand.current = band;
  const openingMoves = opening?.moves;
  useEffect(() => {
    if (!practising || !Chess || !openingMoves) return;
    let live = true;
    void practiceLine(Chess, sansFromMoves(openingMoves), practiceSide, drillBand.current).then(
      (found) => live && setDrill({ ...found, from: drillFrom })
    );
    return () => {
      live = false;
    };
  }, [practising, Chess, openingMoves, practiceSide, drillFrom]);
  const drillNext = drill?.next && {
    name: drill.next.name,
    move: numbered(drill.moves.length, drill.next.san),
    onGo: (chosen: Side) => {
      trackEvent('playthrough_next');
      openedPractice.current = false;
      navigate(
        {
          pathname: '/',
          search: location.search,
          hash: encodeLine({ sans: [...drill.moves, drill.next!.san], side: chosen }),
        },
        { replace: true, state: { practising: true, practiceSide: chosen } as LineState }
      );
    },
  };

  // --- Scrolling. The home content stays mounted under an opening, so Back
  // finds its filters and its place.
  const homeScroll = useRef(0);
  const wasUp = useRef(up);
  useEffect(() => {
    const remember = () => {
      if (!wasUp.current) homeScroll.current = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);
  useLayoutEffect(() => {
    if (wasUp.current === up && !state.chosen) return;
    const returning = wasUp.current && !up;
    wasUp.current = up;
    const top = returning && navigationType === 'POP' ? homeScroll.current : 0;
    window.scrollTo(0, top);
    if (!returning) return;
    // Again a frame later: the browser's own restore for a Back can land after this.
    const frame = requestAnimationFrame(() => window.scrollTo(0, top));
    return () => cancelAnimationFrame(frame);
  }, [up, state.chosen, navigationType, location.key]);

  // The tile or link pressed is hidden once its opening is up, and a hidden
  // element drops focus to the top of the page. So it moves to the opening's
  // name, and Back returns it to the tile.
  const panelRef = useRef<HTMLDivElement>(null);
  const homeFocus = useRef<HTMLElement | null>(null);
  const keepHomeFocus = (e: React.FocusEvent<HTMLElement>) => {
    homeFocus.current = e.target;
  };
  const nameShown = position !== null || failed;
  useEffect(() => {
    // The browser may not have dropped it yet, so a hidden one counts as lost.
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('[hidden]')) return;
    const target = up ? panelRef.current?.querySelector('h2') : homeFocus.current;
    if (!up) homeFocus.current = null;
    if (up && !nameShown) return;
    target?.focus({ preventScroll: true });
  }, [up, nameShown, openingFen]);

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

  // The move shown stays in sight in a list longer than its row.
  const currentMove = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const move = currentMove.current;
    const list = move?.parentElement;
    if (move && list) list.scrollLeft = move.offsetLeft - list.clientWidth + move.offsetWidth + 24;
  }, [ply, line, canPractise, plan]);

  // --- Paste a game.
  const [pasting, setPasting] = useState(false);
  const [index, setIndex] = useState<Awaited<ReturnType<typeof loadFullSearchIndex>>>([]);
  useEffect(() => {
    if (!pasting || index.length > 0) return;
    let live = true;
    void loadFullSearchIndex().then((openings) => live && setIndex(openings));
    return () => {
      live = false;
    };
  }, [pasting, index.length]);

  const allRef = useRef<HTMLElement>(null);
  const seeAll = (style: string) => {
    const params = new URLSearchParams(location.search);
    params.delete('family');
    params.set('style', style);
    navigate({ pathname: '/', search: `?${params}` }, { replace: true });
    allRef.current?.scrollIntoView({ block: 'start' });
  };

  const canonicalUrl = buildSiteUrl('/');
  const seoTitle = `${SITE_NAME} — Discover, explore and learn chess openings`;
  const seoDescription =
    'Explore 12,000+ chess openings with videos, studies, win rates, and practice tools. Find the perfect opening for your style.';

  const savedShown = phone ? 3 : 4;
  const lastMove = ply > 0 ? replayed?.squares[ply - 1] : null;

  return (
    <div className={`landing-page ${styles.page} ${up ? styles.up : ''}`}>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />

      <div className={`${styles.top} ${practising ? styles.practising : ''}`}>
        <div className={styles.boardColumn}>
          {practising && opening && drill?.from !== drillFrom ? (
            <p className={styles.hint} role="status">
              Loading practice…
            </p>
          ) : practising && opening && drill ? (
            <Suspense
              fallback={
                <p className={styles.hint} role="status">
                  Loading practice…
                </p>
              }
            >
              <PlayThrough
                key={opening.fen}
                name={opening.name}
                family={opening.family_id ?? undefined}
                fen={opening.fen}
                moves={drill.moves}
                band={band}
                onBandChange={(next) => saveMyLevel(next, 'landing')}
                onClose={closePractice}
                panelSlot={phone ? null : practiceSlot}
                next={drillNext}
                initialSide={practiceSide}
                onPlans={
                  opening.common_plans.length > 0
                    ? () => {
                        setTab('plans');
                        closePractice();
                      }
                    : undefined
                }
              />
            </Suspense>
          ) : (
            <>
              <ExplorerBoard
                fen={fen}
                side={side}
                lastMove={lastMove}
                arrows={showArrows ? arrows : []}
                legal={legal}
                onMove={onMove}
                plan={plan}
                home={!up}
                onTouched={Chess ? undefined : loadChess}
              />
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
                {plan ? (
                  <p className={styles.hint} role="status">
                    {plan.description}
                  </p>
                ) : line.length > 0 ? (
                  <div className={styles.moves}>
                    {line.map((san, i) => (
                      <button
                        key={i}
                        type="button"
                        ref={i === ply - 1 ? currentMove : undefined}
                        className={`${styles.move} ${i === ply - 1 ? styles.current : ''}`}
                        aria-current={i === ply - 1 ? 'step' : undefined}
                        onClick={() => step(i + 1)}
                      >
                        {i % 2 === 0 ? `${i / 2 + 1}. ` : ''}
                        {san}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className={styles.hint}>
                    {up
                      ? ''
                      : phone
                        ? 'Tap an arrow or play a move. % is how often it’s played.'
                        : 'Click an arrow or play a move. The number is how often it’s played.'}
                  </p>
                )}
                {canPractise && (
                  <button
                    ref={practiceButton}
                    type="button"
                    className={styles.practise}
                    title="Practise this opening"
                    onClick={practise}
                  >
                    Practice
                  </button>
                )}
                {!phone && (
                  <button
                    type="button"
                    className={`${styles.icon} ${showArrows ? styles.on : ''}`}
                    aria-label="Show arrows"
                    title="Show arrows"
                    aria-pressed={showArrows}
                    onClick={() => setShowArrows(!showArrows)}
                  >
                    <MoveUpRight size={19} />
                  </button>
                )}
                <button
                  type="button"
                  className={styles.icon}
                  aria-label="Turn the board round"
                  title="Turn the board round"
                  onClick={() =>
                    go(asked, { side: side === 'white' ? 'black' : 'white', ahead: line })
                  }
                >
                  <ArrowUpDown size={19} />
                </button>
                {(up || line.length > 0) && (
                  <button
                    type="button"
                    className={styles.icon}
                    aria-label="Back to the start"
                    title="Back to the start"
                    onClick={() => go([], { side: 'white', push: true })}
                  >
                    <RotateCcw size={18} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className={styles.side}>
          <div ref={setPracticeSlot} hidden={!practising} />
          {!practising && up && (
            <div ref={panelRef}>
              <OpeningPanel
                position={position}
                expectedName={key ? nameAt(key) : undefined}
                label={homeBoard.picks.find((p) => p.fen === opening?.fen)?.label}
                failed={failed}
                onRetry={retry}
                ply={ply}
                line={line}
                view={view}
                lastNamed={
                  lastNamed && {
                    ply: lastNamed.ply,
                    position: lastNamed.position,
                    view: movesView(lastNamed.position, band),
                  }
                }
                band={band}
                onBandChange={(next) => saveMyLevel(next, 'landing')}
                phone={phone}
                tab={tab}
                onTab={changeTab}
                onPlay={play}
                onBackTo={(to, san) => go([...line.slice(0, to), ...(san ? [san] : [])])}
                onPlan={setPlan}
                saved={!!opening && isSaved(opening.fen)}
                onSave={save}
                onShare={sharePosition}
                onFullPage={() => trackEvent('board_full_page')}
              />
              <OtherOpenings
                fen={opening?.fen}
                kind={kind}
                onKind={setKind}
                onPick={(p) => pick(p, 'other')}
              />
            </div>
          )}
          <div hidden={up} onFocus={keepHomeFocus}>
            <div className={styles.intro}>
              <h1>Pick an opening to learn</h1>
              <p>Play a move on the board, search by name, or start with one of these.</p>
              <div className={styles.ways}>
                <button type="button" onClick={surprise}>
                  <Shuffle size={16} aria-hidden="true" />
                  Surprise me
                </button>
                <button type="button" onClick={() => setPasting(true)}>
                  <ClipboardPaste size={16} aria-hidden="true" />
                  Paste a game
                </button>
                <Link to="/analyse">
                  <BarChart3 size={16} aria-hidden="true" />
                  Analyse your games
                </Link>
              </div>
            </div>
            {repertoire.length > 0 && (
              <section className={styles.repertoire} aria-labelledby="your-repertoire">
                <div className={styles.rowHead}>
                  <h2 id="your-repertoire">Your repertoire</h2>
                  {repertoire.length > savedShown && (
                    <Link to="/repertoire">See all {repertoire.length}</Link>
                  )}
                </div>
                <div className={styles.saved}>
                  {repertoire.slice(0, savedShown).map((entry) => {
                    const from = sideFor(entry.name);
                    return (
                      <Tile
                        key={entry.fen}
                        opening={entry}
                        side={from}
                        onOpen={() => openOpening(entry, 'repertoire', from)}
                      />
                    );
                  })}
                </div>
              </section>
            )}
            <HomePicks onPick={(p) => pick(p, 'pick')} onSeeAll={seeAll} />
          </div>
        </div>
      </div>

      <section ref={allRef} className={styles.all} hidden={up} onFocus={keepHomeFocus}>
        <PopularOpeningsGrid
          className="main-grid"
          title="All openings"
          subtitle="Every opening on the site. Narrow them down by level, style or family."
          onOpen={(card) => openOpening(card, 'card')}
        />
      </section>

      {shareMessage ? (
        <Toast message={shareMessage} showStar={false} />
      ) : (
        toast && <Toast message={toast.message} onUndo={toast.onUndo} />
      )}
      {pasting && (
        <Suspense fallback={null}>
          <PGNInputModal
            isOpen={pasting}
            onClose={() => setPasting(false)}
            onOpeningFound={(found) =>
              openOpening(index.find((o) => o.fen === found) ?? { fen: found }, 'pasted-game')
            }
            openingsData={index}
          />
        </Suspense>
      )}
    </div>
  );
};

export default BoardHomePage;
