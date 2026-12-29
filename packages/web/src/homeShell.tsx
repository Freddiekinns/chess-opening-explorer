import { renderToString } from 'react-dom/server.edge';
import { StaticRouter } from 'react-router-dom';
import BottomTabBar from './components/layout/BottomTabBar';
import TopBar from './components/layout/TopBar';
import BoardHomePage from './pages/BoardHomePage';

/**
 * The home page as a new visitor's first screen, drawn at build time by
 * vite-plugins/homeShell.ts. Never part of the app: React draws the same thing
 * over it when it starts.
 */
export function render(): string {
  return (
    renderToString(
      <StaticRouter location="/">
        <div className="app">
          <TopBar />
          <main className="app-content">
            <BoardHomePage />
          </main>
          <BottomTabBar />
        </div>
      </StaticRouter>
    )
      // The page's own head tags, which index.html already has.
      .replace(/<title>[^<]*<\/title>|<meta [^>]*>|<link [^>]*>/g, '')
  );
}
