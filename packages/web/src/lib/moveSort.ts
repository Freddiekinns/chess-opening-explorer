import type { MergedMoveRow } from './bookExplorerMerge';
import { MIN_LIVE_SAMPLE } from './explorerStats';

export type MoveSort = 'popular' | 'white' | 'black';

export const MOVE_SORTS: { value: MoveSort; label: string }[] = [
  { value: 'popular', label: 'Most popular' },
  { value: 'white', label: 'White win rate' },
  { value: 'black', label: 'Black win rate' },
];

/** Enough games for the win rate to mean something: 25 games can say anything. */
const rankable = (row: MergedMoveRow) => (row.stats?.games ?? 0) >= MIN_LIVE_SAMPLE;

/** With fewer than two moves to compare, there is nothing to sort. */
export function canSortByWinRate(rows: MergedMoveRow[]): boolean {
  return rows.filter(rankable).length > 1;
}

/**
 * Expects rows most played first, as mergeExplorerMoves returns them: ties and
 * the moves too thin to rank keep that order, the thin ones at the end.
 */
export function sortMoveRows(rows: MergedMoveRow[], sort: MoveSort): MergedMoveRow[] {
  if (sort === 'popular') return rows;
  const rate = (row: MergedMoveRow) =>
    (sort === 'white' ? row.stats?.whitePct : row.stats?.blackPct) ?? 0;
  return [
    ...rows.filter(rankable).sort((left, right) => rate(right) - rate(left)),
    ...rows.filter((row) => !rankable(row)),
  ];
}
