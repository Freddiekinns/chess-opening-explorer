import { SEARCH_HINT } from '../../../lib/searchQuery';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom';

import SearchOverlay from '../SearchOverlay';
import { recordRecentOpening } from '../../../lib/recentOpenings';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => navigateMock };
});

function seedRepertoire(count: number) {
  const entries = Array.from({ length: count }, (_, i) => ({
    fen: `rep-fen-${i}`,
    name: `Repertoire Opening ${i}`,
    eco: 'C00',
    moves: '1. e4 e6',
    savedAt: count - i,
  }));
  localStorage.setItem('chess-repertoire', JSON.stringify(entries));
}

function renderOverlay(open = true, onClose = vi.fn()) {
  return {
    onClose,
    ...render(
      <MemoryRouter>
        <SearchOverlay open={open} onClose={onClose} />
      </MemoryRouter>
    ),
  };
}

beforeEach(() => {
  localStorage.clear();
  navigateMock.mockReset();
  vi.unstubAllGlobals();
});

describe('SearchOverlay', () => {
  test('renders nothing while closed', () => {
    const { container } = renderOverlay(false);
    expect(container.firstChild).toBeNull();
  });

  test('empty state shows recents, repertoire (capped at 5) and Surprise me', () => {
    recordRecentOpening({ fen: 'rec-1', name: 'Caro-Kann Defence', eco: 'B12', moves: '1. e4 c6' });
    seedRepertoire(7);
    renderOverlay();

    expect(screen.getByText('Recent')).toBeInTheDocument();
    expect(screen.getByText('Caro-Kann Defence')).toBeInTheDocument();
    expect(screen.getByText('Your repertoire')).toBeInTheDocument();
    expect(screen.getAllByText(/Repertoire Opening/)).toHaveLength(5);
    expect(screen.getByRole('button', { name: /Surprise me/ })).toBeInTheDocument();
  });

  test('hides empty sections when there is nothing to show', () => {
    renderOverlay();
    expect(screen.queryByText('Recent')).not.toBeInTheDocument();
    expect(screen.queryByText('Your repertoire')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Surprise me/ })).toBeInTheDocument();
  });

  test('tapping a repertoire row navigates to the opening and closes', async () => {
    const user = userEvent.setup();
    seedRepertoire(1);
    const { onClose } = renderOverlay();

    await user.click(screen.getByRole('button', { name: /Repertoire Opening 0/ }));
    expect(navigateMock).toHaveBeenCalledWith(
      `/opening/${encodeURIComponent('rep-fen-0')}`,
      expect.anything()
    );
    expect(onClose).toHaveBeenCalled();
  });

  test('Enter opens the first result', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ fen: 'res-fen', name: 'Alekhine Defense', eco: 'B02', moves: '1. e4 Nf6' }],
        }),
      }))
    );
    const { onClose } = renderOverlay();
    const input = screen.getByPlaceholderText(SEARCH_HINT);
    await user.type(input, '{Enter}');
    expect(onClose).not.toHaveBeenCalled();
    await user.type(input, 'al');
    await screen.findByText('Alekhine Defense');
    await user.type(input, '{Enter}');
    expect(navigateMock).toHaveBeenCalledWith(
      `/opening/${encodeURIComponent('res-fen')}`,
      expect.anything()
    );
    expect(onClose).toHaveBeenCalled();
  });

  test('typing two characters fetches and lists results', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ fen: 'res-fen', name: 'Alekhine Defense', eco: 'B02', moves: '1. e4 Nf6' }],
        }),
      }))
    );
    renderOverlay();

    await user.type(screen.getByPlaceholderText(SEARCH_HINT), 'al');
    await waitFor(() => expect(screen.getByText('Alekhine Defense')).toBeInTheDocument());
    // Empty-state sections give way to results...
    expect(screen.queryByText('Recent')).not.toBeInTheDocument();
    // ...but the way out of a search that is not working stays put.
    expect(screen.getByRole('button', { name: /Surprise me/ })).toBeInTheDocument();
    // No count line — the openings appearing are the feedback.
    expect(screen.queryByText(/opening[s]? match(es)?$/i)).not.toBeInTheDocument();
  });

  test('marks a result that is already in the repertoire', async () => {
    const user = userEvent.setup();
    seedRepertoire(1);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          data: [
            { fen: 'rep-fen-0', name: 'Repertoire Opening 0', eco: 'C00', moves: '1. e4 e6' },
            { fen: 'other-fen', name: 'French Defence', eco: 'C01', moves: '1. e4 e6 2. d4' },
          ],
        }),
      }))
    );
    renderOverlay();

    await user.type(screen.getByPlaceholderText(SEARCH_HINT), 'fr');
    // Waiting on the marker, not on the row: the locally held index draws
    // matching openings on the keystroke, so "French Defence" is on screen
    // before the server's list — which is the one carrying the repertoire
    // opening that "fr" does not match — has replaced it.
    await waitFor(() => expect(screen.getAllByText('Saved')).toHaveLength(1));
    expect(screen.getByRole('button', { name: /Repertoire Opening 0/ })).toHaveTextContent('Saved');
  });

  test('Enter waits for the query in the box, not the list the last one left', async () => {
    const user = userEvent.setup();
    const found: Record<string, object> = {
      al: { fen: 'old-fen', name: 'Alekhine Defense', eco: 'B02', moves: '1. e4 Nf6' },
      alxq: { fen: 'new-fen', name: 'Rare Line', eco: 'A00', moves: '1. a3' },
    };
    let answer = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const q = new URL(url, 'http://x').searchParams.get('q');
        if (q === 'alxq') await new Promise<void>((resolve) => (answer = resolve));
        return { ok: true, json: async () => ({ success: true, data: q ? [found[q]] : [] }) };
      })
    );
    renderOverlay();
    const box = screen.getByPlaceholderText(SEARCH_HINT);
    await user.type(box, 'al');
    await screen.findByText('Alekhine Defense');
    await user.type(box, 'xq{Enter}');
    expect(navigateMock).not.toHaveBeenCalled();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.stringContaining('q=alxq')));
    await act(async () => answer());
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith('/opening/new-fen', expect.anything())
    );
    expect(navigateMock).toHaveBeenCalledOnce();
  });

  test('shows the no-results hint when the search comes back empty', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => ({ success: true, data: [] }) }))
    );
    renderOverlay();

    await user.type(screen.getByPlaceholderText(SEARCH_HINT), 'zzzz');
    await waitFor(() =>
      expect(screen.getByText('No openings match your search')).toBeInTheDocument()
    );
    expect(screen.getByText(/Try an ECO code/)).toBeInTheDocument();
  });

  test('closes when a tab or Back leaves the page, even for another line on it', async () => {
    const onClose = vi.fn();
    const router = createMemoryRouter(
      [{ path: '/', element: <SearchOverlay open onClose={onClose} /> }],
      { initialEntries: ['/#e4-c5-black'] }
    );
    render(<RouterProvider router={router} />);
    expect(onClose).not.toHaveBeenCalled();
    await act(() => router.navigate('/'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('Cancel and Escape both close the overlay', async () => {
    const user = userEvent.setup();
    const { onClose } = renderOverlay();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
