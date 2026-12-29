/**
 * @fileoverview The rendered <title> must be the one the middleware wrote.
 *
 * 2,071 pages share a name with another page, so the middleware adds the
 * line that reaches them ("King's Pawn Game: 1. e4 e5 (C20)"). React 19 hoists
 * the page's own <title> into <head> beside the middleware's rather than
 * replacing it, and the first one wins — so a page that leaves the moves out
 * hands Googlebot's rendered DOM the bare name, and 1,853 pages end up with a
 * title another page also has.
 */

import { render, waitFor } from '@testing-library/react';
import { createRequire } from 'node:module';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, afterAll, beforeAll } from 'vitest';
import BoardHomePage from '../BoardHomePage';
import { openingPath } from '../../lib/boardLine';

const require = createRequire(import.meta.url);
const ECOService = require('../../../../api/src/services/eco-service.js');
const PositionService = require('../../../../api/src/services/position-service.js');
const positions = new PositionService(new ECOService());

beforeAll(() => {
  positions.pageIndex();
  window.scrollTo = vi.fn();
  vi.stubGlobal('fetch', async (url: string) => {
    if (!url.includes('/position/')) return { ok: false, json: async () => ({ success: false }) };
    const key = decodeURIComponent(url.split('/position/')[1]);
    return { ok: true, json: async () => ({ success: true, data: positions.lookup(key) }) };
  });
});
afterAll(() => vi.unstubAllGlobals());

const visit = (fen: string) =>
  render(
    <MemoryRouter initialEntries={[openingPath(fen)]}>
      <Routes>
        <Route path="/opening/:fen" element={<BoardHomePage />} />
      </Routes>
    </MemoryRouter>
  );
const titles = () => [...document.querySelectorAll('title')].map((t) => t.textContent);

describe('An opening page’s title', () => {
  test('names the line when another page shares the opening name', async () => {
    visit('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');
    await waitFor(() =>
      expect(titles()).toContain("King's Pawn Game: 1. e4 e5 (C20) — Opening Book")
    );
    expect(titles()).not.toContain("King's Pawn Game (C20) — Opening Book");
  });

  test('leaves a name no other page has alone', async () => {
    visit('rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 1 1');
    await waitFor(() => expect(titles()).toContain('Amar Opening (A00) — Opening Book'));
  });
});
