import { loadFirstBrowse } from '../lib/firstBrowse';
import { homeBoard } from '../lib/homeSwitch';
import { pageComponent } from '../lib/pageComponent';
import { prefetchOpeningPage } from '../lib/openingPage';
import { routeFor, type PreloadRoute } from '../lib/routePreloads';

// Route-level code splitting: each page loads on demand, so the landing
// bundle no longer carries the Analyse page or the detail page's chess stack
// (chess.js + react-chessboard live in their own chunk — see vite.config).
export const LandingPage = pageComponent(() =>
  // The constant first: a build without the page drops its import.
  __HOME_BOARD__ && homeBoard ? import('./BoardHomePage') : import('./LandingPage')
);
export const AnalyseGamesPage = pageComponent(() => import('./AnalyseGamesPage'));
export const OpeningDetailPage = pageComponent(() => import('./OpeningDetailPage'));
export const RepertoirePage = pageComponent(() => import('./RepertoirePage'));

const PAGES = {
  landing: LandingPage,
  analyse: AnalyseGamesPage,
  repertoire: RepertoirePage,
  opening: OpeningDetailPage,
};

/** Never rejects: a chunk that fails here is asked for again by the page
 *  itself, inside the error boundary that knows what to say about it. */
export async function preloadPage(pathname: string): Promise<void> {
  const route = routeFor(pathname);
  // Preloaded with the chunk, so normally here first. Never worth a long wait:
  // each page has its own loading state and picks up the same request.
  const data = Promise.race([
    firstData(route, pathname),
    new Promise((resolve) => setTimeout(resolve, 100)),
  ]);
  await Promise.all([PAGES[route].preload().catch(() => {}), data]);
}

function firstData(route: PreloadRoute, pathname: string): Promise<unknown> | null {
  if (route === 'landing') return loadFirstBrowse();
  if (route !== 'opening') return null;
  try {
    return prefetchOpeningPage(decodeURIComponent(pathname.slice('/opening/'.length)));
  } catch {
    return null; // Malformed encoding: the page says so itself.
  }
}
