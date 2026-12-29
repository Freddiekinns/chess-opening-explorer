import { useCallback, useLayoutEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Chess as ChessClass } from 'chess.js';
import {
  decodeLine,
  encodeLine,
  isBoardAtStart,
  openingPath,
  positionKey,
  replayLine,
  sansFromMoves,
  sideFor,
  sideIn,
  type Side,
} from '../lib/boardLine';
import { pageAt, useLastNamed, usePosition } from '../lib/boardPosition';
import { EXPLORER_STEP } from '../lib/openingBook';

/** Anything else in the address is no board, and drawing it would throw. */
const A_BOARD = /^([1-8kqrbnp]+\/){7}[1-8kqrbnp]+ [wb] /i;

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Kept in the history entry, beside the address: what the address can't say
 *  without becoming a second one for the same page. */
export interface LineState {
  /** The moves played to get here and any ahead. The opening's own when absent. */
  line?: string[];
  /** How many of them the board has made. All when absent. */
  ply?: number;
  side?: Side;
  /** Picked by name rather than walked to: the page starts at its top. */
  chosen?: boolean;
  /** A move has been played since. The first one adds a history entry and the
   *  rest replace it, so Back is where you were, however far the line went. */
  wandered?: boolean;
  /** Finding an opening from the first move, which is what the arrows are for. */
  exploring?: boolean;
  /** Stepping through moves already made: not a page view. */
  scrub?: boolean;
  /** The board's own steps leave the page where it is scrolled (App.tsx). */
  explorerStep?: boolean;
  practising?: boolean;
  practiceSide?: Side;
  /** Practice that went on from the end of another line. */
  practice?: OnwardPractice;
}

export interface OnwardPractice {
  /** What to practise: the moves just played and on, not the page's own order. */
  line: string[];
  /** How many of them were just practised. */
  from: number;
  /** The lines practised on the way here. */
  practised: string[][];
}

interface GoOptions {
  /** The rest of the line, kept for the Next button. */
  ahead?: string[];
  push?: boolean;
  state?: LineState;
}

const startsWith = (line: string[], start: string[]) =>
  line.length >= start.length && start.every((san, i) => san === line[i]);

/**
 * The line on the board, and the address it has (#304). An opening is always at
 * its own page, whatever order its moves came in. A position with no name stays
 * at the last page that had one, with the line after the `#`.
 */
export function useBoardLine(Chess: typeof ChessClass | null, phone: boolean) {
  const location = useLocation();
  const navigate = useNavigate();
  const { fen: pageFen = null } = useParams<{ fen: string }>();
  const { hash, pathname } = location;
  const state = useMemo(() => (location.state as LineState | null) ?? {}, [location.state]);
  const linked = useMemo(() => decodeLine(hash), [hash]);
  /** The address spells the line out. */
  const spelled = linked.sans.length > 0;
  const up = pageFen !== null || spelled;
  // A computer's home page has a board already. It only leaves that for the
  // start position when there is a line to step back into.
  const atStart = !up && isBoardAtStart(hash) && (phone || !!state.line);

  const spelledLine = useMemo(() => {
    if (!Chess || !spelled) return null;
    const here = replayLine(Chess, linked.sans);
    const ahead = state.line ? replayLine(Chess, state.line) : here;
    return { ...(startsWith(ahead.sans, here.sans) ? ahead : here), ply: here.sans.length };
  }, [Chess, spelled, linked, state.line]);

  const fen = spelled ? spelledLine?.fens[spelledLine.ply] : (pageFen ?? START_FEN);
  const key = fen ? positionKey(fen) : null;
  const { position, failed, retry } = usePosition(key);
  const opening = position?.opening ?? null;

  const known = useMemo(
    () => state.line ?? (opening && pageFen ? sansFromMoves(opening.moves) : []),
    [state.line, opening, pageFen]
  );
  const played = useMemo(
    () => (Chess && !spelled ? replayLine(Chess, known) : null),
    [Chess, spelled, known]
  );
  const replayed = spelledLine ?? played;
  const line = spelled ? (spelledLine?.sans ?? linked.sans) : known;
  const ply = spelled
    ? (spelledLine?.ply ?? linked.sans.length)
    : pageFen
      ? Math.min(state.ply ?? line.length, line.length)
      : 0;

  const name = opening?.name ?? (key ? pageAt(key)?.name : undefined);
  const side: Side =
    spelled || !pageFen
      ? linked.side
      : (state.side ?? sideIn(hash) ?? (name ? sideFor(name, opening?.family_id) : 'white'));

  const pathKeys = useMemo(
    () => (replayed ? replayed.fens.slice(0, ply + 1).map(positionKey) : []),
    [replayed, ply]
  );
  const lastNamed = useLastNamed(pathKeys, ply > 0 && position !== null && !opening);

  const go = useCallback(
    (sans: string[], { ahead, push, state: extra }: GoOptions = {}) => {
      const to = { replace: !push };
      const next: LineState = {
        side,
        ...extra,
        ...EXPLORER_STEP,
        line: ahead ?? sans,
        ply: sans.length,
      };
      if (sans.length === 0) {
        navigate({ pathname: '/', hash: `#${next.side}` }, { ...to, state: next });
        return;
      }
      const at = Chess && replayLine(Chess, sans).fens[sans.length];
      const owner = at && pageAt(positionKey(at))?.fen;
      navigate(
        owner
          ? openingPath(owner)
          : { pathname: pageFen ? pathname : '/', hash: encodeLine({ sans, side: next.side! }) },
        { ...to, state: next }
      );
    },
    [navigate, side, Chess, pageFen, pathname]
  );

  // A spelled-out line moves to the page that owns where it has got to: an old
  // link, or a position nothing here knew the name of until now.
  // Before the page can be pressed: a moment later, this would replace the entry
  // that the press had just made, and undo it.
  const lastFen = lastNamed?.position.opening?.fen;
  useLayoutEffect(() => {
    if (!spelled || !position || !spelledLine) return;
    const settled: LineState = {
      ...state,
      ...EXPLORER_STEP,
      line: spelledLine.sans,
      ply: spelledLine.ply,
      side,
      chosen: undefined,
    };
    if (position.opening) {
      // The tab a shared link asks for stays: it is read from the address.
      const tab = linked.tab ? `#${linked.tab}` : '';
      navigate(openingPath(position.opening.fen) + tab, { replace: true, state: settled });
    } else if (lastFen && positionKey(lastFen) !== positionKey(pageFen ?? '')) {
      navigate({ pathname: openingPath(lastFen), hash }, { replace: true, state: settled });
    }
  }, [spelled, position, spelledLine, state, side, lastFen, pageFen, hash, linked, navigate]);

  const turn = useCallback(() => {
    const other: Side = side === 'white' ? 'black' : 'white';
    const next: LineState = { ...state, side: other, chosen: undefined };
    const turned = spelled
      ? encodeLine({ sans: line.slice(0, ply), side: other })
      : pageFen
        ? hash
        : atStart
          ? `#${other}`
          : encodeLine({ sans: [], side: other });
    navigate({ pathname, search: location.search, hash: turned }, { replace: true, state: next });
  }, [
    navigate,
    side,
    state,
    spelled,
    line,
    ply,
    pageFen,
    hash,
    atStart,
    pathname,
    location.search,
  ]);

  /** The same board and address, with something about it changed. */
  const restate = useCallback(
    (change: Partial<LineState>, { push }: { push?: boolean } = {}) => {
      const next = { ...state, ...change, ...EXPLORER_STEP, chosen: undefined };
      navigate(location, { replace: !push, state: next });
    },
    [navigate, location, state]
  );

  return {
    state,
    /** The history entry the page is on. */
    entry: location.key,
    /** The tab a shared link asks for. */
    askedTab: linked.tab,
    up,
    atStart,
    pageFen,
    fen: fen ?? START_FEN,
    key,
    /** Its page exists, its position has no opening: there is no such page. */
    missing:
      pageFen !== null && !spelled && ((position !== null && !opening) || !A_BOARD.test(pageFen)),
    position,
    opening,
    name,
    failed,
    retry,
    line,
    ply,
    side,
    lastMove: ply > 0 ? (replayed?.squares[ply - 1] ?? null) : null,
    pathKeys,
    lastNamed,
    go,
    turn,
    restate,
  };
}
