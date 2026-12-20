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
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

const mockFetch = vi.fn();
global.fetch = mockFetch;

const respond = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

const renderWith = (opening: Record<string, unknown>) => {
  mockFetch.mockImplementation((url: string) => {
    if (url.includes('/sounds/')) {
      return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) });
    }
    if (url.includes('/api/openings/page/')) {
      return respond({
        success: true,
        data: {
          opening,
          stats: null,
          videos: [],
          courses: { courses: [], searchLinks: null },
          tree: null,
        },
      });
    }
    return respond({ success: true, data: [] });
  });

  return render(
    <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(String(opening.fen))}`]}>
      <Routes>
        <Route path="/opening/:fen" element={<OpeningDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
};

const titles = () => [...document.querySelectorAll('title')].map((t) => t.textContent);

describe('Opening detail page title', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('names the line when another page shares the opening name', async () => {
    renderWith({
      ...mockOpeningDataSimple,
      name: "King's Pawn Game",
      eco: 'C20',
      moves: '1. e4 e5',
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
      shares_name: true,
    });

    await waitFor(() =>
      expect(titles()).toContain("King's Pawn Game: 1. e4 e5 (C20) — Opening Book")
    );
    expect(titles()).not.toContain("King's Pawn Game (C20) — Opening Book");
  });

  test('leaves a name no other page has alone', async () => {
    renderWith({
      ...mockOpeningDataSimple,
      name: 'Amar Opening',
      eco: 'A00',
      moves: '1. Nh3',
      fen: 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 1 1',
    });

    await waitFor(() => expect(titles()).toContain('Amar Opening (A00) — Opening Book'));
  });
});
