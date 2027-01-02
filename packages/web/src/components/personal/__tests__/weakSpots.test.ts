import { describe, expect, it } from 'vitest';
import type { PositionTree } from '../../../../../shared/src/utils/personal-analysis';
import hikaru from '../../../data/sample-reports/hikaru.json';
import magnus from '../../../data/sample-reports/magnus.json';
import { weakSpots } from '../weakSpots';

const tree = (r: unknown, side: 'whiteTree' | 'blackTree') =>
  (r as { dashboard: Record<string, PositionTree> }).dashboard[side];
const moves = (s: { line: { san: string }[] }) => s.line.map((p) => p.san).join(' ');

describe('weakSpots', () => {
  it('finds the positions well under the player’s own score, lowest score first', () => {
    const spots = weakSpots(tree(magnus, 'blackTree'));
    expect(spots.map(moves)).toEqual(['e4 c5 Nf3', 'e4 d5 exd5 Qxd5']);
    expect(spots[0]).toMatchObject({ games: 5, win: 3, draw: 0, loss: 2, score: 0.6 });
    expect(spots[0].name).toBe('Sicilian Defence');
    expect(spots[1].name).toBe('Scandinavian Defense: Mieses-Kotroc Variation');
  });

  it('gives the side’s own score to compare against', () => {
    expect(weakSpots(tree(magnus, 'blackTree'))[0].usual).toBeCloseTo(43.5 / 52);
  });

  it('keeps the deepest position when a parent holds the same games', () => {
    // 2.exd5 and 2...Qxd5 hold the same eight games: the later, named one stands.
    const spots = weakSpots(tree(magnus, 'blackTree'));
    expect(spots.some((s) => moves(s) === 'e4 d5 exd5')).toBe(false);
  });

  it('counts a parent only for the games not already in a chosen spot', () => {
    // After the Torre Attack is taken, 1.d4 Nf6 2.Nf3 has nothing weak left over.
    const spots = weakSpots(tree(hikaru, 'blackTree'));
    expect(spots).toHaveLength(1);
    expect(moves(spots[0])).toBe('d4 Nf6 Nf3 d5 Bg5 g6');
  });

  it('is empty for a side with nowhere well under its usual score', () => {
    expect(weakSpots(tree(hikaru, 'whiteTree'))).toEqual([]);
  });

  it('ignores positions from fewer than four games', () => {
    for (const s of weakSpots(tree(magnus, 'blackTree'))) expect(s.games).toBeGreaterThanOrEqual(4);
  });

  it('returns nothing for an empty tree', () => {
    expect(weakSpots({})).toEqual([]);
  });
});
