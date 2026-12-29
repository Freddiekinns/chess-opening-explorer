import { getBand, type BandId } from './lichessExplorer';

/** Below this a band's percentages are noise, so we show a note instead. */
export const MIN_LIVE_SAMPLE = 100;

/**
 * How a band is named inside a sentence. The rating range, not the learner
 * label: "Games · 1400–1800" states the scope, "Games · Intermediate" only
 * repeats the pill the reader just pressed.
 */
export function levelEcho(band: BandId): string {
  if (band === 'masters') return 'masters';
  return getBand(band).range ?? 'all ratings';
}
