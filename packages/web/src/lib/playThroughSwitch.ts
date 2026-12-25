/**
 * The play-through's switch. Off, Practice opens it only with `?lab=playthrough`
 * or on a `*.vercel.app` preview; on, for everyone. Switching it on is a one-line
 * PR the owner merges (experiment charter, phase 1).
 */
export const PLAY_THROUGH_ON = true;

/**
 * The end of a practice line stops, says so and offers the ways on. Off, it
 * needs `?lab=lineend` or a `*.vercel.app` preview; switching it on is a
 * one-line PR the owner merges.
 */
export const LINE_END_ON = false;
