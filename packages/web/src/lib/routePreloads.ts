import { positionKey } from './boardLine';
import { withoutHomeShell } from './homeShell';
import { positionFile, shardOf } from './staticFiles';

/**
 * What each route fetches first, named in the HTML so it downloads beside the
 * entry script. Without this a page is a queue: entry, then the route's chunk,
 * then the data that chunk asks for, each a round trip after the last.
 *
 * `vite-plugins/firstLoad.ts` writes both halves into index.html at build time:
 * the landing page's links, since `/` is served as built, and a JSON block with
 * every route's files, whose names are hashed. `middleware.ts` serves the other
 * routes and swaps their links in here.
 */

export type PreloadRoute = 'landing' | 'analyse' | 'repertoire' | 'opening';
export type RoutePreloads = Record<PreloadRoute, string[]> & {
  /** Where the positions' files are, when the opening page reads those. */
  positions?: string;
};

const LINKS = /\s*<link [^>]*data-route-preload[^>]*>/g;
const BLOCK = /<script type="application\/json" id="route-preloads">([\s\S]*?)<\/script>/;

/** `crossorigin` has to match the request that uses the file, or it is fetched
 *  twice: module scripts, Vite's stylesheets and `fetch` are all CORS-mode. */
export function preloadLink(href: string): string {
  const rel = href.endsWith('.js')
    ? 'rel="modulepreload"'
    : `rel="preload" as="${href.endsWith('.css') ? 'style' : 'fetch'}"`;
  return `<link ${rel} crossorigin href="${href}" data-route-preload>`;
}

export function preloadBlock(preloads: RoutePreloads): string {
  return `<script type="application/json" id="route-preloads">${JSON.stringify(preloads)}</script>`;
}

export function routeFor(pathname: string): PreloadRoute {
  if (pathname.startsWith('/opening/')) return 'opening';
  if (pathname === '/analyse') return 'analyse';
  if (pathname === '/repertoire') return 'repertoire';
  return 'landing';
}

/** Whether this build's opening page is the board's, which looks an opening up by
 *  its board and so describes the record that owns it. */
export const opensOnBoard = (html: string) => /"positions":/.test(html.match(BLOCK)?.[1] ?? '');

/** `fen` is the opening's, on its own page: what it asks for first depends on
 *  it. HTML without the block (dev, a build that changed shape) comes back as it
 *  was. */
export function swapRoutePreloads(html: string, pathname: string, fen?: string): string {
  if (routeFor(pathname) !== 'landing') html = withoutHomeShell(html);
  const block = html.match(BLOCK);
  if (!block) return html;
  try {
    const preloads = JSON.parse(block[1]) as RoutePreloads;
    const files = [...preloads[routeFor(pathname)]];
    if (fen) {
      files.push(
        preloads.positions
          ? `${preloads.positions}/${positionFile(shardOf(positionKey(fen)))}`
          : `/api/openings/page/${encodeURIComponent(fen)}`
      );
    }
    const links = files.map(preloadLink).join('\n    ');
    return html.replace(LINKS, '').replace('</head>', () => `  ${links}\n  </head>`);
  } catch {
    return html;
  }
}
