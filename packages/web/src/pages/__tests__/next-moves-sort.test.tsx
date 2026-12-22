/**
 * Next moves can be ranked by either side's win rate as well as by popularity,
 * on both the desktop and the phone layout.
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { trackEvent } from '../../lib/analytics';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

vi.mock('../../lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('react-chessboard', () => ({ Chessboard: () => null }));

let mobile = false;
vi.mock('../../hooks/useMediaQuery', () => ({ useIsMobile: () => mobile }));

const mockFetch = vi.fn();
global.fetch = mockFetch;

const italianFen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const ruyFen = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';

const opening = (fen: string) => ({
  ...mockOpeningDataSimple,
  name: fen === ruyFen ? 'Ruy Lopez' : 'Italian Game',
  eco: 'C50',
  moves: fen === ruyFen ? '1.e4 e5 2.Nf3 Nc6 3.Bb5' : '1.e4 e5 2.Nf3 Nc6 3.Bc4',
  fen,
});

const node = (move: string, games: number, whitePct: number, blackPct: number) => ({
  fen: `fen-${move}`,
  name: `Line ${move}`,
  eco: 'C50',
  move: `3...${move}`,
  moves: move,
  descendantCount: 1,
  gamesPlayed: games,
  hasChildren: false,
  stats: { games, whitePct, blackPct, drawPct: 100 - whitePct - blackPct },
});

const tree = (fen: string) => ({
  current: { ...node('Bc4', 9000, 50, 46), fen, move: '3. Bc4', name: opening(fen).name },
  ancestors: [],
  children: [node('Nf6', 5000, 50, 46), node('Bc5', 3000, 52, 44), node('d6', 1000, 48, 49)],
  siblings: [],
});

const respond = (data: unknown) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
  });

let navigate: NavigateFunction;
const GrabNavigate = () => {
  navigate = useNavigate();
  return null;
};

async function openPage() {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(italianFen)}`]}>
        <GrabNavigate />
        <Routes>
          <Route path="/opening/:fen" element={<OpeningDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
  await waitFor(() => expect(screen.getByText('Next moves')).toBeInTheDocument());
}

const moves = () =>
  screen
    .getAllByRole('link')
    .map((link) => /^3\.\.\.(\w+?)Line/.exec(link.textContent ?? '')?.[1])
    .filter(Boolean);

const sortBy = (label: string) => {
  fireEvent.click(screen.getByRole('button', { name: /^Sort / }));
  fireEvent.click(screen.getByRole('option', { name: label }));
};

beforeEach(() => {
  vi.clearAllMocks();
  mockFetch.mockImplementation((url: string) => {
    if (!url.includes('/api/openings/page/')) return respond({ success: true, data: [] });
    const fen = decodeURIComponent(url).includes(ruyFen) ? ruyFen : italianFen;
    return respond({
      success: true,
      data: {
        opening: opening(fen),
        stats: null,
        videos: [],
        courses: { courses: [], searchLinks: null },
        tree: tree(fen),
      },
    });
  });
});

describe.each([
  ['desktop', false],
  ['phone', true],
])('Sorting next moves (%s)', (_layout, isMobile) => {
  beforeEach(async () => {
    mobile = isMobile;
    await openPage();
  });

  test('starts with the most popular, and ranks by either win rate', () => {
    expect(moves()).toEqual(['Nf6', 'Bc5', 'd6']);
    sortBy('White win rate');
    expect(moves()).toEqual(['Bc5', 'Nf6', 'd6']);
    sortBy('Black win rate');
    expect(moves()).toEqual(['d6', 'Nf6', 'Bc5']);
    expect(trackEvent).toHaveBeenLastCalledWith('moves_sorted', { by: 'black' });
  });

  test('the choice stays when stepping to another opening', async () => {
    sortBy('White win rate');
    await act(async () => {
      navigate(`/opening/${encodeURIComponent(ruyFen)}`);
    });
    await waitFor(() => expect(screen.getAllByText('Ruy Lopez').length).toBeGreaterThan(0));
    expect(moves()).toEqual(['Bc5', 'Nf6', 'd6']);
  });
});
