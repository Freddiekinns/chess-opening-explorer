/**
 * The board only turned when you practised as Black, so someone studying a
 * Black repertoire couldn't see the position from their own side (#232).
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { trackEvent } from '../../lib/analytics';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

vi.mock('../../lib/analytics', () => ({ trackEvent: vi.fn() }));

// The old practice mode is what Practice opens with the play-through's switch
// off; the play-through is opened here with its `?lab=` flag instead.
vi.mock('../../lib/playThroughSwitch', () => ({ PLAY_THROUGH_ON: false }));

vi.mock('react-chessboard', () => ({
  Chessboard: ({ options }: { options: { id?: string; boardOrientation?: string } }) => (
    <div
      data-testid={options.id === 'plans-diagram' ? 'diagram' : 'board'}
      data-orientation={options.boardOrientation ?? 'white'}
    />
  ),
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

const italian = {
  ...mockOpeningDataSimple,
  name: 'Italian Game',
  eco: 'C50',
  moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  common_plans: ['White plays c3 and d4 to build a centre.'],
};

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

async function openPage(search = '') {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(italian.fen)}${search}`]}>
        <GrabNavigate />
        <Routes>
          <Route path="/opening/:fen" element={<OpeningDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
  await waitFor(() => expect(screen.getByText('Italian Game')).toBeInTheDocument());
}

const board = () => screen.getByTestId('board');
const flipButton = () => screen.getByRole('button', { name: 'Flip board' });

beforeEach(() => {
  vi.clearAllMocks();
  mockFetch.mockImplementation((url: string) =>
    url.includes('/api/openings/page/')
      ? respond({
          success: true,
          data: {
            opening: italian,
            stats: null,
            videos: [],
            courses: { courses: [], searchLinks: null },
            tree: null,
          },
        })
      : respond({ success: true, data: [] })
  );
});

describe('Flip board', () => {
  test('turns the board and the plans diagram to Black and back', async () => {
    await openPage();
    expect(board()).toHaveAttribute('data-orientation', 'white');
    expect(screen.getByTestId('diagram')).toHaveAttribute('data-orientation', 'white');
    expect(flipButton()).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(flipButton());
    expect(board()).toHaveAttribute('data-orientation', 'black');
    expect(screen.getByTestId('diagram')).toHaveAttribute('data-orientation', 'black');
    expect(flipButton()).toHaveAttribute('aria-pressed', 'true');
    expect(trackEvent).toHaveBeenCalledWith('board_flipped', { to: 'black' });

    fireEvent.click(flipButton());
    expect(board()).toHaveAttribute('data-orientation', 'white');
    expect(trackEvent).toHaveBeenLastCalledWith('board_flipped', { to: 'white' });
  });

  test("Practice's colour wins while practising, and leaving it restores the flip", async () => {
    await openPage();
    fireEvent.click(flipButton());

    fireEvent.click(screen.getByText('Practice'));
    await waitFor(() => expect(screen.getByText('Playing as:')).toBeInTheDocument());
    // Practice starts as White, whatever the flip.
    expect(board()).toHaveAttribute('data-orientation', 'white');

    fireEvent.click(screen.getAllByRole('button', { name: 'Black' })[0]);
    expect(board()).toHaveAttribute('data-orientation', 'black');

    fireEvent.click(screen.getAllByText('Exit')[0]);
    await waitFor(() => expect(screen.queryByText('Playing as:')).not.toBeInTheDocument());
    expect(board()).toHaveAttribute('data-orientation', 'black');
    expect(flipButton()).toHaveAttribute('aria-pressed', 'true');
  });

  test('practising as Black orients the board to Black when not flipped', async () => {
    await openPage();
    fireEvent.click(screen.getByText('Practice'));
    await waitFor(() => expect(screen.getByText('Playing as:')).toBeInTheDocument());
    fireEvent.click(screen.getAllByRole('button', { name: 'Black' })[0]);
    expect(board()).toHaveAttribute('data-orientation', 'black');
  });

  test('the play-through keeps its own side, and closing it restores the flip', async () => {
    await openPage('?lab=playthrough');
    fireEvent.click(flipButton());

    fireEvent.click(screen.getByText('Practice'));
    // The play-through is lazy: wait for its chunk.
    await screen.findByRole('region', { name: /Practise Italian Game/ });
    expect(screen.queryByRole('button', { name: 'Flip board' })).not.toBeInTheDocument();
    expect(board()).toHaveAttribute('data-orientation', 'white');

    await act(async () => {
      navigate(-1);
    });
    expect(screen.queryByRole('region', { name: /Practise/ })).not.toBeInTheDocument();
    expect(board()).toHaveAttribute('data-orientation', 'black');
    expect(flipButton()).toHaveAttribute('aria-pressed', 'true');
  });
});
