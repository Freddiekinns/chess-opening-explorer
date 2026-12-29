/**
 * The home page's first screen, in index.html, so that it is on screen before
 * the app's scripts are. index.html is every route's document, so each piece is
 * between markers and `middleware.ts` takes them out for the other routes.
 * `vite-plugins/homeShell.ts` writes them.
 */
const START = '<!--home-shell-->';
const END = '<!--/home-shell-->';
const PIECE = /\s*<!--home-shell-->[\s\S]*?<!--\/home-shell-->/g;

export const markHomeShell = (piece: string) => `${START}${piece}${END}`;

export const withoutHomeShell = (html: string) => html.replace(PIECE, '');
