/**
 * @fileoverview Practice before, or without, the play-through's chunk.
 *
 * The play-through is its own chunk, fetched after the page renders. Until it
 * is in hand the page must stay whole, and if it never comes (an old tab asking
 * for a chunk a deploy replaced) Practice must still practise rather than
 * clear the page and show nothing (code review of #263).
 */

import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

const mockFetch = vi.fn();
global.fetch = mockFetch;

const CHUNK = '../../components/detail/PlayThrough';

const opening = {
  ...mockOpeningDataSimple,
  name: 'Italian Game',
  eco: 'C50',
  moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  common_plans: ['Castle kingside'],
};

const respond = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

// A fresh page module each time, so its cached chunk is the one this test mocks.
const renderPage = async () => {
  const { default: OpeningDetailPage } = await import('../OpeningDetailPage');
  await act(async () => {
    render(
      <MemoryRouter
        initialEntries={[`/opening/${encodeURIComponent(opening.fen)}?lab=playthrough`]}
      >
        <Routes>
          <Route path="/opening/:fen" element={<OpeningDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
  await screen.findAllByRole('button', { name: /Practice/ });
};

const pressPractice = async () => {
  await act(async () => {
    screen.getAllByRole('button', { name: /Practice/ })[0].click();
  });
};

describe('Practice without the play-through chunk', () => {
  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('/sounds/')) {
        return Promise.resolve({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
        });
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
  });

  afterEach(() => {
    vi.doUnmock(CHUNK);
  });

  test('pressed before the chunk arrives, the page keeps its content', async () => {
    vi.doMock(CHUNK, () => new Promise(() => {}));
    await renderPage();
    await pressPractice();
    expect(screen.getByRole('heading', { name: 'Common plans' })).toBeInTheDocument();
  });

  test('when the chunk fails to load, Practice is the old practice mode', async () => {
    vi.doMock(CHUNK, () => {
      throw new Error('Failed to fetch dynamically imported module');
    });
    await renderPage();
    await pressPractice();
    expect(screen.getAllByRole('button', { name: 'Exit' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('region', { name: /Practise/ })).not.toBeInTheDocument();
  });
});
