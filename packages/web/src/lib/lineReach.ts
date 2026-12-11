/**
 * How often opponents at one level let a learner reach the end of a line
 * (experiment, idea 12; spike 32). Of the opponents who enter the opening (its
 * first four plies), the share who play every later move of the line: the
 * product of the line move's share at each opponent ply. The learner's own
 * moves are chosen, so they don't count. A ply with no stats counts as
 * followed, so the reach is an upper bound. Rated Lichess games, not masters.
 */

type BandMoves = { totalGames: number; moves: { san: string; games: number }[] } | null;
type PlyBands = Record<string, BandMoves> | null | undefined;

export type LineReach = {
  /** Upper bound, 0–1. */
  reach: number;
  /** The ply the count starts from (its position is "entering the opening"). */
  enterPly: number;
  /** Opponent plies with stats: 0 means nothing to say. */
  measured: number;
  /** The first opponent ply where the line's move has under half the games. */
  leave: { ply: number; played: string; share: number; lineShare: number } | null;
  /** The opponent ply where the fewest play the line's move, when under half. */
  thin: { ply: number; lineShare: number } | null;
};

const ENTER_PLY = 4;
// Fewer plies past the opening than this, and there is no depth to advise on.
const MIN_PLIES = 7;
// Moves per position that /api/openings/line-bands returns.
const LISTED = 6;
// How far the commonest move must lead the line's to count as where most leave.
const LEAD = 0.05;

export function lineReach({
  moves,
  bands,
  side,
  band,
}: {
  moves: string[];
  /** Per position along the line, from the start: bands[i] is before moves[i]. */
  bands: PlyBands[];
  side: 'white' | 'black';
  band: string;
}): LineReach | null {
  if (moves.length < MIN_PLIES) return null;
  const opponentMoves = side === 'white' ? 1 : 0; // ply parity the opponent plays
  let reach = 1;
  let measured = 0;
  let leave: LineReach['leave'] = null;
  let thin: LineReach['thin'] = null;
  for (let i = ENTER_PLY; i < moves.length; i++) {
    if (i % 2 !== opponentMoves) continue;
    const here = bands[i]?.[band];
    if (!here || here.totalGames <= 0 || here.moves.length === 0) continue;
    measured++;
    const line = here.moves.find((m) => m.san === moves[i]);
    // Outside the listed moves: unplayed if the list is short, else at most as
    // common as the rarest one listed (the route lists the top six).
    const lineGames = line
      ? line.games
      : here.moves.length < LISTED
        ? 0
        : Math.min(...here.moves.map((m) => m.games));
    const lineShare = lineGames / here.totalGames;
    reach *= lineShare;
    if (lineShare < 0.5 && (!thin || lineShare < thin.lineShare)) thin = { ply: i, lineShare };
    if (!leave && lineShare < 0.5) {
      const top = here.moves.reduce((a, b) => (b.games > a.games ? b : a));
      // A clear lead only: a near tie is a split, not "most leave" (cold tester, night 4).
      if (top.san !== moves[i] && top.games / here.totalGames >= lineShare + LEAD) {
        leave = { ply: i, played: top.san, share: top.games / here.totalGames, lineShare };
      }
    }
  }
  if (measured === 0) return null;
  return { reach, enterPly: ENTER_PLY, measured, leave, thin };
}

/** "3.Bb5" for ply 4, "3…a6" for ply 5. */
export function moveLabel(ply: number, san: string): string {
  const n = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${n}.${san}` : `${n}…${san}`;
}
