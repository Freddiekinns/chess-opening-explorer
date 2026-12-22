import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { applyAppStyles, loadFonts } from './lib/appStyles';
import { installErrorReporting } from './lib/errorReporting';
import { capturePrerender } from './lib/prerender';
import { preloadPage } from './pages';
import './styles/simplified.css';

installErrorReporting();

// Before createRoot discards it — see lib/prerender.ts.
capturePrerender();

// The page's chunk is already on its way (lib/routePreloads.ts). Waiting for it
// leaves the middleware's content on screen until the page can take its place,
// instead of clearing it for a spinner.
void preloadPage(window.location.pathname).then(async () => {
  await applyAppStyles();
  loadFonts();
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
});
