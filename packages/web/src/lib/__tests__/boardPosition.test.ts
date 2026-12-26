import { describe, expect, it } from 'vitest';
import homeBoard from 'virtual:home-board';
import { movesView, shareText, winRate, type BoardPosition } from '../boardPosition';
import { PICK_COLUMNS, PICK_KINDS } from '../homePicks';

const result = (totalGames: number) => ({
  totalGames,
  white: totalGames,
  draws: 0,
  black: 0,
  averageRating: 1500,
  topGames: [],
  moves: [],
});
const position = (bands: BoardPosition['bands']): BoardPosition => ({
  key: 'k',
  opening: null,
  bands,
  named: {},
});

describe('whose numbers to show', () => {
  it('uses the level asked for when it has enough games', () => {
    const view = movesView(position({ all: result(5000), '1400': result(100) }), '1400');
    expect(view).toMatchObject({ band: '1400', thin: false });
  });
  it('falls back to every rating, and says so', () => {
    const view = movesView(position({ all: result(5000), '1400': result(99) }), '1400');
    expect(view).toMatchObject({ band: 'all', thin: true });
  });
  it('has nothing to show for too few games, or none', () => {
    expect(movesView(position({ all: result(99) }), 'all')).toBeNull();
    expect(movesView(position(null), 'all')).toBeNull();
    expect(movesView(null, 'all')).toBeNull();
  });
});

it('never calls a played move 0%, nor rates one under 100 games', () => {
  expect(shareText(1, 1000)).toBe('<1%');
  expect(shareText(620, 1000)).toBe('62%');
  const move = { san: 'e4', games: 99, whitePct: 50, drawPct: 0, blackPct: 50 };
  expect(winRate(move, 'white')).toBeNull();
  expect(winRate({ ...move, games: 100, blackPct: 41.6 }, 'black')).toBe(42);
});

describe('what the build puts in the page', () => {
  it('has every pick, each with a page and two sentences', () => {
    expect(homeBoard.picks).toHaveLength(PICK_KINDS.length * PICK_COLUMNS.length * 2);
    expect(new Set(homeBoard.picks.map((p) => p.fen)).size).toBe(homeBoard.picks.length);
    for (const pick of homeBoard.picks) {
      expect(pick.name).toBeTruthy();
      expect(pick.idea).toMatch(/^[A-Z].{60,230}\.$/);
    }
  });
  it('counts what See all will list', () => {
    for (const { style } of PICK_KINDS) {
      if (style) expect(homeBoard.counts[style]).toBeGreaterThan(100);
    }
  });
  it('knows the first moves', () => {
    expect(homeBoard.start.bands?.all?.moves[0].san).toBe('e4');
    expect(homeBoard.start.named.e4.name).toBe("King's Pawn Game");
  });
});
