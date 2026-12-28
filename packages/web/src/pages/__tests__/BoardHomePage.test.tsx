/**
 * The board home page against the real position service: what a visitor reaches
 * by each way in, and that Back undoes it.
 */
import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createRequire } from 'node:module';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/homeSwitch', () => ({ HOME_BOARD_ON: true, homeBoard: true }));
const practice = vi.fn();
vi.mock('../../components/detail/PlayThrough', () => ({
  default: (props: Record<string, unknown>) => {
    practice(props);
    return (
      <button type="button" onClick={props.onClose as () => void}>
        Close practice
      </button>
    );
  },
}));

import BoardHomePage from '../BoardHomePage';

const require = createRequire(import.meta.url);
const ECOService = require('../../../../api/src/services/eco-service.js');
const PositionService = require('../../../../api/src/services/position-service.js');
const positions = new PositionService(new ECOService());
const asked: string[] = [];
let down = false;

const json = (body: unknown, ok = true) => ({ ok, json: async () => body });
const card = {
  fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
  name: 'Scandinavian Defense',
  eco: 'B01',
  moves: '1. e4 d5',
  family_id: 'scandinavian',
  games_analyzed: 10,
  white_win_rate: null,
  draw_rate: null,
  black_win_rate: null,
};

// Every miss while a findBy waits would print the whole page into its error. At
// 5,800 elements that used up the wait, and the page had no time to change.
configure({ getElementError: (message) => new Error(message ?? undefined) });

beforeAll(async () => {
  // The tabs load on demand; compiling one can outlast a findBy on a busy machine.
  await Promise.all([
    import('../../components/home/PlansTab'),
    import('../../components/home/ResourcesTab'),
  ]);
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', async (url: string) => {
    asked.push(url);
    if (url.includes('/position/')) {
      if (down) return json({ success: false }, false);
      const key = decodeURIComponent(url.split('/position/')[1]);
      return json({ success: true, data: positions.lookup(key) });
    }
    if (url.includes('/browse')) {
      return json({
        success: true,
        items: [card],
        total: 1,
        remaining: 0,
        facets: { style: [], family: [] },
      });
    }
    if (url.includes('/page/')) {
      return json({
        success: true,
        data: {
          videos: [],
          videoContext: { source: 'none', family: null },
          courses: { courses: [], source: 'none', family: null, searchLinks: null },
        },
      });
    }
    return json({ success: true, data: null });
  });
});

beforeEach(() => {
  localStorage.clear();
  practice.mockClear();
  asked.length = 0;
  down = false;
});

function visit(address = '/') {
  const router = createMemoryRouter(
    [
      { path: '/', element: <BoardHomePage /> },
      { path: '*', element: <p>Another page</p> },
    ],
    { initialEntries: [address] }
  );
  render(<RouterProvider router={router} />);
  return router;
}
const panel = () => screen.findByTestId('opening-panel');
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 2, name });

describe('arriving', () => {
  it('shows the first moves and the picks without asking for a position', () => {
    visit();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Pick an opening to explore'
    );
    expect(screen.getByRole('button', { name: /^Play e4, \d+% of games$/ })).toBeVisible();
    expect(screen.getByRole('link', { name: /London System/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/opening\//)
    );
    expect(asked.some((url) => url.includes('/position/'))).toBe(false);
  });

  it('opens a shared address where it points', async () => {
    visit('/?utm=x#e4-e6-black');
    await heading('French Defense');
    expect(screen.getByTestId('explorer-board')).toHaveAttribute('data-side', 'black');
  });
});

describe('sharing', () => {
  const writeText = vi.fn();
  beforeEach(() => {
    writeText.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...window.navigator, clipboard: { writeText } });
  });
  const share = async () =>
    fireEvent.click(within(await panel()).getByRole('button', { name: 'Share this position' }));

  it('copies a link to the move, side and tab on screen', async () => {
    visit('/?utm_source=x#e4-e6-black');
    await heading('French Defense');
    fireEvent.click(screen.getByRole('tab', { name: 'Plans' }));
    await share();
    expect(await screen.findByText('Link copied')).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/#e4-e6-black-plans`);
  });

  it('opens a shared link on its tab, which then stays with the visitor', async () => {
    visit('/#e4-e6-black-plans');
    await heading('French Defense');
    expect(screen.getByRole('tab', { name: 'Plans' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Next moves' }));
    fireEvent.click(await screen.findByRole('button', { name: /^2\.d4/ }));
    await heading(/Normal Variation/);
    expect(screen.getByRole('tab', { name: 'Next moves' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('shares a position with no name, and says when it could not copy', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    visit('/#e4-c5-Nf3-h5-h4-white');
    await heading('Out of book');
    await share();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/#e4-c5-Nf3-h5-h4-white`);
    expect(await screen.findByText(/^Couldn.t copy the link/)).toBeVisible();
  });
});

describe('ways in', () => {
  it('offers your own games and every opening beside the picks', async () => {
    const router = visit();
    expect(screen.queryByRole('link', { name: /Find an opening by its moves/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Browse all openings/ }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: /^Analyse your games/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/analyse'));
  });

  it('searches from the page itself, and opens a saved opening from there on the board', async () => {
    localStorage.setItem('openingbook:recent-openings', '[]');
    const router = visit('/#e4-e6-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back to the start' }));
    fireEvent.focus(await screen.findByPlaceholderText('Search by name'));
    const list = (await screen.findAllByRole('heading', { level: 3, name: 'Your repertoire' }))[0];
    fireEvent.click(
      within(list.closest('section')!).getByRole('button', { name: /French Defense/ })
    );
    await waitFor(() => expect(router.state.location.hash).toBe('#e4-e6-black'));
  });

  it('plays a pick on the board, and Back is home', async () => {
    const router = visit('/?utm=x');
    fireEvent.click(screen.getByRole('link', { name: /Slav Defense/ }));
    await heading('Slav Defense');
    expect(router.state.location).toMatchObject({ search: '?utm=x', hash: '#d4-d5-c4-c6-black' });
    expect(within(await panel()).getByText(/^The Slav Defense is one of Black/)).toBeVisible();
    await router.navigate(-1);
    await waitFor(() => expect(screen.queryByTestId('opening-panel')).toBeNull());
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
  });

  it('plays a card from the full list, and leaves a new-tab click alone', async () => {
    const router = visit();
    const link = await screen.findByRole('link', { name: 'Scandinavian Defense' });
    fireEvent.click(link, { ctrlKey: true });
    expect(router.state.location.hash).toBe('');
    fireEvent.click(link);
    await heading('Scandinavian Defense');
    expect(router.state.location.hash).toBe('#e4-d5-black');
  });

  it('plays an arrow, then a listed reply, as one step back', async () => {
    const router = visit();
    fireEvent.click(screen.getByRole('button', { name: /^Play e4,/ }));
    await heading("King's Pawn Game");
    fireEvent.click(await screen.findByRole('button', { name: /^1\.\.\.c5/ }));
    await heading('Sicilian Defense');
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    await heading("King's Pawn Game");
    fireEvent.click(screen.getByRole('button', { name: 'Next move' }));
    await heading('Sicilian Defense');
    await router.navigate(-1);
    await waitFor(() => expect(router.state.location.hash).toBe(''));
  });

  it('lists the style See all names', async () => {
    const router = visit();
    fireEvent.click(screen.getAllByRole('button', { name: /^See all/ })[0]);
    await waitFor(() => expect(router.state.location.search).toBe('?style=solid'));
  });
});

describe('an opening on the board', () => {
  it('saves to the repertoire, which then heads the home page', async () => {
    visit('/#e4-c5-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    expect(screen.getByRole('button', { name: 'Remove from repertoire' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Back to the start' }));
    expect(await screen.findByRole('button', { name: 'Your repertoire' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Classical' }));
    expect(screen.getByRole('button', { name: 'Your repertoire' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('knows a saved opening by its board, whatever its move counters', async () => {
    // Saved from its own page; the board shows the page that owns this position.
    const entry = {
      fen: 'rnbqkbnr/ppp1pppp/8/3p4/1P6/5N2/P1PPPPPP/RNBQKB1R b KQkq - 1 2',
      name: "Zukertort Opening: Santasiere's Folly",
      eco: 'A06',
      moves: '1. Nf3 d5 2. b4',
      savedAt: 1,
    };
    localStorage.setItem('chess-repertoire', JSON.stringify([entry]));
    const stored = () => JSON.parse(localStorage.getItem('chess-repertoire')!);
    visit('/#Nf3-d5-b4-white');
    fireEvent.click(await screen.findByRole('button', { name: 'Remove from repertoire' }));
    expect(stored()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(stored()).toMatchObject([{ fen: entry.fen, name: entry.name }]);
  });

  it('draws a plan on the board and says it', async () => {
    visit('/#e4-e5-Nf3-Nc6-Bc4-white');
    fireEvent.click(await screen.findByRole('tab', { name: 'Plans' }));
    fireEvent.click(await screen.findByRole('button', { name: 'd2-d4' }));
    expect(await screen.findByText('Pawn from d2 to d4')).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'Next moves' }));
    await waitFor(() => expect(screen.queryByText('Pawn from d2 to d4')).toBeNull());
  });

  it('asks for videos and studies only when their tab opens, once for both', async () => {
    visit('/#d4-f5-black');
    const pages = () => asked.filter((url) => url.includes('/page/')).length;
    const videos = await screen.findByRole('tab', { name: 'Videos' });
    expect(pages()).toBe(0);
    fireEvent.click(videos);
    await screen.findByText('No videos for this opening yet.');
    fireEvent.click(screen.getByRole('tab', { name: 'Studies' }));
    await screen.findByText('No studies for this opening yet.');
    expect(pages()).toBe(1);
  });

  it('practises enough moves to be worth practising, at the rating shown', async () => {
    visit('/#e4-e6-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
    await screen.findByRole('button', { name: 'Close practice' });
    const props = practice.mock.lastCall![0];
    expect(props).toMatchObject({ name: 'French Defense', initialSide: 'black', band: 'all' });
    // The French is one move for Black: the main line follows, to Black's fourth.
    expect(props.moves.slice(0, 4)).toEqual(['e4', 'e6', 'd4', 'd5']);
    expect(props.moves).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: 'Close practice' }));
    await heading('French Defense');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Practice' })).toHaveFocus());
  });

  it('practises the other side on a line of its own, and keeps the choice', async () => {
    visit('/#e4-e6-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
    await screen.findByRole('button', { name: 'Close practice' });
    act(() => practice.mock.lastCall![0].onSideChange('white'));
    // White's fourth move is the seventh of the line.
    await waitFor(() => expect(practice.mock.lastCall![0].moves).toHaveLength(7));
    fireEvent.click(screen.getByRole('button', { name: 'Close practice' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
    await screen.findByRole('button', { name: 'Close practice' });
    expect(practice.mock.lastCall![0]).toMatchObject({ initialSide: 'white' });
    expect(practice.mock.lastCall![0].moves).toHaveLength(7);
  });

  it('leads on from practice to a line with a new move for the learner', async () => {
    visit('/#e4-e6-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
    await screen.findByRole('button', { name: 'Close practice' });
    const first = practice.mock.lastCall![0];
    act(() => first.next.onGo('black'));
    await waitFor(() => expect(practice.mock.lastCall![0].moves.length).toBeGreaterThan(8));
    const second = practice.mock.lastCall![0].moves;
    expect(second).toHaveLength(10);
  });

  it('goes back to an opening after a reset', async () => {
    const router = visit('/#e4-c5-black');
    await heading('Sicilian Defense');
    fireEvent.click(screen.getByRole('button', { name: 'Back to the start' }));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    await router.navigate(-1);
    await heading('Sicilian Defense');
  });
});

describe('with the keyboard', () => {
  it('moves to the opening, and back to the tile it came from', async () => {
    const router = visit();
    const tile = screen.getByRole('link', { name: /Slav Defense/ });
    tile.focus();
    fireEvent.click(tile);
    tile.blur(); // What a browser does when the tile is hidden; jsdom keeps it.
    await waitFor(async () => expect(await heading('Slav Defense')).toHaveFocus());
    await router.navigate(-1);
    await waitFor(() => expect(tile).toHaveFocus());
  });

  it('stays in the list of moves when a move is played from it', async () => {
    visit('/#e4-white');
    const row = await screen.findByRole('button', { name: /^1\.\.\.c5/ });
    fireEvent.click(row, { detail: 0 });
    await heading('Sicilian Defense');
    await waitFor(() => expect(screen.getByRole('button', { name: /^2\.Nf3/ })).toHaveFocus());
  });
});

describe('off the beaten track', () => {
  it('names the move that left the book, not the last one', async () => {
    visit('/#e4-c5-Nf3-h5-h4-white');
    await heading('Out of book');
    expect(await screen.findByText(/^2\.\.\.h5 took you out of the book/)).toBeVisible();
    expect(screen.getByText('Most popular alternatives to 2...h5')).toBeVisible();
  });

  it('does not offer the move that left as an alternative to itself', async () => {
    // 2...Nc6 is the second most played reply to the London, and has no name.
    visit('/#d4-d5-Bf4-Nc6-white');
    const title = await screen.findByText('Most popular alternatives to 2...Nc6');
    const rows = within(title.nextElementSibling as HTMLElement).getAllByRole('button');
    expect(rows).toHaveLength(3);
    rows.forEach((row) => expect(row).not.toHaveTextContent('2...Nc6'));
  });

  it('is home at an address that is not a line', async () => {
    visit('/#_=_');
    await act(() => import('chess.js'));
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.queryByTestId('opening-panel')).toBeNull();
  });

  it('says a position has no name, and gives ways back', async () => {
    const router = visit('/#d4-d5-e3-c5-white');
    await heading('Out of book');
    const back = await screen.findByRole('button', { name: /^3\.Nf3\s*Queen's Pawn: Krause/ });
    expect(await screen.findByText('Most popular alternatives to 2...c5')).toBeVisible();
    fireEvent.click(back);
    await heading(/Krause/);
    expect(router.state.location.hash).toBe('#d4-d5-e3-c5-Nf3-white');
  });

  it('says when a position fails to load, and tries again', async () => {
    down = true;
    visit('/#b4-white');
    const retry = await screen.findByRole('button', { name: 'Try again' });
    down = false;
    fireEvent.click(retry);
    await heading(/Polish|Orangutan|Sokolsky/);
  });
});

describe('on a phone', () => {
  beforeEach(() =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(max-width: 767px)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  );
  afterEach(() => vi.stubGlobal('matchMedia', undefined));

  it('arrives at three openings and three ways on, with no board', () => {
    visit();
    expect(screen.queryByTestId('explorer-board')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Good first openings' })).toBeVisible();
    expect(screen.getByRole('link', { name: /Playing White.*Italian Game/ })).toBeVisible();
    expect(screen.queryByRole('link', { name: /London System/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Browse all openings/ })).toBeVisible();
    expect(screen.getByRole('link', { name: /^Analyse your games/ })).toBeVisible();
  });

  it('opens the board from its button; Back undoes a move, then the board', async () => {
    const router = visit('/?utm=x');
    fireEvent.click(screen.getByRole('link', { name: /^Find an opening by its moves/ }));
    expect(await screen.findByTestId('explorer-board')).toBeVisible();
    expect(router.state.location).toMatchObject({ search: '?utm=x', hash: '#white' });
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('Find an opening by its moves');
    fireEvent.click(screen.getByRole('button', { name: /^1\.e4\s*King's Pawn Game/ }));
    await heading("King's Pawn Game");
    await router.navigate(-1);
    await waitFor(() => expect(screen.queryByTestId('opening-panel')).toBeNull());
    expect(screen.getByTestId('explorer-board')).toBeVisible();
    await router.navigate(-1);
    await waitFor(() => expect(screen.queryByTestId('explorer-board')).toBeNull());
  });

  it('keeps the board up when a line is taken back to the start, or turned round', async () => {
    const router = visit('/#e4-white');
    await heading("King's Pawn Game");
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    await waitFor(() => expect(router.state.location.hash).toBe('#white'));
    fireEvent.click(screen.getByRole('button', { name: 'Turn the board round' }));
    await waitFor(() => expect(router.state.location.hash).toBe('#black'));
    fireEvent.click(screen.getByRole('button', { name: 'Turn the board round' }));
    await waitFor(() => expect(router.state.location.hash).toBe('#white'));
    expect(screen.getByTestId('explorer-board')).toBeVisible();
  });

  it('says whose games the result is from, and changes them there', async () => {
    visit('/#e4-e5-Nf3-Nc6-Bc4-white');
    const menu = await screen.findByRole('combobox', { name: 'Player rating' });
    const beside = () => menu.closest('[data-result-bar]');
    expect(beside()).toHaveTextContent(/White \d+%.*Any rating/);
    fireEvent.change(menu, { target: { value: 'u1400' } });
    expect(beside()).toHaveTextContent(/White \d+%.*Beginner/);
    expect(localStorage.getItem('openingbook:my-level')).toBe('u1400');
  });

  it('names every rating when the chosen one has too few games', async () => {
    localStorage.setItem('openingbook:my-level', 'u1400');
    // 524 games in all, 61 of them under 1400.
    visit('/#g3-h5-Nf3-h4-white');
    const menu = await screen.findByRole('combobox', { name: 'Player rating' });
    const beside = menu.closest('[data-result-bar]')!;
    expect(beside).toHaveTextContent(/White \d+%.*Any rating/);
    expect(beside.nextElementSibling).toHaveTextContent('Under 100 games at');
  });

  it('puts saved openings where the suggestions were', async () => {
    const router = visit('/#e4-c5-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    await router.navigate('/');
    expect(await heading('Your repertoire')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Sicilian Defense' })).toBeVisible();
    expect(screen.queryByText('Good first openings')).toBeNull();
  });
});
