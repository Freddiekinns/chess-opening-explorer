/**
 * The board home page's switch (#304). Off, a production build leaves the page
 * out altogether, so it costs a visitor nothing; previews show it, and so does
 * `npm run dev` with `?lab=home`. On, it is the home page for everyone, which
 * is a one-line PR the owner merges.
 */
export const HOME_BOARD_ON = false;

/** `__HOME_BOARD__` is whether this build has the page (vite.config.ts, which
 *  itself reads this file, where it isn't defined yet). Read once, so the page doesn't change under a visitor whose next click drops the
 *  parameter. */
export const homeBoard: boolean =
  typeof __HOME_BOARD__ !== 'undefined' &&
  __HOME_BOARD__ &&
  (HOME_BOARD_ON ||
    new URLSearchParams(window.location.search).get('lab') === 'home' ||
    window.location.hostname.endsWith('.vercel.app'));
