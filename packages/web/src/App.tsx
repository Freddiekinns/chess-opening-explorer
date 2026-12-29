import { Suspense, useEffect } from 'react';
import type { ReactElement } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { STATIC_ROUTES, type StaticRoute } from './lib/siteConfig';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import TopBar from './components/layout/TopBar';
import BottomTabBar from './components/layout/BottomTabBar';
import { Footer } from './components/layout/Footer';
import { AppErrorBoundary } from './components/shared/AppErrorBoundary';
import { trackEvent, withoutUsernameInUrl } from './lib/analytics';
import type { LineState } from './hooks/useBoardLine';
import { isExplorerStep } from './lib/openingBook';
import { AnalyseGamesPage, LandingPage, OpeningDetailPage, RepertoirePage } from './pages';

/** SPA navigation keeps the previous page's scroll offset — reset to the top
 *  whenever the route changes so every page opens at its heading. */
export const ScrollToTop = () => {
  const { pathname, state } = useLocation();
  const explorerStep = isExplorerStep(state);
  useEffect(() => {
    if (!explorerStep) window.scrollTo(0, 0);
  }, [pathname, explorerStep]);
  return null;
};

/** Mirrors the index.html splash so route transitions don't flash a bare page. */
const RouteFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
    <div className="loading-spinner" />
  </div>
);

/** Keyed by StaticRoute, so a route added to one and not the other does not
 *  compile. The catch-all and the opening route are not static pages and are
 *  declared separately below. */
const STATIC_ROUTE_ELEMENTS: Record<StaticRoute, ReactElement> = {
  '/': <LandingPage />,
  '/analyse': <AnalyseGamesPage />,
  '/repertoire': <RepertoirePage />,
};

function App() {
  // PostHog's slim build cannot see SPA navigation, so the router reports it.
  const { pathname, key, state } = useLocation();
  // Stepping back through a line on the board changes the address, a page at a
  // time, but nobody has gone anywhere.
  const scrubbing = (state as LineState | null)?.scrub === true;
  useEffect(() => {
    if (!scrubbing) trackEvent('$pageview');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- how it got here, not a reason
  }, [pathname]);

  return (
    <div className="app">
      <ScrollToTop />
      <TopBar />
      <main className="app-content">
        <AppErrorBoundary resetKey={key}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {STATIC_ROUTES.map((path) => (
                <Route key={path} path={path} element={STATIC_ROUTE_ELEMENTS[path]} />
              ))}
              <Route path="/opening/:fen" element={<OpeningDetailPage />} />
              <Route path="*" element={<LandingPage />} />
            </Routes>
          </Suspense>
        </AppErrorBoundary>
      </main>
      <Footer />
      <BottomTabBar />
      <Analytics beforeSend={withoutUsernameInUrl} />
      <SpeedInsights beforeSend={withoutUsernameInUrl} />
    </div>
  );
}

export default App;
