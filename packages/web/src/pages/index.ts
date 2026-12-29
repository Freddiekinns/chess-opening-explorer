import { loadFirstBrowse } from '../lib/firstBrowse';
import { positionKey } from '../lib/boardLine';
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
// The same component as the home page where the board is on, so that playing into
// an opening, or going Back from one, keeps the board and the home page mounted.
export const OpeningDetailPage =
  __HOME_BOARD__ && homeBoard ? LandingPage : pageComponent(() => import('./OpeningDetailPage'));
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
    const fen = decodeURIComponent(pathname.slice('/opening/'.length));
    if (__HOME_BOARD__ && homeBoard) {
      return import('../lib/boardPosition')
        .then(({ fetchPosition }) => fetchPosition(positionKey(fen)))
        .catch(() => null); // The page asks again, and says so if it can't have it.
    }
    return prefetchOpeningPage(fen);
  } catch {
    return null; // Malformed encoding: the page says so itself.
  }
}
