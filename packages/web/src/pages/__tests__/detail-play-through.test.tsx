/**
 * @fileoverview The play-through is what Practice opens since its switch went
 * on, and it opens as a history entry: the phone's Back button closes it
 * instead of leaving the page.
 */

import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

const mockFetch = vi.fn();
global.fetch = mockFetch;

const opening = {
  ...mockOpeningDataSimple,
  name: 'Italian Game',
  eco: 'C50',
  moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
};

const respond = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

let navigate: NavigateFunction;
const GrabNavigate = () => {
  navigate = useNavigate();
  return null;
};

const renderPage = async (search: string) => {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(opening.fen)}${search}`]}>
        <GrabNavigate />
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

describe('Practice and the play-through flag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  test('with the switch on, Practice opens the play-through without the flag', async () => {
    await renderPage('');
    await pressPractice();
    // The play-through is lazy, and this is the first test to open it: wait for its chunk.
    expect(
      await screen.findByRole('region', { name: /Practise Italian Game/ })
    ).toBeInTheDocument();
  });

  // Owner, 2026-12-12: on the first open after the page loads, the board blanked
  // for ~300 ms. The lazy component suspended on its first render, though its
  // chunk had already loaded, and its fallback was nothing.
  // First of the tests that open it, so no earlier test has loaded it yet.
  test('the first open swaps the board for practice in one render, never a blank', async () => {
    await renderPage('?lab=playthrough');
    await act(async () => {
      await import('../../components/detail/PlayThrough');
    });
    act(() => {
      screen.getAllByRole('button', { name: /Practice/ })[0].click();
    });
    expect(screen.getByRole('region', { name: /Practise Italian Game/ })).toBeInTheDocument();
  });

  test('with the flag, Practice opens the play-through and Back closes it on the page', async () => {
    await renderPage('?lab=playthrough');
    await pressPractice();
    // The play-through is lazy: wait for its chunk rather than assume it has loaded.
    expect(
      await screen.findByRole('region', { name: /Practise Italian Game/ })
    ).toBeInTheDocument();
    await act(async () => {
      navigate(-1);
    });
    expect(screen.queryByRole('region', { name: /Practise/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Practice/ }).length).toBeGreaterThan(0);
  });

  // Cold tester (round 2, night 1): closing dropped keyboard focus to the body.
  test('closing the play-through gives focus back to Practice', async () => {
    await renderPage('?lab=playthrough');
    await pressPractice();
    await act(async () => {
      navigate(-1);
    });
    expect(document.activeElement?.textContent).toContain('Practice');
  });

  // Cold tester (round 2, night 1): reopening after Back forgot "Play as Black".
  test('reopening after Back keeps the side the learner switched to', async () => {
    await renderPage('?lab=playthrough');
    await pressPractice();
    const toBlack = await screen.findByRole('button', { name: /Play as Black instead/ });
    await act(async () => {
      toBlack.click();
    });
    await act(async () => {
      navigate(-1);
    });
    await pressPractice();
    expect(
      await screen.findByRole('button', { name: /Play as White instead/ })
    ).toBeInTheDocument();
  });

  // Owner feedback (#249, 2026-12-11): on desktop the page under the board
  // steps aside while practising, as it already does on a phone.
  test('the plans under the board step aside while practising, and come back after', async () => {
    Object.assign(opening, { common_plans: ['Castle kingside'] });
    try {
      await renderPage('?lab=playthrough');
      expect(screen.getByRole('heading', { name: 'Common plans' })).toBeInTheDocument();
      await pressPractice();
      await screen.findByRole('region', { name: /Practise Italian Game/ });
      expect(screen.queryByRole('heading', { name: 'Common plans' })).not.toBeInTheDocument();
      await act(async () => {
        navigate(-1);
      });
      expect(screen.getByRole('heading', { name: 'Common plans' })).toBeInTheDocument();
    } finally {
      delete (opening as { common_plans?: string[] }).common_plans;
    }
  });

  // Going on into the next line starts Watch where the last one ended; pressing
  // Practice again on that page starts from the first move.
  test('practice opened from the button starts at the first move, whatever came before', async () => {
    await renderPage('?lab=lineend');
    await act(async () => {
      navigate(`/opening/${encodeURIComponent(opening.fen)}?lab=lineend`, {
        replace: true,
        state: { playThrough: true, playThroughFrom: 2 },
      });
    });
    expect(await screen.findByText(/Going on into the/)).toBeInTheDocument();
    await act(async () => {
      screen.getByRole('button', { name: 'Close practice' }).click();
    });
    await pressPractice();
    expect(await screen.findByRole('button', { name: 'Watch the line' })).toBeInTheDocument();
  });
});
