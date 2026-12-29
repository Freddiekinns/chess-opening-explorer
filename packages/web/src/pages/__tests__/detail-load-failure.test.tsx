/**
 * @fileoverview A page that failed to load is not a page that does not exist.
 *
 * The middleware pre-renders every opening's content into #root, and React
 * replaces it on mount. When the one fetch behind it failed for any reason — a
 * cold-start timeout, a 5xx, or Googlebot's renderer declining the request —
 * the page used to render "Opening not found" over that content, which is what
 * Search Console's soft-404 classifier reads. Only an answer that the position
 * has no opening means there is no such page.
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createRequire } from 'node:module';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import BoardHomePage from '../BoardHomePage';
import { openingPath } from '../../lib/boardLine';
import { capturePrerender } from '../../lib/prerender';

const require = createRequire(import.meta.url);
const ECOService = require('../../../../api/src/services/eco-service.js');
const PositionService = require('../../../../api/src/services/position-service.js');
const positions = new PositionService(new ECOService());

const ITALIAN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const SPANISH = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const FRENCH = 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

const respond = (status: number, body: unknown) =>
  Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(body) });
const found = (fen: string) =>
  respond(200, { success: true, data: positions.lookup(fen.split(' ').slice(0, 4).join(' ')) });

const mockFetch = vi.fn();

/** Routes every call; `position` decides what the page's own request gets. */
const withPosition = (position: () => Promise<unknown>) =>
  mockFetch.mockImplementation((url: string) =>
    url.includes('/api/openings/position/') ? position() : respond(503, { success: false })
  );
const positionCalls = () =>
  mockFetch.mock.calls.filter(([url]) => String(url).includes('/api/openings/position/')).length;

const renderPage = (fen = ITALIAN) =>
  render(
    <MemoryRouter initialEntries={[openingPath(fen)]}>
      <Routes>
        <Route path="/opening/:fen" element={<BoardHomePage />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal('fetch', mockFetch);
  window.scrollTo = vi.fn();
  capturePrerender(); // Nothing is in #root, so nothing is kept.
});
afterEach(() => vi.unstubAllGlobals());

describe('An opening page when the load fails', () => {
  test('a position with no opening says the opening was not found', async () => {
    const key = '8/8/8/8/8/k7/8/K7 w - -';
    withPosition(() =>
      respond(200, { success: true, data: { key, opening: null, bands: null, named: {} } })
    );
    renderPage(`${key} 0 1`);
    expect(await screen.findByRole('heading', { name: 'Opening not found' })).toBeInTheDocument();
  });

  test.each([
    ['a server error', () => respond(500, { success: false, error: 'boom' })],
    ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('%s does not claim the opening is missing', async (_, answer) => {
    withPosition(answer);
    renderPage();
    expect(await screen.findByText(/This position didn’t load/)).toBeInTheDocument();
    expect(screen.queryByText(/not found/i)).not.toBeInTheDocument();
  });

  test('Try again refetches and shows the opening', async () => {
    let attempts = 0;
    withPosition(() => (++attempts === 1 ? respond(500, { success: false }) : found(FRENCH)));
    renderPage(FRENCH);
    const before = positionCalls();
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    // The heading is drawn again once the rest of the opening is under it.
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: /French Defense/ })).toBeInTheDocument()
    );
    expect(positionCalls()).toBeGreaterThan(before);
  });
});

/*
 * Fixing the wording was not enough: 86 real pages were still soft 404s after
 * it shipped, recrawled since. createRoot throws the middleware's content away
 * on mount, so until the fetch answers the crawler's rendered DOM holds
 * "Loading…" and nothing else — and a failed fetch leaves an error message.
 * Either is a thin page. The first page of a visit keeps what the middleware
 * drew until the real page replaces it.
 */
describe('An opening page before it has loaded', () => {
  const PRE = 'A classical opening the middleware described';

  const prerenderAt = (at: string, root = `<main><h1>Italian Game</h1><p>${PRE}</p></main>`) => {
    window.history.replaceState({}, '', at);
    document.body.innerHTML = `<div id="root">${root}</div>`;
    capturePrerender();
    document.body.innerHTML = '';
  };
  afterEach(() => window.history.replaceState({}, '', '/'));

  test('keeps the pre-rendered opening on screen while the page loads', () => {
    prerenderAt(openingPath(ITALIAN));
    withPosition(() => new Promise(() => {}));
    const { unmount } = renderPage();
    expect(screen.getByText(PRE)).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    unmount();
  });

  test('keeps the pre-rendered opening under the message', async () => {
    prerenderAt(openingPath(SPANISH));
    withPosition(() => respond(500, { success: false }));
    renderPage(SPANISH);
    expect(
      await screen.findByRole('heading', { name: 'This opening didn’t load' })
    ).toBeInTheDocument();
    expect(screen.getByText(PRE)).toBeInTheDocument();
  });

  test("never shows another page's pre-render", async () => {
    prerenderAt('/opening/some-other-position');
    window.history.replaceState({}, '', openingPath(SPANISH));
    withPosition(() => respond(500, { success: false }));
    renderPage(SPANISH);
    expect(await screen.findByText(/This position didn’t load/)).toBeInTheDocument();
    expect(screen.queryByText(PRE)).not.toBeInTheDocument();
  });

  // Where the middleware drew nothing (no seo-lookup entry, a failed shard, or
  // dev), #root still holds index.html's spinner. That is not content: kept,
  // it sat at full height under the error message and never stopped.
  test("does not mistake index.html's spinner for a pre-render", async () => {
    prerenderAt(openingPath(SPANISH), '<div><div class="loading-spinner"></div></div>');
    withPosition(() => respond(500, { success: false }));
    const { container } = renderPage(SPANISH);
    expect(await screen.findByText(/This position didn’t load/)).toBeInTheDocument();
    expect(container.querySelector('.loading-spinner')).toBeNull();
  });
});
