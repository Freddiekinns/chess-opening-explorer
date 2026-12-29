import { loadFirstBrowse } from '../lib/firstBrowse';
import { positionKey } from '../lib/boardLine';
import { pageComponent } from '../lib/pageComponent';
import { routeFor, type PreloadRoute } from '../lib/routePreloads';

// Route-level code splitting: each page loads on demand.

/** The home page and every opening: one component, so that playing into an
 *  opening, or going Back from one, keeps the board and the home page mounted. */
export const BoardHomePage = pageComponent(() => import('./BoardHomePage'));
export const AnalyseGamesPage = pageComponent(() => import('./AnalyseGamesPage'));
export const RepertoirePage = pageComponent(() => import('./RepertoirePage'));

const PAGES = {
  landing: BoardHomePage,
  analyse: AnalyseGamesPage,
  repertoire: RepertoirePage,
  opening: BoardHomePage,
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
    const key = positionKey(decodeURIComponent(pathname.slice('/opening/'.length)));
    return import('../lib/boardPosition')
      .then(({ fetchPosition }) => fetchPosition(key))
      .catch(() => null); // The page asks again, and says so if it can't have it.
  } catch {
    return null; // Malformed encoding: the page says so itself.
  }
}
