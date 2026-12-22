import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { installErrorReporting } from './lib/errorReporting';
import { capturePrerender } from './lib/prerender';
import './styles/simplified.css';

installErrorReporting();

// Before createRoot discards it — see lib/prerender.ts.
capturePrerender();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
