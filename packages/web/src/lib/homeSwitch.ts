/**
 * The board home page's switch (#304). Off, `/` shows it only with `?lab=home`
 * or on a `*.vercel.app` preview; on, for everyone. Switching it on is a
 * one-line PR the owner merges: the build preloads whichever page this names.
 */
export const HOME_BOARD_ON = false;

/** Read once, so the page doesn't change under a visitor whose next click drops
 *  the parameter. */
export const homeBoard: boolean =
  HOME_BOARD_ON ||
  (typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('lab') === 'home' ||
      window.location.hostname.endsWith('.vercel.app')));
