import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw, UserPlus } from 'lucide-react';
import type { PositionTree, TreeMove } from '../../../../shared/src/utils/personal-analysis';
import { ExplorerBoard } from '../home/ExplorerBoard';
import { MoveStrip } from '../home/MoveStrip';
import { useIsMobile } from '../../hooks/useMediaQuery';
import type { LineState } from '../../hooks/useBoardLine';
import { track } from './analyseAction';
import { BoardMoves } from './BoardMoves';
import { ResultBar } from './ResultBar';
import type { FamiliesDict } from './useFamilyRollups';
import type { DashboardData, Platform } from './personalStatsLib';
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
type Tab = 'moves' | 'openings';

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
  onAnother,
  note,
}) => {
  const phone = useIsMobile();
  const [side, setSide] = useState<Side>('white');
  /** The line on the board and any moves ahead of it, for Forward. */
  const [line, setLine] = useState<Ply[]>([]);
  const [ply, setPly] = useState(0);
  const [tab, setTab] = useState<Tab>('moves');
  const [showAll, setShowAll] = useState(false);

  const tree: PositionTree = side === 'white' ? dashboard.whiteTree : dashboard.blackTree;
  const shown = useMemo(() => line.slice(0, ply), [line, ply]);
  const node = nodeAt(tree, shown);
  const named = nameAt(tree, shown);
  const mine = isMine(shown, side);

  // A position only one game reached is not in the tree: its record is the move's.
  const parent = shown.length ? nodeAt(tree, shown.slice(0, -1)) : null;
  const arrived = parent?.moves.find((m) => m.san === shown[shown.length - 1].san) ?? null;
  const record = node ?? arrived;
  const start = tree[START_FEN4];

  const empty = !start
    ? `None of these games were played as ${sideName(side)}.`
    : !node
      ? 'Only one of your games reached this position, so there is nothing to compare yet.'
      : node.moves.length === 0
        ? ply >= TREE_PLIES
          ? `The board follows each game for its first ${TREE_PLIES / 2} moves.`
          : 'Your games ended here.'
        : null;

  const step = (to: number) => {
    setPly(Math.max(0, Math.min(line.length, to)));
    setShowAll(false);
  };

  const play = (move: TreeMove) => {
    const next: Ply = { san: move.san, from: move.from, to: move.to, fen: move.next };
    if (line[ply]?.san === move.san) setPly(ply + 1);
    else {
      setLine([...shown, next]);
      setPly(ply + 1);
    }
    setShowAll(false);
    track('move');
  };

  const chooseSide = (s: Side) => {
    if (s === side) return;
    setSide(s);
    setLine([]);
    setPly(0);
    setShowAll(false);
    track('side');
  };

  const title = named?.name ?? 'Starting position';
  const [family, variation] = titleParts(title);
  const platformLabel = platform === 'lichess' ? 'Lichess' : 'Chess.com';
  const eco = named?.eco ? `${named.eco} · ` : '';
  const what = !record
    ? games(0)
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

  const header = (
    <header className={styles.who}>
      <h1>{username}</h1>
      <p className={styles.meta}>
        {platformLabel} · {games(dashboard.totalGames)} analysed
        {note}
      </p>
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
        <div className={styles.title}>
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
        <div className={styles.panel}>{moves}</div>
      </section>
    );
  }

  return (
    <section>
      {header}
      <div className={styles.desk}>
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
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => {
                    if (tab === key) return;
                    setTab(key);
                    track('tab');
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.tabPanel} role="tabpanel">
            {tab === 'moves' ? moves : null}
          </div>
        </div>
      </div>
    </section>
  );
};
