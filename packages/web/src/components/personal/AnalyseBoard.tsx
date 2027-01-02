import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw, UserPlus } from 'lucide-react';
import type { PositionTree, TreeMove } from '../../../../shared/src/utils/personal-analysis';
import { ExplorerBoard } from '../home/ExplorerBoard';
import { MoveStrip } from '../home/MoveStrip';
import { useIsMobile } from '../../hooks/useMediaQuery';
import type { LineState } from '../../hooks/useBoardLine';
import { track } from './analyseAction';
import { BoardMoves } from './BoardMoves';
import { replayMoves, warmReplay } from './replayMoves';
import { YourOpenings, type PickedOpening } from './YourOpenings';
import { WeakSpots } from './WeakSpots';
import { weakSpots, type WeakSpot } from './weakSpots';
import type { SortMode } from './familyAggregation';
import { ResultBar } from './ResultBar';
import type { FamiliesDict } from './useFamilyRollups';
import type { DashboardData, GroupBy, Platform } from './personalStatsLib';
import {
  START_FEN4,
  TREE_PLIES,
  arrowsFor,
  isMine,
  legalFor,
  moveFor,
  nameAt,
  nodeAt,
  type Ply,
} from './positionTree';
import styles from './AnalyseBoard.module.css';

type Side = 'white' | 'black';
type Tab = 'moves' | 'openings' | 'weak';

export interface AnalyseBoardProps {
  dashboard: DashboardData;
  username: string;
  platform: Platform;
  familiesDict: FamiliesDict;
  onAnother: () => void;
  /** Under the player's name: whose games a sample report holds, and from when. */
  note?: React.ReactNode;
}

const sideName = (side: Side) => (side === 'white' ? 'White' : 'Black');
const games = (n: number) => `${n} ${n === 1 ? 'game' : 'games'}`;

/** "Vienna Game: Vienna Gambit" → the family and the variation, as the opening page splits it. */
function titleParts(name: string): [string, string] {
  const at = name.indexOf(':') < 0 ? name.indexOf(',') : name.indexOf(':');
  return at < 0 || /^\d/.test(name.slice(at + 1).trim())
    ? ['', name]
    : [name.slice(0, at + 1), name.slice(at + 1)];
}

/**
 * The player's games on the home page's board: from each position, the moves
 * they played or met, how often, and how each went; and their openings list.
 * A phone has it all in one scroll; a computer has the opening page's layout.
 */
export const AnalyseBoard: React.FC<AnalyseBoardProps> = ({
  dashboard,
  username,
  platform,
  familiesDict,
  onAnother,
  note,
}) => {
  const phone = useIsMobile();
  const [side, setSide] = useState<Side>('white');
  /** The line on the board and any moves ahead of it, for Forward. */
  const [line, setLine] = useState<Ply[]>([]);
  const [ply, setPly] = useState(0);
  /** The list row whose moves are on the board, and at which ply it ends. */
  const [picked, setPicked] = useState<{ at: number; opening: PickedOpening } | null>(null);
  const [tab, setTab] = useState<Tab>('moves');
  const [showAll, setShowAll] = useState(false);
  // Families first, every visit; nothing here is remembered.
  const [group, setGroup] = useState<GroupBy>('family');
  const [sort, setSort] = useState<SortMode>('frequency');
  const [open, setOpen] = useState<Set<string>>(new Set());
  /** Phone: where the list was when a row put its line on the board. */
  const [back, setBack] = useState<number | null>(null);
  /** A weak spot put this line up: offer the way back to the list. */
  const [fromWeak, setFromWeak] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  /** Phone: the list's top before its view changed, to put it back there. */
  const anchor = useRef<number | null>(null);
  /** Counts the board's changes, so a row still loading can't land after a newer one. */
  const change = useRef(0);

  // chess.js replays a picked row; fetch it now so the first click doesn't wait.
  useEffect(() => warmReplay(), []);

  const tree: PositionTree = side === 'white' ? dashboard.whiteTree : dashboard.blackTree;
  const spots = useMemo(() => weakSpots(tree), [tree]);
  const shown = useMemo(() => line.slice(0, ply), [line, ply]);
  const node = nodeAt(tree, shown);
  const mine = isMine(shown, side);
  // A picked row's position can be too rare for the tree (one game, or past its
  // depth): there the row's own opening and record stand in.
  const own = !node && picked && ply === picked.at ? picked.opening : null;
  const named = own ? { name: own.name, eco: own.eco, fen: own.fen } : nameAt(tree, shown);

  // A position only one game reached is not in the tree: its record is the move's.
  const parent = shown.length ? nodeAt(tree, shown.slice(0, -1)) : null;
  const arrived = parent?.moves.find((m) => m.san === shown[shown.length - 1].san) ?? null;
  const record = node ?? own ?? arrived;
  const start = tree[START_FEN4];

  const empty = !start
    ? `None of these games were played as ${sideName(side)}.`
    : !node
      ? ply > TREE_PLIES
        ? `The board follows each game for its first ${TREE_PLIES / 2} moves.`
        : own || arrived
          ? 'Only one of your games reached this position, so there is nothing to compare yet.'
          : 'Fewer than two of your games reached this position, so there is nothing to compare yet.'
      : node.moves.length === 0
        ? ply >= TREE_PLIES
          ? `The board follows each game for its first ${TREE_PLIES / 2} moves.`
          : 'Your games ended here.'
        : null;

  const step = (to: number) => {
    change.current += 1;
    setPly(Math.max(0, Math.min(line.length, to)));
    setShowAll(false);
  };

  const play = (move: TreeMove) => {
    change.current += 1;
    const next: Ply = { san: move.san, from: move.from, to: move.to, fen: move.next };
    if (line[ply]?.san === move.san) setPly(ply + 1);
    else {
      setLine([...shown, next]);
      setPly(ply + 1);
      setPicked(null);
    }
    setShowAll(false);
    setFromWeak(false);
    track('move');
  };

  /** A change to the list: a phone keeps it where it is on screen, a computer
   *  starts it at its top, under the pinned head. */
  const beforeListChange = () => {
    if (phone) {
      anchor.current = listRef.current?.getBoundingClientRect().top ?? null;
      return;
    }
    const desk = deskRef.current;
    if (!desk) return;
    const top = desk.getBoundingClientRect().top + window.scrollY - 76;
    if (window.scrollY > top) window.scrollTo({ top });
  };

  useLayoutEffect(() => {
    if (anchor.current == null || !listRef.current) return;
    window.scrollBy(0, listRef.current.getBoundingClientRect().top - anchor.current);
    anchor.current = null;
  }, [group, sort, side]);

  // The way back goes once the list is in sight again.
  useEffect(() => {
    if (back == null) return;
    const onScroll = () => {
      const list = listRef.current?.getBoundingClientRect();
      if (list && list.top < window.innerHeight - 80) setBack(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [back]);

  const pick = async (moves: string, opening?: PickedOpening) => {
    const mine = (change.current += 1);
    let plies: Ply[];
    try {
      plies = await replayMoves(moves);
    } catch {
      return; // chess.js didn't load: the board stays where it was.
    }
    if (mine !== change.current) return;
    setLine(plies);
    setPly(plies.length);
    setPicked(opening ? { at: plies.length, opening } : null);
    setShowAll(false);
    setFromWeak(false);
    track('line');
    if (phone && titleRef.current) {
      const top = titleRef.current.getBoundingClientRect().top + window.scrollY - 72;
      setBack(window.scrollY);
      window.scrollTo({ top });
    }
  };

  const chooseSide = (s: Side) => {
    if (s === side) return;
    change.current += 1;
    beforeListChange();
    setOpen(new Set());
    setSide(s);
    setLine([]);
    setPly(0);
    setPicked(null);
    setShowAll(false);
    setFromWeak(false);
    track('side');
  };

  /** A weak spot on the board, and Next moves to show what happened from there. */
  const pickSpot = (spot: WeakSpot) => {
    change.current += 1;
    setLine(spot.line);
    setPly(spot.line.length);
    setPicked(null);
    setShowAll(false);
    setTab('moves');
    setFromWeak(true);
    track('weak_spot');
    if (phone && titleRef.current) {
      window.scrollTo({ top: titleRef.current.getBoundingClientRect().top + window.scrollY - 72 });
    }
  };

  const showTab = (key: Tab) => {
    if (tab === key) return;
    beforeListChange();
    setTab(key);
    setFromWeak(false);
    track('tab');
  };

  const count = (
    <span className={styles.count} aria-hidden="true">
      {spots.length}
    </span>
  );

  const weak = (
    <WeakSpots
      spots={spots}
      usual={start ? (start.win + start.draw / 2) / start.games : 0}
      side={side}
      familiesDict={familiesDict}
      onPick={pickSpot}
    />
  );

  const backToWeak = fromWeak && tab === 'moves' && (
    <button
      type="button"
      className={styles.backLink}
      onClick={() => {
        setTab('weak');
        setFromWeak(false);
        track('weak_back');
      }}
    >
      <ChevronLeft aria-hidden="true" />
      Back to weak spots
    </button>
  );

  const title = named?.name ?? 'Starting position';
  const [family, variation] = titleParts(title);
  const platformLabel = platform === 'lichess' ? 'Lichess' : 'Chess.com';
  const eco = named?.eco ? `${named.eco} · ` : '';
  // No record means no game this side has a count for here: say nothing rather than 0.
  const what = !record
    ? ''
    : ply === 0
      ? phone
        ? `All ${games(record.games)}`
        : `All ${games(record.games)} as ${sideName(side)}`
      : phone
        ? games(record.games)
        : `${games(record.games)} reached this position`;

  const studyLabel = phone ? 'Study' : 'Study this opening';
  const study = named ? (
    <Link
      className={styles.study}
      to={`/opening/${encodeURIComponent(named.fen)}?ref=personal&platform=${platform}&username=${encodeURIComponent(username)}`}
      state={{ chosen: true, side } satisfies LineState}
      onClick={() => track('study')}
    >
      {studyLabel}
      <ArrowRight aria-hidden="true" />
    </Link>
  ) : (
    // Keeps its place, so nothing moves when a name arrives.
    <span className={`${styles.study} ${styles.off}`} aria-hidden="true">
      {studyLabel}
      <ArrowRight />
    </span>
  );

  const sides = (
    <div className={styles.sides} role="group" aria-label="Side">
      {(['white', 'black'] as const).map((s) => {
        const top = (s === 'white' ? dashboard.whiteTree : dashboard.blackTree)[START_FEN4];
        return (
          <button
            key={s}
            type="button"
            className={styles.side}
            aria-pressed={side === s}
            onClick={() => chooseSide(s)}
          >
            <span className={styles.sideLabel}>
              As {sideName(s)}
              <small>{games(top?.games ?? 0)}</small>
            </span>
            <ResultBar
              win={top?.win ?? 0}
              draw={top?.draw ?? 0}
              loss={top?.loss ?? 0}
              words
              draws={!phone}
              size="lg"
            />
          </button>
        );
      })}
    </div>
  );

  const nameBox = (
    <div className={styles.nameBox}>
      <h2 title={title}>
        {family}
        {family ? <span className={styles.variation}>{variation}</span> : variation}
      </h2>
    </div>
  );

  const board = (
    <div className={styles.board}>
      <ExplorerBoard
        fen={`${shown.length ? shown[shown.length - 1].fen : START_FEN4} 0 1`}
        side={side}
        lastMove={shown.length ? shown[shown.length - 1] : null}
        arrows={arrowsFor(node)}
        legal={legalFor(node)}
        onMove={(from, to) => {
          const move = moveFor(node, from, to);
          if (move) play(move);
        }}
      />
    </div>
  );

  const strip = (
    <MoveStrip
      line={line.map((p) => p.san)}
      ply={ply}
      onStep={step}
      empty={`Play a move · % is how often ${side === 'white' ? 'you played it' : 'you met it'}`}
    />
  );

  const controls = (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.icon}
        aria-label="Back one move"
        disabled={ply === 0}
        onClick={() => step(ply - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.icon}
        aria-label="Forward one move"
        disabled={ply >= line.length}
        onClick={() => step(ply + 1)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`${styles.icon} ${phone ? '' : styles.reset}`}
        aria-label={phone ? 'Start again' : undefined}
        disabled={ply === 0}
        onClick={() => step(0)}
      >
        <RotateCcw aria-hidden="true" />
        {!phone && 'Start again'}
      </button>
    </div>
  );

  const moves = (
    <BoardMoves
      node={node}
      mine={mine}
      title={title}
      empty={empty}
      showAll={showAll}
      onShowAll={() => {
        setShowAll(true);
        track('show_all');
      }}
      onPlay={play}
    />
  );

  const openingsProps = {
    dashboard,
    side,
    familiesDict,
    group,
    sort,
    open,
    currentSans: shown.map((p) => p.san),
    currentFamily: named?.family,
    onGroup: (g: GroupBy) => {
      if (g === group) return;
      beforeListChange();
      setGroup(g);
      track('group');
    },
    onSort: (s: SortMode) => {
      beforeListChange();
      setSort(s);
      track('sort');
    },
    onToggle: (id: string) => {
      setOpen((was) => {
        const next = new Set(was);
        if (!next.delete(id)) next.add(id);
        return next;
      });
      track('family');
    },
    onPick: (moves: string, opening?: PickedOpening) => void pick(moves, opening),
  };

  const header = (
    <header className={styles.who}>
      <h1>{username}</h1>
      <p className={styles.meta}>
        {platformLabel} · {games(dashboard.totalGames)} analysed
        {dashboard.unclassifiedGames > 0 && ` · ${dashboard.unclassifiedGames} unrecognised`}
        {/* A computer has room for the note on the same line. */}
        {note && !phone && <> · {note}</>}
      </p>
      {note && phone && <p className={styles.note}>{note}</p>}
      <button
        type="button"
        className={styles.another}
        onClick={() => {
          track('another');
          onAnother();
        }}
      >
        <UserPlus aria-hidden="true" />
        {phone ? 'Another player' : 'Analyse another player'}
      </button>
    </header>
  );

  if (phone) {
    return (
      <section className={styles.phone}>
        {header}
        {sides}
        <div className={styles.title} ref={titleRef}>
          {nameBox}
          <div className={styles.record}>
            <span className={styles.recordText}>
              {eco}
              {what}
            </span>
            {record ? (
              <ResultBar win={record.win} draw={record.draw} loss={record.loss} />
            ) : (
              <span />
            )}
            {study}
          </div>
        </div>
        {board}
        {strip}
        {controls}
        <div className={styles.panel}>
          <div className={styles.switch} role="group" aria-label="Next moves or weak spots">
            <button type="button" aria-pressed={tab !== 'weak'} onClick={() => showTab('moves')}>
              Next moves
            </button>
            <button
              type="button"
              aria-pressed={tab === 'weak'}
              aria-label={`Weak spots, ${spots.length}`}
              onClick={() => showTab('weak')}
            >
              Weak spots {count}
            </button>
          </div>
          {backToWeak}
          {tab === 'weak' ? weak : moves}
        </div>
        <div ref={listRef}>
          <YourOpenings {...openingsProps} onSide={chooseSide} />
        </div>
        {back != null && (
          <button
            type="button"
            className={styles.backPill}
            onClick={() => {
              window.scrollTo({ top: back });
              setBack(null);
            }}
          >
            Back to your openings
          </button>
        )}
      </section>
    );
  }

  return (
    <section>
      {header}
      <div className={styles.desk} ref={deskRef}>
        <div className={styles.left}>
          {sides}
          {board}
          {strip}
          {controls}
        </div>
        <div className={styles.right}>
          <div className={styles.rightHead}>
            <div className={styles.deskTitle}>
              {nameBox}
              {study}
            </div>
            <div className={styles.deskRecord}>
              <span className={styles.recordText}>
                {eco}
                {what}
              </span>
              {record && (
                <ResultBar win={record.win} draw={record.draw} loss={record.loss} words size="lg" />
              )}
            </div>
            <div className={styles.tabs} role="tablist">
              {(
                [
                  ['moves', 'Next moves'],
                  ['openings', 'Your openings'],
                  ['weak', 'Weak spots'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  aria-label={key === 'weak' ? `Weak spots, ${spots.length}` : undefined}
                  onClick={() => showTab(key)}
                >
                  {label}
                  {key === 'weak' && count}
                </button>
              ))}
            </div>
            {tab === 'openings' && (
              <div className={styles.listHead}>
                <YourOpenings {...openingsProps} part="head" />
              </div>
            )}
          </div>
          <div className={styles.tabPanel} role="tabpanel">
            {backToWeak}
            {tab === 'moves' ? (
              moves
            ) : tab === 'weak' ? (
              weak
            ) : (
              <YourOpenings {...openingsProps} part="body" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
