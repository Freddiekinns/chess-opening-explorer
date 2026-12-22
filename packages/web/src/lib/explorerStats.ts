import { getBand, type BandId, type ExplorerResult } from './lichessExplorer';
import { formatCount } from './openingBook';
import { formatWindow, type StatsWindow } from './statsWindow';

/**
 * One source for every level-dependent label and stat figure on the opening
 * detail page (UX review phase 4). The desktop ExplorerCard and the mobile
 * data surface are separate shells by design, so the only way their numbers
 * and wording cannot drift is to import them from the same place.
 *
 * The honesty rules live here too: a live view below MIN_LIVE_SAMPLE is null
 * rather than a small-sample percentage, a missing Elo is null rather than a
 * zero, and the source line never says "Lichess · <level>" while the card is
 * actually serving the bundled snapshot.
 */

/** Below this a band's percentages are noise, so we show a note instead. */
export const MIN_LIVE_SAMPLE = 100;

export interface StatsView {
  games: string;
  /** Null when the explorer reports no ratings — never a fabricated 0. */
  elo: string | null;
  whitePct: number;
  drawPct: number;
  blackPct: number;
}

export interface PopularityStats {
  games_analyzed?: number;
  white_win_rate?: number | null;
  black_win_rate?: number | null;
  draw_rate?: number | null;
  avg_rating?: number | null;
  analysis_date?: string;
  /** The months the counts cover; absent from snapshots older than 2026-10. */
  window?: StatsWindow | null;
}

/**
 * How a band is named inside a sentence. The rating range, not the learner
 * label: "Games · 1400–1800" states the scope, "Games · Intermediate" only
 * repeats the pill the reader just pressed.
 */
export function levelEcho(band: BandId): string {
  if (band === 'masters') return 'masters';
  return getBand(band).range ?? 'all ratings';
}

/** Header source line. `live` false means the card is serving the snapshot. */
export function explorerSourceLine(
  band: BandId | null,
  live: boolean,
  analysisDate?: string,
  window?: StatsWindow | null
): string {
  if (band && live) {
    // Lichess levels come from the page's own window; Masters from the explorer.
    const dated = band !== 'masters' && window ? ` · ${formatWindow(window)}` : '';
    return `Lichess · ${levelEcho(band)}${dated}`;
  }
  if (window) return `Lichess games, ${formatWindow(window)}`;
  return `Saved snapshot · ${analysisDate ? `updated ${analysisDate}` : 'all rated games'}`;
}

/** Label above the games figure. */
export function gamesStatLabel(band: BandId | null, live: boolean): string {
  return band && live ? `Games · ${levelEcho(band)}` : 'Total games';
}

/** Caption under "Next moves". */
export function movesCaption(band: BandId | null, live: boolean): string {
  return band && live ? `Most popular at ${levelEcho(band)}` : 'Most popular next moves';
}

/** The same caption when a sort control beside it already names the order. */
export function movesScope(band: BandId | null, live: boolean): string {
  if (!band || !live) return 'All rated games';
  const echo = levelEcho(band);
  return echo.charAt(0).toUpperCase() + echo.slice(1);
}

/** Caption under "Instead of <move>". */
export function alternativesCaption(band: BandId | null, live: boolean): string {
  return band && live
    ? `Most popular alternatives at ${levelEcho(band)}`
    : 'Most popular alternatives';
}

function pct(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export function liveStatsView(result: ExplorerResult): StatsView | null {
  if (result.totalGames < MIN_LIVE_SAMPLE) return null;
  return {
    games: formatCount(result.totalGames),
    elo: result.averageRating ? Math.round(result.averageRating).toLocaleString() : null,
    whitePct: pct(result.white, result.totalGames),
    drawPct: pct(result.draws, result.totalGames),
    blackPct: pct(result.black, result.totalGames),
  };
}

export function snapshotStatsView(stats: PopularityStats | null): StatsView | null {
  if (!stats?.games_analyzed) return null;
  // Missing rates are null, never 0: a thin position keeps its count but has no bar.
  const { white_win_rate: white, draw_rate: draw, black_win_rate: black } = stats;
  if (white == null || draw == null || black == null) return null;
  return {
    games: formatCount(stats.games_analyzed),
    elo: stats.avg_rating ? Math.round(stats.avg_rating).toLocaleString() : null,
    whitePct: Math.round(white * 100),
    drawPct: Math.round(draw * 100),
    blackPct: Math.round(black * 100),
  };
}
