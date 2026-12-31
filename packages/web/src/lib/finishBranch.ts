import { Chess } from 'chess.js';
import type { ExplorerResult } from './lichessExplorer';

/**
 * A way on from the end of a practice line (experiment, idea 33): an opponent's
 * move this line doesn't meet, and a named line that carries on from it. Of the 231
 * opening pages Google sends people to, 98 have no named line further on, so
 * practice ended with nowhere to go.
 *
 * A door must teach something: the line it opens has at least two moves of the
 * learner's own that they haven't just played, and each is popular at their
 * level and scores close to the best popular move there (a later one may have
 * too few games to check).
 */
export type NamedLine = { fen: string; name: string; moves: string[] };

export type FinishBranch = {
  /** Index in the line of the opponent's move it replaces. */
  ply: number;
  san: string;
  /** Share of the level's games from that position, 0–1. */
  share: number;
  /** The learner's answer in the line it opens. */
  reply: string;
  line: NamedLine;
};

type Side = 'white' | 'black';
type PlyBands = { bands: Record<string, ExplorerResult | null> | null } | null | undefined;
type Candidate = { ply: number; san: string; share: number; prefix: string[] };

// Each side's first move is the choice of opening, not a branch of this line.
const FROM_PLY = 2;
const MIN_SHARE = 0.1;
const MIN_GAMES = 500;
const NEW_MOVES = 2;
// The learner's moves: how common, how thin the stats may be, and how many
// points of score they may give up to the best popular move.
const REPLY_SHARE = 0.15;
const REPLY_GAMES = 100;
const REPLY_LOSS = 4;
/** Branches asked about at once; the server and `line-bands` cap requests too. */
const MAX_CANDIDATES = 4;
const MAX_FENS = 40;

const mover = (ply: number): Side => (ply % 2 === 0 ? 'white' : 'black');
const startsWith = (line: string[], prefix: string[]) => prefix.every((m, i) => line[i] === m);

/** The opponent's common moves off the line, latest first: the closest to what was practised. */
export function branchCandidates(
  moves: string[],
  bands: PlyBands[],
  side: Side,
  level: string,
  practised: string[][] = []
): Candidate[] {
  const out: Candidate[] = [];
  for (let ply = FROM_PLY; ply < moves.length; ply++) {
    const here = bands[ply]?.bands?.[level];
    if (mover(ply) === side || !here || here.totalGames < MIN_GAMES) continue;
    for (const m of here.moves) {
      const share = m.games / here.totalGames;
      const prefix = [...moves.slice(0, ply), m.san];
      if (m.san === moves[ply] || share < MIN_SHARE) continue;
      if (practised.some((line) => startsWith(line, prefix))) continue;
      out.push({ ply, san: m.san, share, prefix });
    }
  }
  return out.sort((a, b) => b.ply - a.ply || b.share - a.share);
}

/** The positions where the learner moves after the branch, with the move the line plays. */
function learnerMoves(line: string[], from: number, side: Side): { fen: string; san: string }[] {
  const g = new Chess();
  const out: { fen: string; san: string }[] = [];
  line.forEach((san, i) => {
    if (i > from && mover(i) === side) out.push({ fen: g.fen(), san });
    g.move(san);
  });
  return out;
}

const score = (m: ExplorerResult['moves'][number], side: Side) =>
  (side === 'white' ? m.whitePct : m.blackPct) + m.drawPct / 2;

/** Popular at this level, and close to the best popular move. Null: too few games to say. */
function holdsUp(here: ExplorerResult | null | undefined, san: string, side: Side): boolean | null {
  if (!here || here.totalGames < REPLY_GAMES) return null;
  const common = here.moves.filter((m) => m.games / here.totalGames >= REPLY_SHARE);
  const mine = common.find((m) => m.san === san);
  if (!mine) return false;
  return Math.max(...common.map((m) => score(m, side))) - score(mine, side) <= REPLY_LOSS;
}

async function getData<T>(url: string): Promise<T | null> {
  const r = await fetch(url);
  return r.ok ? ((await r.json()) as { data: T }).data : null;
}

export async function findFinishBranch({
  moves,
  bands,
  side,
  level,
  practised,
}: {
  moves: string[];
  bands: PlyBands[];
  side: Side;
  level: string;
  /** Lines already practised on the way here: a branch they went through isn't offered again. */
  practised?: string[][];
}): Promise<FinishBranch | null> {
  const all = branchCandidates(moves, bands, side, level, practised);
  const own = new Set(moves.filter((_, i) => mover(i) === side));
  for (let at = 0; at < all.length; at += MAX_CANDIDATES) {
    const candidates = all.slice(at, at + MAX_CANDIDATES);
    const prefixes = candidates.map((c) => c.prefix.join(' ')).join('|');
    const found = await getData<NamedLine[][]>(
      `/api/openings/lines-from?moves=${encodeURIComponent(prefixes)}`
    );
    if (!found) return null;
    const options = candidates.flatMap((c, i) =>
      (found[i] ?? [])
        .map((line) => ({ c, line, mine: learnerMoves(line.moves, c.ply, side) }))
        .filter((o) => o.mine.filter((m) => !own.has(m.san)).length >= NEW_MOVES)
    );
    const fens = [...new Set(options.flatMap((o) => o.mine.map((m) => m.fen)))].slice(0, MAX_FENS);
    if (fens.length === 0) continue;
    const stats = await getData<{ fen: string; bands: Record<string, ExplorerResult | null> }[]>(
      `/api/openings/line-bands?fens=${encodeURIComponent(fens.join('|'))}`
    );
    if (!stats) return null;
    const byFen = new Map(stats.map((s) => [s.fen, s.bands?.[level]]));
    const good = options.find(({ c, mine }) => {
      // Keep the learner's own next move when it holds up here too: a London
      // player meeting ...d5 gets 3.Bf4, not the Colle (critic, night 12).
      const next = moves[c.ply + 1];
      if (next && next !== mine[0].san && holdsUp(byFen.get(mine[0].fen), next, side)) return false;
      const checks = mine.map((m) => holdsUp(byFen.get(m.fen), m.san, side));
      // The answer itself must have the games to be checked; later moves may run thin.
      return checks[0] === true && !checks.includes(false);
    });
    if (good)
      return {
        ply: good.c.ply,
        san: good.c.san,
        share: good.c.share,
        reply: good.mine[0].san,
        line: good.line,
      };
  }
  return null;
}
