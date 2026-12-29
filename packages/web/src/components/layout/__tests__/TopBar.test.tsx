import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import TopBar from '../TopBar';
import { SEARCH_HINT } from '../../../lib/searchQuery';
import BottomTabBar from '../BottomTabBar';

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
});

const stubSearch = (data: { fen: string; name: string; eco: string; moves: string }[]) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ success: true, data, totalResults: data.length }),
    }))
  );

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <TopBar />
    </MemoryRouter>
  );

describe('TopBar logo', () => {
  it('draws the mark without changing the link name', () => {
    renderAt('/');

    const home = screen.getByRole('link', { name: 'Opening Book' });
    expect(home.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('TopBar search', () => {
  it('is available on Discover', () => {
    renderAt('/');

    expect(screen.getByPlaceholderText('Find an opening')).toBeInTheDocument();
  });

  it('is available on Analyse', () => {
    renderAt('/analyse');

    expect(screen.getByPlaceholderText('Search openings...')).toBeInTheDocument();
  });

  it('is available on a detail page', () => {
    renderAt('/opening/abc');

    expect(screen.getByPlaceholderText('Find an opening')).toBeInTheDocument();
  });

  it('no longer carries Surprise me as a bar button', () => {
    renderAt('/opening/abc');

    expect(screen.queryByRole('button', { name: 'Surprise me!' })).not.toBeInTheDocument();
  });

  it('shows the hub before any typing, so the field is useful on focus', () => {
    localStorage.setItem(
      'chess-repertoire',
      JSON.stringify([
        { fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5', savedAt: 1 },
      ])
    );
    renderAt('/');

    fireEvent.focus(screen.getByPlaceholderText('Find an opening'));

    expect(screen.getByText('Your repertoire')).toBeInTheDocument();
    expect(screen.getByText('Sicilian Defence')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /surprise me/i })).toBeInTheDocument();
  });

  it('keeps focus on the field when the hub is pressed, so the row survives to be clicked', () => {
    localStorage.setItem(
      'chess-repertoire',
      JSON.stringify([
        { fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5', savedAt: 1 },
      ])
    );
    renderAt('/');
    fireEvent.focus(screen.getByPlaceholderText('Find an opening'));

    const cancelled = !fireEvent.mouseDown(screen.getByText('Sicilian Defence'));

    expect(cancelled).toBe(true);
  });

  // All three search surfaces used to drop the hub — and Surprise me with it —
  // the moment a second character arrived.
  it('keeps Surprise me once typing starts, and states no count', async () => {
    const user = userEvent.setup();
    stubSearch([
      { fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5' },
      { fen: 'fen-b', name: 'Sicilian Najdorf', eco: 'B90', moves: '1. e4 c5 2. Nf3 d6' },
    ]);
    renderAt('/');

    await user.type(screen.getByPlaceholderText('Find an opening'), 'sic');

    await waitFor(() => expect(screen.getByText('Sicilian Najdorf')).toBeInTheDocument());
    expect(screen.queryByText('Your repertoire')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /surprise me/i })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('badges a result that is already saved', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'chess-repertoire',
      JSON.stringify([
        { fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5', savedAt: 1 },
      ])
    );
    stubSearch([
      { fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5' },
      { fen: 'fen-b', name: 'Sicilian Najdorf', eco: 'B90', moves: '1. e4 c5 2. Nf3 d6' },
    ]);
    renderAt('/');

    await user.type(screen.getByPlaceholderText('Find an opening'), 'sic');

    await waitFor(() => expect(screen.getByText('Sicilian Najdorf')).toBeInTheDocument());
    expect(screen.getAllByText('Saved')).toHaveLength(1);
    expect(screen.getByText('Sicilian Defence').closest('li')).toHaveTextContent('Saved');
  });
});

// The overlay lives inside the sticky TopBar's stacking context, so the bottom
// tab bar paints — and hit-tests — above it. A tab therefore navigates while
// search is open, and the overlay has to get out of the way or the new page is
// invisible under it and the tabs read as broken.
describe('TopBar search keyboard', () => {
  /* ArrowDown used to move the cursor to 0 even with nothing in the list, and
     Enter then read results[0] off an empty array — `encodeURIComponent(
     undefined.fen)` threw and took the handler with it. Reachable two ways:
     before typing (the hub is showing) and after a query that matched
     nothing. */
  it('does not act on Enter when the list is empty', async () => {
    const user = userEvent.setup();
    stubSearch([]);
    renderAt('/');

    const input = screen.getByPlaceholderText('Find an opening');
    await user.click(input);
    await user.keyboard('{ArrowDown}{Enter}');

    expect(screen.getByPlaceholderText('Find an opening')).toBeInTheDocument();
  });

  it('still reaches Surprise me by keyboard once there are results', async () => {
    const user = userEvent.setup();
    stubSearch([{ fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5' }]);
    renderAt('/');

    const input = screen.getByPlaceholderText('Find an opening');
    await user.type(input, 'sic');
    await waitFor(() => expect(screen.getByText('Sicilian Defence')).toBeInTheDocument());

    // One past the single result is the Surprise me row.
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByText('Surprise me').closest('button')).toHaveAttribute('data-active');
  });
});

describe('mobile search overlay', () => {
  const renderWithTabs = () =>
    render(
      <MemoryRouter initialEntries={['/']}>
        <TopBar />
        <BottomTabBar />
      </MemoryRouter>
    );

  it('closes when a bottom tab navigates away', async () => {
    const user = userEvent.setup();
    renderWithTabs();
    await user.click(screen.getByRole('button', { name: 'Search openings' }));
    expect(screen.getByRole('dialog', { name: 'Search openings' })).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: 'Analyse' })[1]);

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Search openings' })).not.toBeInTheDocument()
    );
  });

  it('reopens empty after navigating away mid-search', async () => {
    const user = userEvent.setup();
    stubSearch([{ fen: 'fen-a', name: 'Sicilian Defence', eco: 'B20', moves: '1. e4 c5' }]);
    renderWithTabs();
    await user.click(screen.getByRole('button', { name: 'Search openings' }));
    const overlayInput = () =>
      within(screen.getByRole('dialog', { name: 'Search openings' })).getByPlaceholderText(
        SEARCH_HINT
      );
    await user.type(overlayInput(), 'sic');
    await waitFor(() => expect(screen.getByText('Sicilian Defence')).toBeInTheDocument());

    await user.click(screen.getAllByRole('link', { name: 'Analyse' })[1]);
    await user.click(screen.getByRole('button', { name: 'Search openings' }));

    expect(overlayInput()).toHaveValue('');
  });
});
