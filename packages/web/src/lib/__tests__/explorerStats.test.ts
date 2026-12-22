import { describe, expect, test } from 'vitest';
import {
  alternativesCaption,
  explorerSourceLine,
  gamesStatLabel,
  levelEcho,
  liveStatsView,
  movesCaption,
  movesScope,
  snapshotStatsView,
} from '../explorerStats';
import type { ExplorerResult } from '../lichessExplorer';

function result(overrides: Partial<ExplorerResult> = {}): ExplorerResult {
  return {
    totalGames: 1000,
    white: 420,
    draws: 60,
    black: 520,
    moves: [],
    topGames: [],
    averageRating: 1604,
    ...overrides,
  };
}

describe('levelEcho', () => {
  test('uses the rating range, not the learner label', () => {
    expect(levelEcho('1400')).toBe('1400–1800');
    expect(levelEcho('all')).toBe('all ratings');
    expect(levelEcho('u1400')).toBe('under 1400');
  });

  test('masters echoes as "masters", so labels do not read "Games · master games"', () => {
    expect(levelEcho('masters')).toBe('masters');
  });
});

describe('explorerSourceLine', () => {
  test('names Lichess and the level when the data is live', () => {
    expect(explorerSourceLine('1400', true)).toBe('Lichess · 1400–1800');
  });

  test('never claims live data when serving the snapshot', () => {
    expect(explorerSourceLine('1400', false, '2025-07-15')).toBe(
      'Saved snapshot · updated 2025-07-15'
    );
    expect(explorerSourceLine(null, false)).toBe('Saved snapshot · all rated games');
  });

  test('dates the snapshot by the window its games cover', () => {
    expect(
      explorerSourceLine('1400', false, '2026-10-31', { since: '2026-07', until: '2026-09' })
    ).toBe('Lichess games, Jul–Sep 2026');
    // Lichess levels are served from the same window, so they say so too.
    expect(
      explorerSourceLine('1400', true, '2026-10-31', { since: '2026-07', until: '2026-09' })
    ).toBe('Lichess · 1400–1800 · Jul–Sep 2026');
    // Masters still comes from the explorer, all years.
    expect(
      explorerSourceLine('masters', true, '2026-10-31', { since: '2026-07', until: '2026-09' })
    ).toBe('Lichess · masters');
  });
});

describe('labels', () => {
  test('the games figure is scoped to the level when live', () => {
    expect(gamesStatLabel('1800', true)).toBe('Games · 1800–2200');
    expect(gamesStatLabel('1800', false)).toBe('Total games');
    expect(gamesStatLabel(null, false)).toBe('Total games');
  });

  test('captions echo the level so the scope survives the header scrolling away', () => {
    expect(movesCaption('1400', true)).toBe('Most popular at 1400–1800');
    expect(movesCaption('1400', false)).toBe('Most popular next moves');
    expect(alternativesCaption('all', true)).toBe('Most popular alternatives at all ratings');
    expect(alternativesCaption(null, false)).toBe('Most popular alternatives');
  });
});

describe('movesScope', () => {
  test('names whose games these are, without the order', () => {
    expect(movesScope('1400', true)).toBe('1400–1800');
    expect(movesScope('all', true)).toBe('All ratings');
    expect(movesScope('masters', true)).toBe('Masters');
    expect(movesScope('1400', false)).toBe('All rated games');
  });
});

describe('stat views', () => {
  test('builds a live view with rounded percentages and a formatted Elo', () => {
    expect(liveStatsView(result())).toEqual({
      games: '1k',
      elo: '1,604',
      whitePct: 42,
      drawPct: 6,
      blackPct: 52,
    });
  });

  test('refuses to publish numbers from a thin sample', () => {
    expect(liveStatsView(result({ totalGames: 40, white: 20, draws: 5, black: 15 }))).toBeNull();
  });

  test('omits Elo rather than inventing one', () => {
    expect(liveStatsView(result({ averageRating: null }))?.elo).toBeNull();
  });

  test('builds a snapshot view, and nothing at all without games', () => {
    expect(
      snapshotStatsView({
        games_analyzed: 54321,
        white_win_rate: 0.5,
        draw_rate: 0.05,
        black_win_rate: 0.45,
        avg_rating: 2016,
      })
    ).toEqual({ games: '54.3k', elo: '2,016', whitePct: 50, drawPct: 5, blackPct: 45 });
    expect(snapshotStatsView(null)).toBeNull();
    expect(snapshotStatsView({ games_analyzed: 0 })).toBeNull();
  });

  test('draws no bar when the rates are null, whatever the game count', () => {
    // Under 20 games the stats file keeps the real count with null rates;
    // "White 0% · Draw 0% · Black 0%" would be invented.
    expect(
      snapshotStatsView({
        games_analyzed: 18,
        white_win_rate: null,
        draw_rate: null,
        black_win_rate: null,
        avg_rating: null,
      })
    ).toBeNull();
  });
});
