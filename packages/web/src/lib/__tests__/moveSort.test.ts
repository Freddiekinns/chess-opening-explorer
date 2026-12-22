import { describe, expect, test } from 'vitest';
import { canSortByWinRate, sortMoveRows } from '../moveSort';
import type { MergedMoveRow } from '../bookExplorerMerge';

const row = (san: string, games: number | null, whitePct = 0, blackPct = 0): MergedMoveRow => ({
  key: san,
  san,
  name: san,
  fen: san,
  count: games ?? 0,
  stats: games === null ? null : { games, whitePct, blackPct, drawPct: 100 - whitePct - blackPct },
});
const order = (rows: MergedMoveRow[]) => rows.map((r) => r.san);

// Most played first, as the merge hands them over.
const rows = [row('Nf3', 9000, 48, 47), row('Bc4', 2000, 46, 50), row('c3', 1000, 50, 46)];

describe('sortMoveRows', () => {
  test('most popular keeps the order it was given', () => {
    expect(order(sortMoveRows(rows, 'popular'))).toEqual(['Nf3', 'Bc4', 'c3']);
  });

  test("ranks by either side's win rate, highest first", () => {
    expect(order(sortMoveRows(rows, 'white'))).toEqual(['c3', 'Nf3', 'Bc4']);
    expect(order(sortMoveRows(rows, 'black'))).toEqual(['Bc4', 'Nf3', 'c3']);
  });

  test('a move under 100 games, or with no win rate, goes last in popularity order', () => {
    const thin = [...rows, row('Ke2', 99, 90, 5), row('Qg4', null)];
    expect(order(sortMoveRows(thin, 'white'))).toEqual(['c3', 'Nf3', 'Bc4', 'Ke2', 'Qg4']);
    expect(order(sortMoveRows([...rows, row('Ke2', 100, 90, 5)], 'white'))[0]).toBe('Ke2');
  });

  test('equal win rates keep the more played move first', () => {
    const tied = [row('d4', 5000, 49, 48), row('f4', 300, 49, 48)];
    expect(order(sortMoveRows(tied, 'white'))).toEqual(['d4', 'f4']);
  });

  test('leaves the list it was given alone', () => {
    sortMoveRows(rows, 'white');
    expect(order(rows)).toEqual(['Nf3', 'Bc4', 'c3']);
  });
});

describe('canSortByWinRate', () => {
  test('needs two moves with enough games to compare', () => {
    expect(canSortByWinRate(rows)).toBe(true);
    expect(canSortByWinRate([rows[0], row('Ke2', 99, 90, 5), row('Qg4', null)])).toBe(false);
  });
});
