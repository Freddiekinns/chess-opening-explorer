/**
 * Pointing at a next move draws it on the page's board, so a reader can see
 * where the piece goes without leaving the page.
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

vi.mock('../../lib/analytics', () => ({ trackEvent: vi.fn() }));

interface BoardOptions {
  id?: string;
  position?: string;
  arrows?: { startSquare: string; endSquare: string }[];
}

let board: BoardOptions = {};
vi.mock('react-chessboard', () => ({
  Chessboard: ({ options }: { options: BoardOptions }) => {
    if (options.id !== 'plans-diagram') board = options;
    return null;
  },
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

const italian = {
  ...mockOpeningDataSimple,
  name: 'Italian Game',
  eco: 'C50',
  moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
};
const afterNf6 = 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';

const node = (name: string, move: string, fen: string) => ({
  fen,
  name,
  eco: 'C50',
  move,
  moves: move,
  descendantCount: 1,
  gamesPlayed: 100,
  hasChildren: false,
});

const tree = {
  current: node('Italian Game', '3. Bc4', italian.fen),
  ancestors: [],
  children: [node('Two Knights Defense', '3...Nf6', afterNf6)],
  siblings: [node('Ruy Lopez', '3. Bb5', 'ruy-fen')],
};

const respond = (data: unknown) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
  });

const drawn = () => (board.arrows ?? []).map((a) => a.startSquare + a.endSquare);
const placement = () => board.position?.split(' ')[0];
const finalPlacement = italian.fen.split(' ')[0];

beforeEach(async () => {
  board = {};
  mockFetch.mockImplementation((url: string) =>
    url.includes('/api/openings/page/')
      ? respond({
          success: true,
          data: {
            opening: italian,
            stats: null,
            videos: [],
            courses: { courses: [], searchLinks: null },
            tree,
          },
        })
      : respond({ success: true, data: [] })
  );
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(italian.fen)}`]}>
        <Routes>
          <Route path="/opening/:fen" element={<OpeningDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
  await waitFor(() => expect(screen.getByText('Next moves')).toBeInTheDocument());
});

const nextMove = () => screen.getByRole('link', { name: /Two Knights Defense/ });

describe('Next move preview', () => {
  test('hovering a next move draws its arrow, and leaving clears it', () => {
    expect(drawn()).toEqual([]);
    fireEvent.mouseEnter(nextMove());
    expect(drawn()).toEqual(['g8f6']);
    fireEvent.mouseLeave(nextMove());
    expect(drawn()).toEqual([]);
  });

  test('keyboard focus does the same', () => {
    fireEvent.focus(nextMove());
    expect(drawn()).toEqual(['g8f6']);
    fireEvent.blur(nextMove());
    expect(drawn()).toEqual([]);
  });

  test('a board stepped back shows the position the move is played from, then returns', () => {
    fireEvent.click(screen.getByText('Start'));
    const start = placement();
    expect(start).not.toBe(finalPlacement);

    fireEvent.mouseEnter(nextMove());
    expect(placement()).toBe(finalPlacement);
    expect(drawn()).toEqual(['g8f6']);

    fireEvent.mouseLeave(nextMove());
    expect(placement()).toBe(start);
  });

  test('an alternative draws nothing: it is not played from this position', () => {
    fireEvent.click(screen.getByRole('button', { name: /^Instead of/ }));
    fireEvent.mouseEnter(screen.getByRole('link', { name: /Ruy Lopez/ }));
    expect(drawn()).toEqual([]);
  });
});
