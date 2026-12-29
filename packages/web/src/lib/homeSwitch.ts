/**
 * The board's switch (#304): the home page you can play on, and the one opening
 * page it shares. Off, a production build leaves both out altogether, so they
 * cost a visitor nothing; previews show them, and so does `npm run dev` with
 * `?lab=home`. On, they are everyone's, which is a one-line PR the owner merges.
 */
export const HOME_BOARD_ON = false;

/** `__HOME_BOARD__` is whether this build has the page (vite.config.ts, which
 *  itself reads this file, where it isn't defined yet). Read
 *  once, so the page doesn't change under a visitor whose next click drops the
 *  parameter. */
export const homeBoard: boolean =
  typeof __HOME_BOARD__ !== 'undefined' &&
  __HOME_BOARD__ &&
  (HOME_BOARD_ON ||
    new URLSearchParams(window.location.search).get('lab') === 'home' ||
    window.location.hostname.endsWith('.vercel.app'));

/** What a link needs to open the board where `?lab=home` turned it on. */
export const labSearch: string =
  !HOME_BOARD_ON && typeof window !== 'undefined' && /[?&]lab=home\b/.test(window.location.search)
    ? '?lab=home'
    : '';
