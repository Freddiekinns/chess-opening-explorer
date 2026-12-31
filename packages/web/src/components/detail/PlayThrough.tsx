import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Chess, type Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { X } from 'lucide-react';
import { BANDS, type BandId, type ExplorerResult } from '../../lib/lichessExplorer';
import { trackEvent } from '../../lib/analytics';
import { peekTest, prefetchTest, testLevel } from '../../lib/playThroughTest';
import { useAudio } from '../../hooks/useAudio';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { FinishBranch } from '../../lib/finishBranch';
import { useWaysOn, type WayOn } from '../../lib/waysOn';
import styles from './PlayThrough.module.css';
import { defaultSide } from './blackFamilies';

/**
 * Gate B prototype (experiment, unlinked): watch the line with pauses where
 * your opponents split at your level, play it from memory, then solve Lichess
 * puzzles (CC0) from games in the same variation. Reached only through
 * `?lab=playthrough` on an opening page, where it takes the page's board: the
 * steps sit under the board on a phone, and in one card in `panelSlot` (the
 * page's right column) on desktop, with the line written out and each stop
 * under its move. It never moves the page (owner, 2026-12-12).
 */

export type Side = 'white' | 'black';
type LineBands = { fen: string; bands: Record<string, ExplorerResult | null> | null };
type Puzzle = { id: string; fen: string; moves: string[]; rating: number };
type TestSet = {
  puzzles: Record<Side, Puzzle[]>;
  surprises: { side: Side; items: Branch[] } | null;
};
const NO_TEST: TestSet = { puzzles: { white: [], black: [] }, surprises: null };
type Stage = 'watch' | 'memory' | 'branches' | 'puzzles' | 'done';
// A common opponent move off the line at 1400, and the learner's reply (most played at 1400 and
// within 50 cp of Stockfish's best). Found: the reply, `common` (other replies in 10%+ of games
// that the engine accepts) or `top` (within 15 cp of the engine's best). `ok`: within 50 cp.
type Branch = {
  ply: number;
  dev: string;
  devShare: number;
  reply: string;
  replyShare: number;
  common: string[];
  top: string[];
  ok: string[];
};

// One file per level (night 12): puzzles rated for the level, branches with that level's shares.
const FILE_LEVELS = ['u1400', '1400', '1800', '2200'];
const PICKABLE = BANDS.filter((b) => FILE_LEVELS.includes(b.id));
const STEP_MS = 900;
// The test's puzzles; the server sends more, from other levels, to drill on after.
const TEST_PUZZLES = 3;
// Rated this high, a puzzle borrowed from a harder level is no test of this one: a
// little over the highest rating in the level's own file.
const TOO_HARD: Record<string, number> = { u1400: 1800, '1400': 2200, '1800': 2600 };
// The page board's mark for a move just played, and for the piece picked up.
const LAST_MOVE = 'rgba(155, 178, 40, 0.42)';
const PICKED_UP = 'rgba(155, 178, 40, 0.6)';
// Strong enough to tell from the mark for a move just played.
const RIGHT = 'color-mix(in srgb, var(--color-annotation) 90%, transparent)';
// --color-annotation (simplified.css): react-chessboard draws arrows in SVG and
// needs a colour value, not a var().
const ANSWER_COLOUR = '#9bb26a';
const MIN_GAMES = 500;
const TOP_SPLIT = 0.6;
const SECOND_SPLIT = 0.2;

interface Props {
  name: string;
  /** The opening's family id, for the side when the name doesn't say. */
  family?: string;
  fen: string;
  moves: string[];
  band: BandId | null;
  onBandChange?: (band: BandId) => void;
  onClose: () => void;
  /** The most played named line from here, offered when the session ends. */
  next?: { name: string; move: string; onGo: (side: Side) => void } | null;
  /** The end of the line stops and offers the ways on, instead of `next` (`?lab=lineend`). */
  onward?: {
    /** Lines practised on the way here, so their branches aren't offered again. */
    practised: string[][];
    /** The page of the position the line ends at, which can be past `fen`. */
    end: string | null;
    /** The named reply to offer when nothing better is found. */
    next: { san: string; name: string; fen: string } | null;
    onGo: (way: {
      fen: string;
      /** From the first move, in the order just played. */
      line: string[];
      side: Side;
      /** The ply the new line goes on from: Watch starts there. */
      from: number;
      kind: 'on' | 'branch';
      rank: number;
    }) => void;
  } | null;
  /** Watch starts here, playing: the learner has just practised the moves before it. */
  from?: number;
  /** The side carried over from the previous line's session, if any. */
  initialSide?: Side;
  /** Told when the learner switches sides, so reopening keeps the choice. */
  onSideChange?: (side: Side) => void;
  /** Where the steps go instead of under the board: the page's right column on desktop. */
  panelSlot?: HTMLElement | null;
  /** Back to the page's plans for the line, from the finish. */
  onPlans?: () => void;
}

interface MoveRow {
  san: string;
  share: number;
  wins: number;
}

function rows(result: ExplorerResult | null | undefined, mover: Side, line?: string): MoveRow[] {
  if (!result || result.totalGames < MIN_GAMES) return [];
  const all = result.moves.map((m) => ({
    san: m.san,
    share: m.games / result.totalGames,
    wins: mover === 'white' ? m.whitePct : m.blackPct,
  }));
  const top = all.slice(0, 3);
  const mine = line ? all.find((r) => r.san === line) : undefined;
  return mine && !top.includes(mine) ? [...top, mine] : top;
}

function isSplit(r: MoveRow[]): boolean {
  return r.length > 1 && r[0].share < TOP_SPLIT && r[1].share > SECOND_SPLIT;
}

function lastSquares(before: string, san: string): string {
  const m = new Chess(before).move(san);
  return m.from + m.to;
}

/** The variation Lichess tags its puzzles with: the name's first part after the family. */
function variationOf(name: string): string {
  const [family, rest] = name.split(': ');
  return rest ? rest.split(',')[0] : family;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const sideName = (s: Side) => (s === 'white' ? 'White' : 'Black');

function Bars({ data, line, mover }: { data: MoveRow[]; line?: string; mover: Side }) {
  return (
    <ul className={styles.bars}>
      {data.map((r) => (
        <li key={r.san} className={r.san === line ? styles.barLine : undefined}>
          <span className={styles.san}>{r.san}</span>
          <span className={styles.track}>
            <span className={styles.fill} style={{ width: pct(r.share) }} />
          </span>
          <span className={styles.num}>{pct(r.share)}</span>
          <span className={styles.wins}>
            {sideName(mover)} wins {Math.round(r.wins)}%
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PlayThrough({
  name,
  family,
  fen,
  moves: movesProp,
  band,
  onBandChange,
  onClose,
  next,
  onward,
  from = 0,
  initialSide,
  onSideChange,
  panelSlot = null,
  onPlans,
}: Props) {
  // The page passes a new array on every render: keyed on the moves themselves,
  // so a re-render neither refetches the line nor restarts Watch (night 14 review).
  const movesKey = movesProp.join(' ');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const moves = useMemo(() => movesProp, [movesKey]);
  // Masters has no level files of its own: it gets Expert's (night 12 critic).
  const level = band === 'masters' ? '2200' : (band ?? '1400');
  // 'all' has no file of its own: its puzzles are Intermediate's, and it gets no branches,
  // whose shares belong to one level.
  const fileLevel = testLevel(band);
  const levelInfo = BANDS.find((b) => b.id === level);
  const levelText = levelInfo
    ? `${levelInfo.label}${levelInfo.range && level !== 'all' ? ` (${levelInfo.range})` : ''}`
    : level;

  const [side, setSide] = useState<Side>(() => initialSide ?? defaultSide(name, family));
  const fens = useMemo(() => {
    const g = new Chess();
    const out = [g.fen()];
    for (const san of moves) {
      g.move(san);
      out.push(g.fen());
    }
    return out;
  }, [moves]);

  const [bands, setBands] = useState<LineBands[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/openings/line-bands?fens=${encodeURIComponent(fens.join('|'))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => alive && setBands(body?.data ?? []))
      .catch(() => alive && setBands([]));
    return () => {
      alive = false;
    };
  }, [fens]);

  const moverAt = (i: number): Side => (fens[i].split(' ')[1] === 'w' ? 'white' : 'black');
  const rowsAt = (i: number) => rows(bands?.[i]?.bands?.[level], moverAt(i), moves[i]);

  // Pauses: before an opponent's move where the opponents split, and the end.
  const pauses = useMemo(() => {
    const set = new Set<number>();
    if (!bands) return set;
    moves.forEach((_, i) => {
      if (moverAt(i) !== side && isSplit(rowsAt(i))) set.add(i);
    });
    return set;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bands, side, level, moves]);

  const [stage, setStage] = useState<Stage>('watch');
  // ── The end of the line (experiment, `?lab=lineend`) ──
  const lineEnd = !!onward;
  const foundWays = useWaysOn(lineEnd, onward?.end ?? null, side, level);
  // Looked up once the learner is past Watch, so it is there when the line ends.
  const practised = onward?.practised;
  const pastWatch = stage !== 'watch';
  const [offBook, setOffBook] = useState<FinishBranch | null>(null);
  // On demand: this chunk loads with the page, and the page is at its size limit.
  const [WaysOn, setWaysOn] = useState<(typeof import('./WaysOn'))['default'] | null>(null);
  useEffect(() => {
    if (!lineEnd) return;
    let alive = true;
    import('./WaysOn').then((m) => alive && setWaysOn(() => m.default)).catch(() => {}); // the line still ends, without the choices
    return () => {
      alive = false;
    };
  }, [lineEnd]);
  useEffect(() => {
    setOffBook(null);
    if (!lineEnd || !pastWatch || !bands) return;
    let alive = true;
    import('../../lib/finishBranch')
      .then((m) => m.findFinishBranch({ moves, bands, side, level, practised }))
      .then((found) => alive && setOffBook(found))
      .catch(() => {}); // one way on fewer, rather than an error
    return () => {
      alive = false;
    };
  }, [lineEnd, pastWatch, bands, moves, side, level, practised]);
  // Its own events: practice_complete means "played the line once", and a
  // play-through finishes only after the test (Gate C plan).
  // Each step reached, so the last one a learner sends is where they stopped: a
  // closed tab sends no abandon (research/06). Watch at open is playthrough_start;
  // after the finish, drilling on is playthrough_more, not more steps. Keyed on
  // the previous stage, so StrictMode's second effect run sends nothing.
  const completed = useRef(false);
  const prevStage = useRef<Stage>(stage);
  useEffect(() => {
    if (prevStage.current === stage) return;
    prevStage.current = stage;
    if (!completed.current) trackEvent('playthrough_step', { stage });
  }, [stage]);
  // Once per session: drilling more puzzles reaches 'done' again, and a close
  // after that is not an abandon (code review, night 1).
  useEffect(() => {
    if (stage !== 'done' || completed.current) return;
    completed.current = true;
    trackEvent('playthrough_complete', { moves: moves.length });
  }, [stage, moves.length]);
  // Abandon is sent when the dialog goes away before the end, however it goes:
  // ×, Escape, or the phone's Back button (which unmounts it without close()).
  const atLineEnd = useRef(false);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return; // a double tap before Back's popstate lands
    closing.current = true;
    onClose();
  };

  // On the page: focus moves to the steps panel (without a scroll jump; Tab then
  // reaches its buttons before the board's 32 pieces),
  // Escape closes, and a phone's tab bar steps aside while practising
  // (BottomTabBar.module.css) so it does not cover the step's button.
  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const stopRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    (panelRef.current ?? dialogRef.current)?.focus({ preventScroll: true });
    document.body.setAttribute('data-practising', '');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Escape in a field elsewhere on the page (the header's search) is that
      // field's, not practice's.
      const t = e.target as HTMLElement | null;
      const field = t?.closest?.('input, textarea, select, [contenteditable="true"]');
      if (field && !dialogRef.current?.contains(field) && !panelRef.current?.contains(field))
        return;
      closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.removeAttribute('data-practising');
      // Leaving at the end of the line is not giving up: that is where it ends.
      if (!completed.current && !atLineEnd.current) {
        trackEvent('playthrough_abandon', { stage: stageRef.current, of: moves.length });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Watch ──
  const [ply, setPly] = useState(from);
  const [playing, setPlaying] = useState(from > 0);
  // Going on, the first stop counts as seen: the learner has just picked that reply.
  const [paused, setPaused] = useState<number | null>(from > 0 ? from : null);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    // The button shows at once; the playback waits for the shares, which say
    // where it stops (owner, 2026-12-13: a wait before the button appeared).
    if (!playing || stage !== 'watch' || !bands) return;
    if (ply >= moves.length) {
      setPlaying(false);
      setPaused(moves.length);
      return;
    }
    if (pauses.has(ply) && paused !== ply) {
      setPlaying(false);
      setPaused(ply);
      return;
    }
    const t = setTimeout(() => {
      setPaused(null);
      setPly((p) => p + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [playing, ply, pauses, paused, moves.length, stage, bands]);

  const resume = () => {
    setPaused(ply); // mark this pause as seen
    setPlaying(true);
  };
  const restartWatch = () => {
    setPly(0);
    setPaused(null);
    setHeld(false);
    setPlaying(true);
  };
  // Critique F1: the learner can hold the line, or jump to where it next stops.
  const nextStop = [...pauses]
    .sort((a, b) => a - b)
    .find((i) => i > ply || (i === ply && paused !== ply));
  const skipAhead = () => {
    setPly(nextStop ?? moves.length);
    setPaused(null);
    setHeld(false);
    setPlaying(true);
  };
  const skipLabel = nextStop === undefined ? 'Skip to the end' : 'Skip to the next stop';

  // ── Memory ──
  // The learner's moves come in parts of two (a lone last move joins the part before). A part
  // with a miss repeats from its start until it is played clean; if any part needed that, the
  // whole line follows once through.
  const mine = moves.map((_, i) => i).filter((i) => moverAt(i) === side);
  const parts = useMemo(() => {
    const out: number[][] = [];
    for (let i = 0; i < mine.length; i += 2) out.push(mine.slice(i, i + 2));
    if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(out.pop()![0]);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine.join(',')]);
  const partOf = (ply: number) => parts.findIndex((p) => p.includes(ply));
  const [memPly, setMemPly] = useState(0);
  const [misses, setMisses] = useState(0);
  const [memNote, setMemNote] = useState<string | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pass, setPass] = useState<'parts' | 'whole'>('parts');
  const [partMissed, setPartMissed] = useState(false);
  const [repeats, setRepeats] = useState(0);
  const [partsRepeated, setPartsRepeated] = useState<number[]>([]);
  const [wholeMisses, setWholeMisses] = useState(0);
  const [rewindTo, setRewindTo] = useState<number | null>(null);
  // A miss in the once-through sends you back to that part; clean, you go once through again.
  const [backToWhole, setBackToWhole] = useState(false);

  useEffect(() => {
    if (stage !== 'memory') return;
    if (rewindTo !== null) {
      const t = setTimeout(() => {
        setMemPly(rewindTo);
        setRewindTo(null);
      }, 1200);
      return () => clearTimeout(t);
    }
    if (memPly >= moves.length) return;
    if (moverAt(memPly) !== side) {
      const t = setTimeout(() => setMemPly((p) => p + 1), 500);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, memPly, side, moves.length, rewindTo]);

  // The line played through from memory, once a session: a learner who stops
  // there has done what they came for, which an abandon in 'memory' can't say.
  const linePlayed = stage === 'memory' && rewindTo === null && memPly >= moves.length;
  const lineSent = useRef(false);
  atLineEnd.current = lineEnd && linePlayed;
  useEffect(() => {
    if (!linePlayed || lineSent.current || mine.length === 0) return;
    lineSent.current = true;
    trackEvent('playthrough_played', { moves: moves.length });
  }, [linePlayed, mine.length, moves.length]);

  const startMemory = () => {
    setLearned(false);
    setStage('memory');
    setMemPly(0);
    setMisses(0);
    setMemNote(null);
    setSelected(null);
    setPass('parts');
    setPartMissed(false);
    setRepeats(0);
    setPartsRepeated([]);
    setWholeMisses(0);
    setRewindTo(null);
    setBackToWhole(false);
  };

  // After a correct move: finish the part (repeat it if it had a miss) or the parts pass.
  const afterCorrect = (ply: number) => {
    if (pass === 'whole') return;
    const k = partOf(ply);
    const part = parts[k];
    if (ply !== part[part.length - 1]) return;
    if (partMissed) {
      setPartMissed(false);
      setRepeats((r) => r + 1);
      setPartsRepeated((ks) => (ks.includes(k) ? ks : [...ks, k]));
      // Critique F2: say the move was right before the board goes back.
      setMemNote(
        k > 0
          ? `Right. Once more from move ${Math.floor(part[0] / 2) + 1}, until it's clean.`
          : "Right. Once more from the start, until it's clean."
      );
      setRewindTo(part[0] - (part[0] > 0 && moverAt(part[0] - 1) !== side ? 1 : 0));
    } else if (backToWhole) {
      setBackToWhole(false);
      setPass('whole');
      setMemNote('Got it. Now the whole line again, from the top.');
      setRewindTo(0);
    } else if (k === parts.length - 1 && repeats > 0 && parts.length > 1) {
      setPass('whole');
      setMemNote('Every part is clean. Now the whole line in one go.');
      setRewindTo(0);
    }
  };

  // The test, if the page fetched it ahead (lib/playThroughTest): then the
  // Puzzles step is there from the first frame.
  const [ahead] = useState(() => peekTest<TestSet>(fen, fileLevel));
  // A phone has no Tab key to press (review, 2026-12-13).
  const coarse = useMediaQuery('(pointer: coarse)');
  const aheadData = ahead && 'data' in ahead ? (ahead.data ?? NO_TEST) : null;

  // ── Off the line ──
  const [branchSet, setBranchSet] = useState<{ side: Side; items: Branch[] } | null>(() =>
    aheadData ? (aheadData.surprises ?? { side, items: [] }) : null
  );
  const branches =
    branchSet && branchSet.side === side && fileLevel === level ? branchSet.items : [];
  const [bIndex, setBIndex] = useState(0);
  const [bShown, setBShown] = useState(false);
  const [bMove, setBMove] = useState<string | null>(null);
  const [bNote, setBNote] = useState<string | null>(null);
  const [bMisses, setBMisses] = useState(0);
  const [bGood, setBGood] = useState(0);
  const branch = branches[bIndex];
  const devFen = useMemo(() => {
    if (!branch) return null;
    const g = new Chess(fens[branch.ply]);
    g.move(branch.dev);
    return g.fen();
  }, [branch, fens]);
  const bDone = bMove !== null;
  useEffect(() => {
    if (stage !== 'branches' || bShown) return;
    const t = setTimeout(() => setBShown(true), 900);
    return () => clearTimeout(t);
  }, [stage, bShown, bIndex]);
  const startBranches = () => {
    setStage('branches');
    setBIndex(0);
    setBShown(false);
    setBMove(null);
    setBNote(null);
    setBMisses(0);
    setBGood(0);
  };
  const nextBranch = () => {
    if (bIndex + 1 >= branches.length) return startPuzzles();
    setBIndex((i) => i + 1);
    setBShown(false);
    setBMove(null);
    setBNote(null);
    setBMisses(0);
  };

  // ── Puzzles ──
  const [puzzleSet, setPuzzleSet] = useState<Record<Side, Puzzle[]> | null>(
    () => aheadData?.puzzles ?? null
  );
  // A new level after "Start again" fetches that level's test (night 12 critic).
  // Not on opening, which keeps what the page fetched ahead.
  const testLevelSeen = useRef(fileLevel);
  useEffect(() => {
    if (testLevelSeen.current === fileLevel) return;
    testLevelSeen.current = fileLevel;
    setPuzzleSet(null);
    setBranchSet(null);
  }, [fileLevel]);
  // The test step for this page, fetched at open: the step list needs to know
  // whether there is one.
  useEffect(() => {
    if (puzzleSet) return;
    let alive = true;
    // Through the page's cache, so its prefetch and this are one request.
    prefetchTest(fen, fileLevel);
    const seen = peekTest<TestSet>(fen, fileLevel);
    const got = !seen
      ? Promise.resolve(null)
      : 'data' in seen
        ? Promise.resolve(seen.data)
        : seen.pending;
    got
      .then((d) => d ?? NO_TEST)
      .then((data) => {
        if (!alive) return;
        setPuzzleSet(data.puzzles);
        setBranchSet(data.surprises ?? { side, items: [] });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzleSet, fen, fileLevel]);
  // Only puzzles the learner's side solves: up to three at the level, easiest first,
  // then more on request, the hard ones among them.
  const [test, allPuzzles] = useMemo(() => {
    const all = puzzleSet?.[side] ?? [];
    const first = all
      .filter((p) => p.rating < (TOO_HARD[fileLevel] ?? Infinity))
      .slice(0, TEST_PUZZLES)
      .sort((a, b) => a.rating - b.rating);
    return [first, [...first, ...all.filter((p) => !first.includes(p))]];
  }, [puzzleSet, side, fileLevel]);
  const [drilled, setDrilled] = useState(0);
  const puzzles = test.length ? allPuzzles.slice(0, test.length + drilled) : test;
  const morePuzzles = Math.min(TEST_PUZZLES, allPuzzles.length - puzzles.length);
  const [pIndex, setPIndex] = useState(0);
  const [pStep, setPStep] = useState(0); // index into puzzle.moves already played
  const [pNote, setPNote] = useState<string | null>(null);
  const [pMisses, setPMisses] = useState(0);
  // Misses on the move being played: two name it. pMisses counts the whole puzzle.
  const [pTries, setPTries] = useState(0);
  const [solved, setSolved] = useState(0);
  const puzzle = puzzles[pIndex];
  const puzzleFen = useMemo(() => {
    if (!puzzle) return null;
    const g = new Chess(puzzle.fen);
    for (const uci of puzzle.moves.slice(0, pStep)) {
      g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    }
    return g.fen();
  }, [puzzle, pStep]);
  const puzzleSide: Side | null = puzzle
    ? new Chess(puzzle.fen).turn() === 'w'
      ? 'black'
      : 'white'
    : null;
  const puzzleDone = puzzle ? pStep >= puzzle.moves.length : false;
  // The opponent's last move in a puzzle, for "Right. Black replied …".
  const puzzleReply = useMemo(() => {
    if (!puzzle || pStep < 2) return null;
    const g = new Chess(puzzle.fen);
    let san = '';
    for (const uci of puzzle.moves.slice(0, pStep)) {
      san = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
    }
    return san;
  }, [puzzle, pStep]);

  useEffect(() => {
    if (stage !== 'puzzles' || !puzzle || puzzleDone) return;
    // Even steps are the opponent's: the mistake, then each reply.
    if (pStep % 2 === 0) {
      const t = setTimeout(() => setPStep((s) => s + 1), pStep === 0 ? 800 : 500);
      return () => clearTimeout(t);
    }
  }, [stage, puzzle, pStep, puzzleDone]);

  useEffect(() => {
    if (stage === 'puzzles' && puzzleDone) setSolved((n) => (pMisses < 2 ? n + 1 : n));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzleDone]);

  const startPuzzles = () => {
    if (puzzles.length === 0) return setStage('done');
    setStage('puzzles');
    setDrilled(0);
    setPIndex(0);
    setPStep(0);
    setPNote(null);
    setPMisses(0);
    setPTries(0);
    setSolved(0);
  };
  const drillMore = () => {
    trackEvent('playthrough_more', { n: morePuzzles });
    setStage('puzzles');
    setPIndex(puzzles.length);
    setDrilled((n) => n + TEST_PUZZLES);
    setPStep(0);
    setPNote(null);
    setPMisses(0);
    setPTries(0);
  };
  // "3. Test yourself" tapped before the test has loaded starts it on arrival.
  const [wantTest, setWantTest] = useState(false);
  // Set when the memory step is passed, so the finish says "you learned the
  // line" only when the learner did; a jump straight to the test did not.
  const [learned, setLearned] = useState(false);
  const startTest = () => {
    if (puzzleSet === null || branchSet === null) return setWantTest(true);
    setWantTest(false);
    if (branches.length + puzzles.length === 0) return;
    if (branches.length > 0) startBranches();
    else startPuzzles();
  };
  useEffect(() => {
    if (wantTest && puzzleSet !== null && branchSet !== null) startTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantTest, puzzleSet, branchSet]);
  const hasTest = puzzleSet === null || branches.length + puzzles.length > 0;
  // Known to have none, once loaded: the Puzzles step is left out.
  const noPuzzles =
    puzzleSet !== null && branchSet !== null && branches.length + puzzles.length === 0;
  const puzzlesReady = puzzleSet !== null && branchSet !== null && !noPuzzles;

  const nextPuzzle = () => {
    if (pIndex + 1 >= puzzles.length) return setStage('done');
    setPIndex((i) => i + 1);
    setPStep(0);
    setPNote(null);
    setPMisses(0);
    setPTries(0);
  };

  // ── Moves on the board (memory and puzzles) ──
  // Each move the learner plays is acknowledged: its square tints for a moment,
  // and a right one clicks like the page's own board (design pass, night 1).
  const { playAudio } = useAudio();
  const [flash, setFlash] = useState<{ square: string; right: boolean } | null>(null);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 400);
    return () => clearTimeout(t);
  }, [flash]);
  const mark = (square: string, right: boolean) => {
    setFlash({ square, right });
    if (right) playAudio('move');
  };
  const tryMove = useCallback(
    (from: string, to: string, promotion = 'q'): boolean => {
      if (stage === 'memory') {
        if (memPly >= moves.length || moverAt(memPly) !== side) return false;
        const g = new Chess(fens[memPly]);
        let played;
        try {
          played = g.move({ from, to, promotion });
        } catch {
          return false;
        }
        if (played.san === moves[memPly]) {
          mark(to, true);
          setMemPly((p) => p + 1);
          setMisses(0);
          setMemNote(null);
          afterCorrect(memPly);
          return true;
        }
        mark(to, false);
        const n = misses + 1;
        setMisses(n);
        setPartMissed(true);
        if (pass === 'whole') {
          // Owner, Gate B (2026-11-29): a slip in the final run should not just pass.
          setWholeMisses((w) => w + 1);
          setPass('parts');
          setBackToWhole(true);
        }
        // A miss that many players at this level make is a real move, just another line.
        const r = bands?.[memPly]?.bands?.[level];
        const g2 =
          r && r.totalGames >= MIN_GAMES ? r.moves.find((m) => m.san === played.san) : null;
        const share = g2 && r ? g2.games / r.totalGames : 0;
        setMemNote(
          n >= 2
            ? `It's ${moveLabel(memPly, moves[memPly])}. Play it to continue.`
            : share >= 0.05
              ? `${played.san} is played in ${pct(share)} of games${level === 'all' ? '' : ' at your level'}, but it's another line. Try again.`
              : `${played.san} isn't this line. Try again.`
        );
        return false;
      }
      if (stage === 'branches' && branch && devFen && bShown && !bDone) {
        const g = new Chess(devFen);
        let played;
        try {
          played = g.move({ from, to, promotion });
        } catch {
          return false;
        }
        const mv = moveLabel(branch.ply + 1, branch.reply);
        const sh = pct(branch.replyShare);
        const found =
          played.san === branch.reply ||
          branch.common.includes(played.san) ||
          branch.top.includes(played.san);
        if (found) {
          mark(to, true);
          setBMove(played.san);
          setBGood((n) => n + 1);
          setBNote(
            played.san === branch.reply
              ? `Yes! ${mv} is the usual answer at your level (${sh} of games), and the engine likes it too.`
              : `Good move, and the engine agrees. Most players at your level go ${mv} here (${sh} of games).`
          );
          return true;
        }
        mark(to, false);
        const n = bMisses + 1;
        setBMisses(n);
        if (n >= 2) {
          setBMove(branch.reply);
          setBNote(`The usual answer here is ${mv} (${sh} of games at your level).`);
        } else
          setBNote(
            branch.ok.includes(played.san)
              ? `${played.san} is fine by the engine, but rare at your level. Look for the usual answer.`
              : `The engine doesn't like ${played.san} here. Have another go.`
          );
        return false;
      }
      if (stage === 'puzzles' && puzzle && puzzleFen && pStep % 2 === 1 && !puzzleDone) {
        const want = puzzle.moves[pStep];
        const g = new Chess(puzzleFen);
        let played;
        try {
          played = g.move({ from, to, promotion });
        } catch {
          return false;
        }
        const uci = played.from + played.to + (played.promotion ?? '');
        // The promotion piece counts: a queen is not the knight a puzzle wants.
        if (uci === want || g.isCheckmate()) {
          mark(to, true);
          setPNote(null);
          setPTries(0);
          setPStep((s) => (g.isCheckmate() ? puzzle.moves.length : s + 1));
          return true;
        }
        mark(to, false);
        setPMisses((m) => m + 1);
        const n = pTries + 1;
        setPTries(n);
        const hint = new Chess(puzzleFen).move({
          from: want.slice(0, 2),
          to: want.slice(2, 4),
          promotion: want[4],
        }).san;
        setPNote(n >= 2 ? `The best move is ${hint}.` : 'Not quite. Have another go.');
        return false;
      }
      return false;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      stage,
      memPly,
      misses,
      side,
      fens,
      moves,
      puzzle,
      puzzleFen,
      pStep,
      puzzleDone,
      pTries,
      pass,
      partMissed,
      repeats,
      parts,
      branch,
      devFen,
      bShown,
      bDone,
      bMisses,
      bands,
      level,
    ]
  );

  const onSquareClick = ({ square }: { square: string }) => {
    if (selected && selected !== square) {
      tryMove(selected, square);
      setSelected(null);
      return;
    }
    setSelected(square as Square);
  };

  function moveLabel(i: number, san: string) {
    const n = Math.floor(i / 2) + 1;
    return i % 2 === 0 ? `${n}.${san}` : `${n}...${san}`;
  }

  // ── Render ──
  const boardFen =
    stage === 'watch'
      ? fens[ply]
      : stage === 'memory'
        ? fens[Math.min(memPly, moves.length)]
        : stage === 'branches' && branch && devFen
          ? !bShown
            ? fens[branch.ply]
            : bMove
              ? new Chess(devFen).move(bMove).after
              : devFen
          : stage === 'puzzles' && puzzleFen
            ? puzzleFen
            : fens[moves.length];
  // The move just played, highlighted so a puzzle's mistake is visible.
  const lastMove: string | null =
    stage === 'watch' && ply > 0
      ? lastSquares(fens[ply - 1], moves[ply - 1])
      : stage === 'memory' && memPly > 0
        ? lastSquares(fens[memPly - 1], moves[memPly - 1])
        : stage === 'branches' && branch && devFen && bShown
          ? bMove
            ? (() => {
                const m = new Chess(devFen).move(bMove);
                return m.from + m.to;
              })()
            : lastSquares(fens[branch.ply], branch.dev)
          : stage === 'puzzles' && puzzle && pStep > 0
            ? puzzle.moves[pStep - 1].slice(0, 4)
            : null;
  const highlight: Record<string, React.CSSProperties> = {};
  if (lastMove) {
    // A right move that ends a part stays green until the board rewinds (F2).
    const background = stage === 'memory' && rewindTo !== null ? RIGHT : LAST_MOVE;
    highlight[lastMove.slice(0, 2)] = { background };
    highlight[lastMove.slice(2, 4)] = { background };
  }
  const orientation = stage === 'puzzles' && puzzleSide ? puzzleSide : side;
  const interactive =
    (stage === 'memory' &&
      rewindTo === null &&
      memPly < moves.length &&
      moverAt(memPly) === side) ||
    (stage === 'branches' && bShown && !bDone) ||
    (stage === 'puzzles' && pStep % 2 === 1 && !puzzleDone);
  if (selected && interactive) highlight[selected] = { background: PICKED_UP };
  if (flash) {
    highlight[flash.square] = {
      background: flash.right
        ? RIGHT
        : 'color-mix(in srgb, var(--color-perf-loss) 60%, transparent)',
    };
  }

  // Once a note names the move, the board draws it too (owner, #249, 2026-12-08),
  // in the plans diagram's annotation colour.
  const answer: string | null =
    stage === 'memory' && misses >= 2 && rewindTo === null && memPly < moves.length
      ? lastSquares(fens[memPly], moves[memPly])
      : stage === 'branches' && branch && devFen && bMisses >= 2 && bMove === branch.reply
        ? lastSquares(devFen, branch.reply)
        : stage === 'puzzles' && puzzle && pNote && pTries >= 2 && !puzzleDone
          ? puzzle.moves[pStep].slice(0, 4)
          : null;
  const arrows = answer
    ? [{ startSquare: answer.slice(0, 2), endSquare: answer.slice(2, 4), color: ANSWER_COLOUR }]
    : [];

  // A move typed instead of played on the board: the only way to move from a
  // keyboard (cold tester, night 1). Hidden until it has focus.
  const [typed, setTyped] = useState('');
  const [typedNote, setTypedNote] = useState<string | null>(null);
  useEffect(() => {
    setTyped('');
    setTypedNote(null);
  }, [stage, pIndex, bIndex]);
  const typedFen =
    stage === 'memory'
      ? fens[memPly]
      : stage === 'branches'
        ? devFen
        : stage === 'puzzles'
          ? puzzleFen
          : null;
  const submitTyped = (e: React.FormEvent) => {
    e.preventDefault();
    const text = typed.trim();
    if (!text || !typedFen) return;
    if (!interactive) return setTypedNote('Wait for your turn, then type your move.');
    // A phone types 'nf3'; SAN wants the piece letter capital. The text as
    // typed goes first, so 'bxc3' stays a pawn capture.
    let m = null;
    for (const t of [text, text[0].toUpperCase() + text.slice(1)]) {
      try {
        m = new Chess(typedFen).move(t);
        break;
      } catch {
        // try the next spelling
      }
    }
    if (!m) {
      // The example is one the learner's side can play here (critique F17).
      const legal = new Chess(typedFen).moves();
      const eg = legal.find((x) => /^N[a-h][1-8]$/.test(x)) ?? legal[0];
      setTyped('');
      setTypedNote(`${text} isn't a legal move here. Try again, for example ${eg}.`);
      return;
    }
    setTypedNote(null);
    setTyped('');
    tryMove(m.from, m.to, m.promotion ?? 'q');
  };
  // Mounted through the whole step, not only on the learner's turn, so focus
  // stays in it while the opponent's move plays.
  const typedForm = typedFen && (
    <form className={styles.typed} onSubmit={submitTyped}>
      <label>
        Type your move
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </label>
      {typedNote && <p className={styles.note}>{typedNote}</p>}
    </form>
  );

  const opp = sideName(side === 'white' ? 'black' : 'white');
  const endRows = bands ? rowsAt(moves.length) : [];

  const doneParts = [
    learned && 'you played it from memory',
    branches.length > 0 &&
      `answered ${bGood} of ${branches.length} ${branches.length === 1 ? 'surprise' : 'surprises'}`,
    puzzles.length > 0 &&
      // Each hinted one said "Solved, with the hint", so a bare count reads as wrong.
      `solved ${solved} of ${puzzles.length} puzzles${solved < puzzles.length ? ' without the hint' : ''}`,
  ].filter(Boolean) as string[];
  const doneSummary = doneParts.join(', ').replace(/^./, (c) => c.toUpperCase());
  // Praise only when most of the test went right (review, 2026-12-13: "Nice
  // work." over "solved 0 of 3 puzzles").
  const wentWell = (bGood + solved) * 2 >= branches.length + puzzles.length;

  // Either side, from any step: the step starts again as the other side
  // (owner, 2026-12-13: only Watch's first screen had it).
  const [switched, setSwitched] = useState(0);
  const switchSide = () => {
    const other = side === 'white' ? 'black' : 'white';
    setSide(other);
    // Only the old side's moves were played from memory.
    setLearned(false);
    onSideChange?.(other);
    setSwitched((n) => n + 1);
  };
  useEffect(() => {
    if (!switched) return;
    if (stage === 'memory') startMemory();
    else if (stage === 'branches' || stage === 'puzzles') {
      if (puzzleSet !== null && branchSet !== null && branches.length + puzzles.length === 0)
        setStage('watch');
      else startTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [switched]);
  // A new level in the middle of the test starts it again at that level.
  useEffect(() => {
    if (stage === 'branches' || stage === 'puzzles') setWantTest(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileLevel]);
  const sideSwitch = (
    <button type="button" className={styles.ghost} onClick={switchSide}>
      Play as {side === 'white' ? 'Black' : 'White'} instead
    </button>
  );

  // Where Watch shows the shares (owner, 2026-12-12: not asked up front), and
  // just before the test, whose surprises and puzzles are per level (owner, #249).
  const levelPicker = (inline = false) =>
    onBandChange && (
      <label className={inline ? styles.levelInline : styles.level}>
        Your level
        <select
          value={level}
          onChange={(e) => onBandChange(e.target.value as BandId)}
          aria-label="Your level"
        >
          {!FILE_LEVELS.includes(level) && <option value={level}>{levelText}</option>}
          {PICKABLE.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label} ({b.range})
            </option>
          ))}
        </select>
      </label>
    );

  // A Watch stop, or the line's end. On desktop it opens in the line, under
  // the move it follows, as a note does in a book (owner, 2026-12-12); on a
  // phone it is the panel under the board.
  const stopNote =
    stage === 'watch' && !playing && paused !== null ? (
      <>
        {!playing && paused !== null && paused < moves.length && (
          <>
            <div className={styles.stopHead}>
              <strong className={styles.lead}>{opp}&apos;s most popular moves</strong>
              <button type="button" className={styles.primary} onClick={resume}>
                Continue
              </button>
            </div>
            <Bars data={rowsAt(paused)} line={moves[paused]} mover={moverAt(paused)} />
            <p className={styles.muted}>
              This line carries on with {moveLabel(paused, moves[paused])}.
            </p>
            {levelPicker(true)}
          </>
        )}
        {!playing && paused === moves.length && (
          <>
            <div className={styles.stopHead}>
              <strong className={styles.lead}>That&apos;s the line.</strong>
              <button type="button" className={styles.primary} onClick={startMemory}>
                Now you play it →
              </button>
            </div>
            {endRows.length > 0 && (
              <>
                <p className={styles.muted}>
                  {sideName(moverAt(moves.length))}&apos;s most popular next moves:
                </p>
                <Bars data={endRows} mover={moverAt(moves.length)} />
                {levelPicker(true)}
              </>
            )}
            <button type="button" className={styles.ghost} onClick={restartWatch}>
              Watch again
            </button>
          </>
        )}
      </>
    ) : null;

  // The server wants a reply common enough to teach; failing that, one with a name.
  const reply = foundWays?.length === 0 ? onward?.next : null;
  const ways: WayOn[] = reply
    ? [
        {
          fen: reply.fen,
          name: reply.name,
          moves: [reply.san],
          share: endRows.find((row) => row.san === reply.san)?.share ?? null,
        },
      ]
    : (foundWays ?? []);
  const hasWays = !!WaysOn && (ways.length > 0 || !!offBook);
  // The opponent's usual move from the end, in case no way on starts with it.
  const usual = moverAt(moves.length) !== side ? endRows[0] : undefined;
  // Not before the ways are in: until then nothing can be said to be missing.
  const waysOn = lineEnd && WaysOn && foundWays && (
    <WaysOn
      moves={moves}
      side={side}
      ways={ways}
      branch={offBook}
      usual={usual ?? null}
      ownLevel={level !== 'all'}
      onGo={(way) => {
        if (closing.current) return;
        closing.current = true;
        onward?.onGo({ ...way, side });
      }}
    />
  );

  const panel = (
    <section
      ref={panelRef}
      tabIndex={-1}
      className={styles.panel}
      aria-live={playing ? 'off' : 'polite'}
    >
      {stage === 'watch' && (
        <>
          {ply === 0 && !playing && paused === null && (
            <>
              <p>
                Watch the line as <strong>{sideName(side)}</strong>.
              </p>
              <div className={styles.row}>
                <button type="button" className={styles.primary} onClick={restartWatch}>
                  Watch the line
                </button>
                {sideSwitch}
              </div>
              <button type="button" className={styles.skip} onClick={startMemory}>
                Know it already? Skip to playing it from memory
              </button>
            </>
          )}
          {(playing || held) && (
            <>
              <p className={playing && from === 0 ? styles.muted : undefined}>
                {from > 0 && ply >= from && (
                  <>
                    Going on into the <strong>{name}</strong>
                    {(ply > from || !playing) && ': '}
                  </>
                )}
                {playing && from > 0 && ply === from
                  ? null
                  : playing
                    ? ply > 0
                      ? moveLabel(ply - 1, moves[ply - 1])
                      : 'Starting…'
                    : ply > 0
                      ? `Paused after ${moveLabel(ply - 1, moves[ply - 1])}.`
                      : 'Paused.'}
              </p>
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.ghost}
                  onClick={() => {
                    setHeld(playing);
                    setPlaying(!playing);
                  }}
                >
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button type="button" className={styles.ghost} onClick={skipAhead}>
                  {skipLabel}
                </button>
              </div>
            </>
          )}
          {!panelSlot && stopNote}
        </>
      )}

      {stage === 'memory' && (
        <>
          {/* The note first: on a phone it sits right under the board. */}
          {memNote && <p className={answer ? styles.noteAnswer : styles.note}>{memNote}</p>}
          {memPly < moves.length || rewindTo !== null ? (
            <p>
              {pass === 'whole' ? (
                <>The whole line in one go. We&apos;ll play {opp}&apos;s moves.</>
              ) : (
                <>
                  Play {sideName(side)}&apos;s moves from memory. We&apos;ll play {opp}&apos;s.
                </>
              )}
              <span className={styles.muted}>
                {' '}
                {pass === 'parts' && parts.length > 1
                  ? `Part ${partOf(mine.find((i) => i >= memPly) ?? mine[mine.length - 1]) + 1} of ${parts.length} · `
                  : ''}
                Move {Math.min(mine.filter((i) => i < memPly).length + 1, mine.length)} of{' '}
                {mine.length}.
                {pass === 'parts' &&
                  repeats === 0 &&
                  !mine.some((i) => i < memPly) &&
                  (coarse
                    ? ' Tap or drag a piece.'
                    : ' Tap or drag a piece, or press Tab to type the move.')}
              </span>
            </p>
          ) : lineEnd ? (
            // The line stops here and says so; the puzzles are one choice among
            // the ways on, not a step before them.
            <>
              <p>
                <strong>That&apos;s the end of the line.</strong>
                {hasWays && ' Where next?'}
              </p>
              {waysOn}
              <div className={styles.row}>
                {!noPuzzles && (
                  <button
                    type="button"
                    className={hasWays ? styles.ghost : styles.primary}
                    onClick={() => {
                      setLearned(mine.length > 0);
                      startTest();
                    }}
                    disabled={!puzzlesReady}
                  >
                    {!puzzlesReady
                      ? 'Loading puzzles…'
                      : branches.length > 0
                        ? 'Test yourself'
                        : `Try ${puzzles.length} ${puzzles.length === 1 ? 'puzzle' : 'puzzles'} from this line`}
                  </button>
                )}
                <button
                  type="button"
                  className={noPuzzles && !hasWays ? styles.primary : styles.ghost}
                  onClick={close}
                >
                  Back to the page
                </button>
                <button type="button" className={styles.ghost} onClick={startMemory}>
                  Play it again
                </button>
                {sideSwitch}
              </div>
              {(hasTest || ways.length > 0) && levelPicker(true)}
            </>
          ) : (
            // The way on beside the lead, as Watch's, so a short phone sees it
            // under the board; the level and the other ways after (review, 2026-12-13).
            <>
              <div className={styles.stopHead}>
                <strong className={styles.lead}>
                  {repeats === 0
                    ? 'Spot on: the whole line from memory, first go.'
                    : wholeMisses === 0
                      ? `Done: the whole line from memory${parts.length > 1 ? ', in one go' : ''}.`
                      : `Done: the whole line clean, after fixing ${wholeMisses} ${wholeMisses === 1 ? 'mistake' : 'mistakes'}.`}
                </strong>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => {
                    setLearned(true);
                    if (branches.length > 0) startBranches();
                    else startPuzzles();
                  }}
                  disabled={puzzleSet === null || branchSet === null}
                >
                  {puzzleSet === null || branchSet === null
                    ? 'Loading puzzles…'
                    : noPuzzles
                      ? 'Finish'
                      : 'Test yourself →'}
                </button>
              </div>
              {repeats > 0 && (
                <p className={styles.muted}>
                  {parts.length > 1
                    ? `${partsRepeated.length} ${partsRepeated.length === 1 ? 'part' : 'parts'} needed another go.`
                    : `It took ${repeats} more ${repeats === 1 ? 'go' : 'goes'}.`}
                </p>
              )}
              {hasTest && levelPicker()}
              <div className={styles.row}>
                <button type="button" className={styles.ghost} onClick={startMemory}>
                  Play it again
                </button>
                {/* A way out once the line is played (owner, 2026-12-13). */}
                <button type="button" className={styles.ghost} onClick={close}>
                  Back to the page
                </button>
              </div>
            </>
          )}
        </>
      )}

      {stage === 'memory' && (memPly < moves.length || rewindTo !== null) && (
        <div className={styles.settings}>{sideSwitch}</div>
      )}

      {stage === 'branches' && branch && (
        <>
          {/* Next beside the count, above the question and the note, so a
              short phone sees it under the board (review, 2026-12-13). */}
          <div className={styles.stopHead}>
            <p className={styles.meta}>
              Surprise {bIndex + 1} of {branches.length}
            </p>
            {bDone && (
              <button type="button" className={styles.primary} onClick={nextBranch}>
                {bIndex + 1 < branches.length
                  ? 'Next →'
                  : puzzles.length > 0
                    ? `${puzzles.length} ${puzzles.length === 1 ? 'puzzle' : 'puzzles'} →`
                    : 'Finish'}
              </button>
            )}
          </div>
          {!bShown ? (
            <p>Back to move {Math.floor(branch.ply / 2) + 1}…</p>
          ) : (
            <p>
              <strong className={styles.lead}>
                What if {opp} plays {moveLabel(branch.ply, branch.dev)} instead of{' '}
                {moveLabel(branch.ply, moves[branch.ply])}?
              </strong>{' '}
              That happens in {pct(branch.devShare)} of games at your level.
              {!bDone && " What's your move?"}
            </p>
          )}
          {bNote && (
            <p className={answer ? styles.noteAnswer : bDone ? undefined : styles.note}>{bNote}</p>
          )}
        </>
      )}

      {stage === 'puzzles' && puzzle && (
        <>
          <p className={styles.meta}>
            Puzzle {pIndex + 1} of {puzzles.length} · rated {puzzle.rating} · move{' '}
            {puzzle.fen.split(' ')[5]} of a Lichess game in the {variationOf(name)}
          </p>
          {/* Each prompt keeps two lines' room, so the box holds its height
              from one to the next (owner, 2026-12-13). */}
          {!puzzleDone && pStep === 0 && puzzleSide && (
            <p className={styles.prompt}>
              <strong className={styles.lead}>
                {sideName(puzzleSide === 'white' ? 'black' : 'white')} is about to go wrong…
              </strong>
            </p>
          )}
          {!puzzleDone && pStep === 1 && puzzleSide && (
            <p className={styles.prompt}>
              <strong className={styles.lead}>Your move as {sideName(puzzleSide)}.</strong> That was
              a mistake. How do you punish it?
            </p>
          )}
          {!puzzleDone && pStep > 1 && pStep % 2 === 1 && puzzleSide && (
            <p className={styles.prompt}>
              <strong className={styles.lead}>
                Right. {sideName(puzzleSide === 'white' ? 'black' : 'white')} replied {puzzleReply}.
              </strong>{' '}
              What&apos;s your next move?
            </p>
          )}
          {pNote && <p className={answer ? styles.noteAnswer : styles.note}>{pNote}</p>}
          {puzzleDone && (
            <div className={styles.stopHead}>
              <strong className={styles.lead}>
                {pMisses >= 2 ? 'Solved, with the hint.' : 'Solved!'}
              </strong>
              <button type="button" className={styles.primary} onClick={nextPuzzle}>
                {pIndex + 1 < puzzles.length ? 'Next puzzle →' : 'Finish'}
              </button>
            </div>
          )}
          <p className={styles.credit}>
            Puzzle{' '}
            <a href={`https://lichess.org/training/${puzzle.id}`} target="_blank" rel="noreferrer">
              {puzzle.id}
            </a>{' '}
            from the Lichess puzzle database (CC0).
          </p>
        </>
      )}

      {(stage === 'branches' || stage === 'puzzles') && (
        <>
          {(puzzleSet === null || branchSet === null) && (
            <p className={styles.muted}>Loading puzzles at your level…</p>
          )}
          <div className={styles.settings}>
            {levelPicker(true)}
            {sideSwitch}
          </div>
        </>
      )}

      {stage === 'done' && (
        <>
          <p>
            <strong className={styles.lead}>
              {learned ? (wentWell ? 'Nice work.' : 'Done.') : 'Test done.'}
            </strong>{' '}
            {doneSummary}.
          </p>
          {branches.length + puzzles.length === 0 && (
            <p className={styles.muted}>We don&apos;t have puzzles for this line yet.</p>
          )}
          {/* The way back leads (owner, 2026-12-13, over critique F19: the main
              button took him into a new variation when he wanted the page). */}
          <div className={styles.row}>
            <button type="button" className={styles.primary} onClick={close}>
              Back to the page
            </button>
          </div>
          {waysOn}
          {!lineEnd && next && (
            <div className={styles.next}>
              <p className={styles.muted}>Next, the line most players go into from here:</p>
              <button
                type="button"
                className={`${styles.ghost} ${styles.nextLine}`}
                onClick={() => next.onGo(side)}
              >
                {next.name.endsWith(next.move) ||
                next.name.endsWith(` ${next.move.replace(/^\d+\.+/, '')}`)
                  ? next.name
                  : `${next.name} (${next.move})`}{' '}
                →
              </button>
            </div>
          )}
          <div className={styles.row}>
            {puzzles.length > 0 && morePuzzles > 0 && (
              <button type="button" className={styles.ghost} onClick={drillMore}>
                {morePuzzles} more {morePuzzles === 1 ? 'puzzle' : 'puzzles'} →
              </button>
            )}
            <button
              type="button"
              className={styles.ghost}
              onClick={() => {
                setStage('watch');
                setPly(0);
                setPaused(null);
                setHeld(false);
                setPlaying(false);
              }}
            >
              Start again
            </button>
            {onPlans && (
              <button
                type="button"
                className={styles.ghost}
                onClick={() => {
                  if (closing.current) return;
                  closing.current = true;
                  onPlans();
                }}
              >
                Read the plans for this line
              </button>
            )}
          </div>
        </>
      )}
      {/* Gone at the line's end, so focus goes to the panel and Tab to the choices. */}
      {!atLineEnd.current && typedForm}
    </section>
  );

  // Pressing a step's button usually removes it, which dropped keyboard focus to
  // the body (cold tester, night 1). The panel takes it instead, so Tab goes on
  // to the next step's buttons rather than through the board's pieces.
  // Only when focus was in the practice before this render: a learner who has
  // clicked or read elsewhere on the page is left there (code review, night 1).
  const focusWasIn =
    typeof document !== 'undefined' &&
    !!document.activeElement &&
    (!!dialogRef.current?.contains(document.activeElement) ||
      !!(panelSlot ?? panelRef.current)?.contains(document.activeElement));
  useEffect(() => {
    if (!focusWasIn) return;
    const a = document.activeElement;
    // Beside the board the panel is empty and hidden at a stop, which opens in
    // the line under it: focus goes there, or the browser drops it.
    const to = stopRef.current ?? panelRef.current;
    const hidden = a === panelRef.current && a !== to;
    if (a && a !== document.body && document.contains(a) && !hidden) return;
    to?.focus({ preventScroll: true });
  });

  const STEPS = [
    ['watch', 'Watch'],
    ['memory', 'From memory'],
    ['puzzles', 'Test'],
  ] as const;
  const goTo = (s: (typeof STEPS)[number][0]) => {
    if (s === 'watch') {
      setStage('watch');
      setPly(0);
      setPaused(null);
      setHeld(false);
      setPlaying(false);
    } else if (s === 'memory') startMemory();
    else startTest();
  };

  // Desktop: the card heads itself with the mode, the side, the steps and the
  // way out (owner, 2026-12-12: a bar over the style tags read as odd).
  const head = (
    <div className={panelSlot ? styles.cardHead : styles.head}>
      {panelSlot && (
        <p className={styles.mode}>
          Practising as <strong>{side === 'white' ? 'White' : 'Black'}</strong>
        </p>
      )}
      <ol className={styles.stages} aria-label="Steps">
        {/* Puzzles once they have loaded, and only if the line has some (owner,
            2026-12-13: a greyed-out step read as odd). */}
        {STEPS.filter(([s]) => s !== 'puzzles' || puzzlesReady).map(([s, label]) => {
          const on = stage === s || (s === 'puzzles' && stage === 'branches');
          return (
            <li key={s}>
              <button
                type="button"
                className={on ? styles.stageOn : styles.stage}
                aria-current={on ? 'step' : undefined}
                onClick={() => goTo(s)}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" className={styles.close} onClick={close} aria-label="Close practice">
        <X size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );

  // Desktop: the line written out under the steps, marked as played; a stop
  // opens under the row of the move it follows. From memory shows only the
  // moves already on the board: the rest is the test. The puzzles leave the
  // line, so it goes (critique F9).
  const lineId = useId();
  const at = stage === 'watch' ? ply : stage === 'memory' ? memPly : moves.length;
  const split =
    stopNote && paused !== null
      ? paused >= moves.length
        ? moves.length
        : Math.min(moves.length, ((paused - 1) | 1) + 1)
      : moves.length;
  const item = (san: string, i: number) => (
    <li
      key={i}
      data-done={i < at ? '' : undefined}
      data-blank={stage === 'memory' && i >= at ? '' : undefined}
      aria-current={i === at && !(stage === 'memory') ? 'true' : undefined}
    >
      {i % 2 === 0 && <span className={styles.lineNum}>{`${i / 2 + 1}.`}</span>}
      {stage === 'memory' && i >= at ? '' : san}
    </li>
  );
  const line = (stage === 'watch' || stage === 'memory' || stage === 'branches') && (
    // Polite, additions only: a stop opening, or a move filling its blank.
    <div className={styles.lineCard} aria-live="polite" aria-relevant="additions">
      <p className={styles.lineHead} id={lineId}>
        The line
      </p>
      {split > 0 && (
        <ol className={styles.line} aria-labelledby={lineId}>
          {moves.slice(0, split).map(item)}
        </ol>
      )}
      {stopNote && (
        <div ref={stopRef} tabIndex={-1} className={styles.stop}>
          {stopNote}
        </div>
      )}
      {split < moves.length && (
        <ol className={styles.line} aria-label="The line, continued">
          {moves.slice(split).map((san, k) => item(san, split + k))}
        </ol>
      )}
    </div>
  );

  return (
    <div
      ref={dialogRef}
      className={styles.root}
      role="region"
      aria-label={`Practise ${name}`}
      tabIndex={-1}
    >
      <div className={styles.body}>
        <div className={styles.board}>
          <Chessboard
            options={{
              position: boardFen,
              boardOrientation: orientation,
              allowDragging: interactive,
              onPieceDrop: interactive
                ? ({ sourceSquare, targetSquare }) =>
                    targetSquare ? tryMove(sourceSquare, targetSquare) : false
                : undefined,
              onSquareClick: interactive ? onSquareClick : undefined,
              squareStyles: highlight,
              arrows,
              boardStyle: { borderRadius: '8px', touchAction: interactive ? 'none' : 'auto' },
            }}
          />
        </div>

        {/* Phone: the steps under the board, then the step, so the board stays
            where the page board was. Desktop: one card beside it. */}
        {panelSlot ? (
          createPortal(
            <div className={styles.card}>
              {head}
              {panel}
              {line}
            </div>,
            panelSlot
          )
        ) : (
          <>
            {head}
            {panel}
          </>
        )}
      </div>
    </div>
  );
}
