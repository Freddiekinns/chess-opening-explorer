/**
 * The board home page against the real position service: what a visitor reaches
 * by each way in, and that Back undoes it.
 */
import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createRequire } from 'node:module';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const practice = vi.fn();
/** The choices at the end of a practice line, which are off. */
const lineEnd = vi.hoisted(() => ({ on: false }));
vi.mock('../../lib/waysOn', async (original) => ({
  ...(await original<typeof import('../../lib/waysOn')>()),
  isLineEndOn: () => lineEnd.on,
}));
vi.mock('../../components/detail/PlayThrough', () => ({
  default: (props: Record<string, unknown>) => {
    practice(props);
    return (
      <>
        <button type="button" onClick={props.onClose as () => void}>
          Close practice
        </button>
        <button type="button" onClick={props.onPlans as () => void}>
          Read the plans
        </button>
      </>
    );
  },
}));

import { Chess } from 'chess.js';
import { openingPath } from '../../lib/boardLine';
import { SEARCH_HINT } from '../../lib/searchQuery';
import { chooseScript } from '../../../vite-plugins/homeShell';
import BoardHomePage from '../BoardHomePage';
import { trackEvent } from '../../lib/analytics';

vi.mock('../../lib/analytics', async (original) => ({
  ...(await original<typeof import('../../lib/analytics')>()),
  trackEvent: vi.fn(),
}));

const require = createRequire(import.meta.url);
const ECOService = require('../../../../api/src/services/eco-service.js');
const PositionService = require('../../../../api/src/services/position-service.js');
const positions = new PositionService(new ECOService());
const asked: string[] = [];
let down = false;
/** What Lichess has for master games; null when it can't be asked. */
let masters: unknown = null;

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
    import('../../components/home/Shelf'),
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
    if (url.includes('/explorer')) return masters ? json(masters) : json({ success: false }, false);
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
  lineEnd.on = false;
  vi.mocked(trackEvent).mockClear();
  asked.length = 0;
  down = false;
  masters = null;
});

function visit(from = '/') {
  const router = createMemoryRouter(
    [
      { path: '/', element: <BoardHomePage /> },
      { path: '/opening/:fen', element: <BoardHomePage /> },
      { path: '*', element: <p>Another page</p> },
    ],
    { initialEntries: [from] }
  );
  render(<RouterProvider router={router} />);
  return router;
}
/** The page that owns the position these moves reach. */
const page = (line: string) => {
  const chess = new Chess();
  line.split(' ').forEach((san) => chess.move(san));
  return openingPath(positions.lookup(chess.fen()).opening.fen);
};
const address = ({ state: { location } }: ReturnType<typeof visit>) =>
  location.pathname + location.hash;
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });

describe('arriving', () => {
  it('shows the first moves and the picks without asking for a position', () => {
    visit();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Find an opening to explore'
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
  const tool = async (name: string) => {
    fireEvent.click(await screen.findByRole('button', { name: 'Share and position tools' }));
    fireEvent.click(screen.getByRole('button', { name }));
  };

  it('copies a link to the move, side and tab on screen', async () => {
    visit(`${page('e4 e6')}?utm_source=x`);
    await heading('French Defense');
    fireEvent.click(screen.getByRole('tab', { name: 'Plans' }));
    await tool('Share this position');
    expect(await screen.findByText('Link copied')).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}${page('e4 e6')}#plans`);
  });

  it('says which side and which order of moves, when they are not the usual', async () => {
    visit('/#d4-e6-e4-white');
    await heading(/French Defense/);
    await tool('Share this position');
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    const link = new URL(writeText.mock.lastCall![0]);
    expect(link.pathname + link.hash).toBe(`${page('e4 e6 d4')}#d4-e6-e4-white`);
  });

  it('copies the position for another board', async () => {
    visit(page('e4 e6'));
    await heading('French Defense');
    await tool('Copy FEN');
    expect(await screen.findByText('FEN copied')).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^rnbqkbnr\/pppp1ppp\/4p3/));
  });

  it('opens a shared link on its tab, which then stays with the visitor', async () => {
    visit(`${page('e4 e6')}#plans`);
    await heading('French Defense');
    expect(screen.getByRole('tab', { name: 'Plans' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Next moves' }));
    fireEvent.click(await screen.findByRole('link', { name: /^2\.d4/ }));
    await heading(/Normal Variation/);
    expect(screen.getByRole('tab', { name: 'Next moves' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('shares a position with no name, and says when it could not copy', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    const router = visit('/#e4-c5-Nf3-h5-h4-white');
    await heading('Out of book');
    await waitFor(() => expect(address(router)).toBe(`${page('e4 c5 Nf3')}#e4-c5-Nf3-h5-h4-white`));
    await tool('Share this position');
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}${page('e4 c5 Nf3')}#e4-c5-Nf3-h5-h4-white`
    );
    expect(await screen.findByText(/^Couldn.t copy the link/)).toBeVisible();
  });
});

describe('ways in', () => {
  it('offers your own games and every opening beside the picks', async () => {
    const router = visit();
    expect(screen.queryByRole('link', { name: /^Play moves on the board/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Browse all openings/ }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: /^Analyse your games/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/analyse'));
  });

  it('searches from the page itself, and opens a saved opening from there on the board', async () => {
    localStorage.setItem('openingbook:recent-openings', '[]');
    const router = visit('/#e4-e6-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    await router.navigate('/');
    fireEvent.focus(await screen.findByPlaceholderText('Search by name or moves'));
    const list = (await screen.findAllByRole('heading', { level: 3, name: 'Your repertoire' }))[0];
    fireEvent.click(
      within(list.closest('section')!).getByRole('button', { name: /French Defense/ })
    );
    await waitFor(() => expect(address(router)).toBe(page('e4 e6')));
  });

  it('plays a pick on the board, and Back is home', async () => {
    const router = visit('/?utm=x');
    fireEvent.click(screen.getByRole('link', { name: /Slav Defense/ }));
    await heading('Slav Defense');
    expect(address(router)).toBe(page('d4 d5 c4 c6'));
    expect(await screen.findByText(/^The Slav Defense is one of Black/)).toBeVisible();
    // Found by name, so its moves aren't drawn over it until they're asked for.
    expect(screen.queryByRole('button', { name: /^Play Nf3,/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show arrows' }));
    expect(await screen.findByRole('button', { name: /^Play Nf3,/ })).toBeVisible();
    await router.navigate(-1);
    await heading('Find an opening to explore');
    expect(router.state.location.search).toBe('?utm=x');
  });

  // Owner, 2026-12-29: they moved up and down with the length of what was above them.
  it('ends an opening with the opening, not with others to try', async () => {
    visit(page('d4 d5 c4 c6'));
    await screen.findByText(/^The Slav Defense is one of Black/);
    expect(screen.queryByRole('button', { name: 'Classical' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Italian Game/ })).toBeNull();
  });

  it('plays a card from the full list, and leaves a new-tab click alone', async () => {
    const router = visit();
    const link = await screen.findByRole('link', { name: 'Scandinavian Defense' });
    fireEvent.click(link, { ctrlKey: true });
    expect(address(router)).toBe('/');
    fireEvent.click(link);
    await heading('Scandinavian Defense');
    expect(address(router)).toBe(page('e4 d5'));
  });

  it('plays an arrow, then a listed reply, as one step back', async () => {
    const router = visit();
    fireEvent.click(screen.getByRole('button', { name: /^Play e4,/ }));
    await heading("King's Pawn Game");
    fireEvent.click(await screen.findByRole('link', { name: /^1\.\.\.c5/ }));
    await heading('Sicilian Defense');
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    await heading("King's Pawn Game");
    fireEvent.click(screen.getByRole('button', { name: 'Next move' }));
    await heading('Sicilian Defense');
    expect(address(router)).toBe(page('e4 c5'));
    // Found by its moves, so the arrows stay for the next one.
    expect(await screen.findByRole('button', { name: /^Play Nf3,/ })).toBeVisible();
    await router.navigate(-1);
    await waitFor(() => expect(address(router)).toBe('/'));
  });

  it('plays on from an opening it was sent to, and Back is that opening', async () => {
    const router = visit(page('e4 e6'));
    await heading('French Defense');
    expect(screen.queryByText('Find an opening to explore')).toBeNull();
    fireEvent.click(await screen.findByRole('link', { name: /^2\.d4/ }));
    await heading(/Normal Variation/);
    fireEvent.click(await screen.findByRole('link', { name: /^2\.\.\.d5/ }));
    await waitFor(() => expect(address(router)).toBe(page('e4 e6 d4 d5')));
    await router.navigate(-1);
    await heading('French Defense');
    expect(address(router)).toBe(page('e4 e6'));
  });

  it('leaves the canonical address of an opening to the server', async () => {
    const router = visit();
    const canonical = () => document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical()).toMatch(/\/$/);
    await router.navigate(page('e4 e6'));
    await heading('French Defense');
    expect(canonical()).toBeUndefined();
    expect(document.title).toMatch(/^French Defense/);
  });

  it('sends a link from before openings had this page to the opening', async () => {
    const router = visit('/#e4-c5-black');
    await heading('Sicilian Defense');
    await waitFor(() => expect(address(router)).toBe(page('e4 c5')));
  });

  it('goes up to a parent, and plays another move in place of the last', async () => {
    const router = visit(page('e4 e5 Nc3 Nf6 f4'));
    await heading(/Vienna Gambit$/);
    fireEvent.click(await screen.findByRole('button', { name: /^Instead of 3\.f4/ }));
    fireEvent.click(await screen.findByRole('link', { name: /^3\.Bc4/ }));
    await waitFor(() => expect(address(router)).toBe(page('e4 e5 Nc3 Nf6 Bc4')));
    await router.navigate(-1);
    await heading(/Vienna Gambit$/);
    const parents = await screen.findByRole('navigation', { name: 'Parent openings' });
    fireEvent.click(within(parents).getByRole('link', { name: "King's Pawn Game" }));
    await heading("King's Pawn Game");
    await router.navigate(-1);
    await heading(/Vienna Gambit$/);
  });

  it('lists the style See all names', async () => {
    const router = visit();
    fireEvent.click(screen.getAllByRole('button', { name: /^See all/ })[0]);
    await waitFor(() => expect(router.state.location.search).toBe('?style=solid'));
  });
});

// The share of visits that do something is read from these, so whatever a
// visitor can press has to send one.
describe('what is recorded', () => {
  const sent = (event: string) =>
    vi
      .mocked(trackEvent)
      .mock.calls.filter(([name]) => name === event)
      .map(([, data]) => data);

  it('each move played, and where from', async () => {
    visit(page('e4 e6'));
    await heading('French Defense');
    fireEvent.click(await screen.findByRole('link', { name: /^2\.d4/ }));
    await heading(/French Defense/);
    await waitFor(() => expect(sent('board_move')).toEqual([{ via: 'list' }]));
    fireEvent.click(await screen.findByRole('button', { name: /^Instead of/ }));
    fireEvent.click(await screen.findByRole('link', { name: /^2\.Nf3/ }));
    expect(sent('board_move')).toEqual([{ via: 'list' }, { via: 'instead' }]);
  });

  it('a move on the home board, as a move and as the way in', () => {
    visit();
    fireEvent.click(screen.getByRole('button', { name: /^Play e4, \d+% of games$/ }));
    expect(sent('board_move')).toEqual([{ via: 'board' }]);
    expect(sent('board_open')).toEqual([{ from: 'move' }]);
  });

  it('going up to a parent on the same line', async () => {
    visit(page('e4 e6'));
    fireEvent.click(await screen.findByRole('link', { name: "King's Pawn Game" }));
    expect(sent('board_open')).toEqual([{ from: 'parent' }]);
  });

  it('the controls under the board', async () => {
    visit(page('e4 e6'));
    await heading('French Defense');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Show arrows' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Show arrows' }));
    fireEvent.click(screen.getByRole('button', { name: 'Turn the board round' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    expect(sent('page_action')).toEqual([{ what: 'arrows' }, { what: 'step' }]);
    expect(sent('board_flipped')).toEqual([{ to: 'white' }]);
  });

  it('sorting the moves, once for a change', async () => {
    visit(page('e4 e6'));
    const wins = await screen.findByRole('button', { name: 'White wins' });
    fireEvent.click(wins);
    fireEvent.click(wins);
    expect(sent('moves_sorted')).toEqual([{ by: 'wins' }]);
  });

  it('opening the overview, not closing it', async () => {
    visit(page('e4 e6'));
    fireEvent.click(await screen.findByRole('button', { name: /Read more/ }));
    fireEvent.click(screen.getByRole('button', { name: /Read less/ }));
    expect(sent('page_action')).toEqual([{ what: 'overview' }]);
  });

  it('a plan put on the board, not taken off', async () => {
    visit('/#e4-e5-Nf3-Nc6-Bc4-white');
    fireEvent.click(await screen.findByRole('tab', { name: 'Plans' }));
    const plan = await screen.findByRole('button', { name: 'd2-d4' });
    fireEvent.click(plan);
    fireEvent.click(plan);
    expect(sent('page_action')).toEqual([{ what: 'plan' }]);
  });

  it('a kind of pick, on the home page', () => {
    visit();
    fireEvent.click(screen.getByRole('button', { name: 'Solid' }));
    expect(sent('page_action')).toEqual([{ what: 'pick_kind' }]);
  });

  it('taking the position to Lichess', async () => {
    visit(page('e4 e6'));
    fireEvent.click(await screen.findByRole('button', { name: 'Share and position tools' }));
    fireEvent.click(screen.getByRole('link', { name: 'Analyse on Lichess' }));
    expect(sent('page_action')).toEqual([{ what: 'lichess' }]);
  });
});

it('leaves a filtered list as it was while an opening is up', async () => {
  const router = visit('/?style=sharp');
  const link = await screen.findByRole('link', { name: 'Scandinavian Defense' });
  const browsed = () => asked.filter((url) => url.includes('/browse'));
  expect(browsed()).toHaveLength(1);
  fireEvent.click(link);
  await heading('Scandinavian Defense');
  await router.navigate(-1);
  await heading('Find an opening to explore');
  expect(address(router)).toBe('/');
  // Asked again, it would come back as page one, without what Load more added.
  expect(browsed()).toHaveLength(1);
});

/** What index.html holds until the app starts: vite-plugins/homeShell.ts. */
describe('what was done before the app started', () => {
  const drawn = (html: string) => {
    new Function(chooseScript.source)();
    const shell = document.body.appendChild(document.createElement('div'));
    shell.className = 'shell-desktop';
    shell.innerHTML = html;
    return shell;
  };
  const BOX = `<input placeholder="${SEARCH_HINT}">`;

  it('keeps what was typed, and the place in the box', async () => {
    const shell = drawn(BOX);
    const early = shell.querySelector('input')!;
    fireEvent.focusIn(early);
    fireEvent.input(early, { target: { value: 'sicil' } });
    shell.remove();
    visit();
    const box = screen.getByPlaceholderText(SEARCH_HINT);
    await waitFor(() => expect(box).toHaveValue('sicil'));
    expect(box).toHaveFocus();
  });

  it('presses the last button pressed', async () => {
    const shell = drawn('<button>Solid</button><button>Gambits</button>');
    shell.querySelectorAll('button').forEach((button) => fireEvent.click(button));
    shell.remove();
    visit();
    expect(await screen.findByRole('button', { name: 'Gambits' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('presses nothing when nothing was', () => {
    drawn(BOX).remove();
    visit();
    expect(screen.getByPlaceholderText(SEARCH_HINT)).not.toHaveFocus();
  });
});

describe('an opening on the board', () => {
  it('makes a queen of a pawn that reaches the end', async () => {
    visit('/#e4-d5-exd5-c6-dxc6-a6-cxb7-h6-white');
    const board = await screen.findByTestId('explorer-board');
    await waitFor(() =>
      expect(document.querySelector('[aria-current=step]')).toHaveTextContent('h6')
    );
    board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 }) as DOMRect;
    const tap = (clientX: number, clientY: number) => {
      fireEvent.pointerDown(board, { clientX, clientY, button: 0, pointerId: 1 });
      fireEvent.pointerUp(board, { clientX, clientY, button: 0, pointerId: 1 });
    };
    tap(150, 150); // b7
    tap(50, 50); // a8
    await waitFor(() =>
      expect(document.querySelector('[aria-current=step]')).toHaveTextContent('bxa8=Q')
    );
  });

  it('saves to the repertoire, which then heads the home page', async () => {
    const router = visit('/#e4-c5-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    expect(screen.getByRole('button', { name: 'Remove from repertoire' })).toBeVisible();
    await router.navigate('/');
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

  it('lays saved openings out as it does every kind', async () => {
    const router = visit('/#e4-c5-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    await router.navigate('/');
    expect(await screen.findByRole('heading', { name: 'Your saved openings' })).toBeVisible();
    const saved = screen.getByRole('region', { name: 'Your repertoire' });
    expect(within(saved).getByText('Pick up where you left off.')).toBeVisible();
    expect(within(saved).getByText('Playing Black')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Classical' }));
    expect(screen.getByRole('heading', { name: 'First openings to try' })).toBeVisible();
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
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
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

  it('goes back to a fresh board, and to finding an opening, from under the board', async () => {
    const router = visit(page('e4 e6'));
    await heading('French Defense');
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    await heading('Find an opening to explore');
    expect(router.state.location).toMatchObject({ pathname: '/', hash: '' });
    expect(screen.queryByRole('button', { name: 'Start again' })).toBeNull();
  });

  it('does not say there are no master games when it could not ask', async () => {
    visit(page('e4 e6'));
    fireEvent.click(await screen.findByRole('tab', { name: 'Master games' }));
    expect(await screen.findByText(/^Master games didn.t load/)).toBeVisible();
    expect(screen.queryByText(/^No master games/)).toBeNull();
  });

  it('asks for master games again when told to', async () => {
    visit(page('e4 e6'));
    fireEvent.click(await screen.findByRole('tab', { name: 'Master games' }));
    await screen.findByText(/^Master games didn.t load/);
    masters = {
      white: 1,
      draws: 0,
      black: 0,
      moves: [],
      topGames: [
        {
          id: 'abc',
          winner: 'white',
          white: { name: 'Tal', rating: 2700 },
          black: { name: 'Botvinnik', rating: 2700 },
          year: 1960,
        },
      ],
    };
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /Tal/ })).toBeVisible();
  });

  it('keeps the side an opening was saved from', async () => {
    const router = visit();
    fireEvent.click(screen.getAllByRole('link', { name: /^Black against e4/ })[0]);
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    await router.navigate('/');
    fireEvent.click(await screen.findByRole('button', { name: 'Your repertoire' }));
    const tile = within(screen.getByRole('region', { name: 'Your repertoire' })).getByRole('link');
    fireEvent.click(tile);
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/opening\//));
    expect(router.state.location.state).toMatchObject({ side: 'black' });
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
    await heading('French Defense');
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

  describe('the end of a practice line, switched on', () => {
    const practised = async (name: RegExp) => {
      fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
      await screen.findByRole('button', { name: 'Close practice' });
      await waitFor(() => expect(practice.mock.lastCall![0].name).toMatch(name));
      return practice.mock.lastCall![0];
    };

    it('is off without the switch', async () => {
      visit('/#e4-e6-black');
      expect((await practised(/French/)).onward).toBeUndefined();
    });

    it('asks from where the line ends, which is past the opening', async () => {
      lineEnd.on = true;
      visit('/#e4-e6-black');
      const { moves, onward } = await practised(/French/);
      const chess = new Chess();
      moves.forEach((san: string) => chess.move(san));
      expect(onward.end).toBe(positions.lookup(chess.fen()).opening.fen);
      expect(onward.practised).toEqual([moves]);
    });

    it('goes on in the order just played, from where it was left', async () => {
      lineEnd.on = true;
      const router = visit('/#e4-e6-black');
      const first = await practised(/French/);
      const reply = first.onward.next;
      const line = [...first.moves, reply.san];
      const way = { line, fen: reply.fen, side: 'black', from: first.moves.length };
      act(() => first.onward.onGo({ ...way, kind: 'on', rank: 1 }));
      await waitFor(() => expect(practice.mock.lastCall![0].name).toBe(reply.name));
      const second = practice.mock.lastCall![0];
      expect(second.moves.slice(0, line.length)).toEqual(line);
      expect(second.from).toBe(first.moves.length);
      expect(second.initialSide).toBe('black');
      expect(second.onward.practised).toEqual([first.moves, second.moves]);
      expect(trackEvent).toHaveBeenCalledWith('playthrough_next', { kind: 'on', rank: 1 });
      expect(router.state.location.pathname).toBe(openingPath(reply.fen));

      // Pressed on that page, Practice starts at the first move.
      fireEvent.click(screen.getByRole('button', { name: 'Close practice' }));
      const again = await practised(/./);
      expect(again.from ?? 0).toBe(0);
      expect(again.onward.practised).toHaveLength(1);
    });

    it('starts the other side at the first move', async () => {
      lineEnd.on = true;
      visit('/#e4-e6-black');
      const first = await practised(/French/);
      const { san, fen, name } = first.onward.next;
      const way = { line: [...first.moves, san], fen, side: 'black', from: first.moves.length };
      act(() => first.onward.onGo({ ...way, kind: 'on', rank: 1 }));
      await waitFor(() => expect(practice.mock.lastCall![0].name).toBe(name));
      act(() => practice.mock.lastCall![0].onSideChange('white'));
      await waitFor(() => expect(practice.mock.lastCall![0].initialSide).toBe('white'));
      expect(practice.mock.lastCall![0].from ?? 0).toBe(0);
    });
  });

  it('goes back to the start, and forward along the same line', async () => {
    const router = visit('/#e4-c5-black');
    await heading('Sicilian Defense');
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    await heading('Play moves on the board');
    expect(address(router)).toBe('/#black');
    fireEvent.click(screen.getByRole('button', { name: 'Next move' }));
    await heading("King's Pawn Game");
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
    const row = await screen.findByRole('link', { name: /^1\.\.\.c5/ });
    fireEvent.click(row, { detail: 0 });
    await heading('Sicilian Defense');
    await waitFor(() => expect(screen.getByRole('link', { name: /^2\.Nf3/ })).toHaveFocus());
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
    const rows = [
      ...(title.nextElementSibling as HTMLElement).querySelectorAll<HTMLElement>('a, button'),
    ];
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
    const back = await screen.findByRole('link', { name: /^3\.Nf3\s*Queen's Pawn: Krause/ });
    expect(await screen.findByText('Most popular alternatives to 2...c5')).toBeVisible();
    fireEvent.click(back);
    await heading(/Krause/);
    expect(address(router)).toBe(page('d4 d5 e3 c5 Nf3'));
  });

  it.each(['garbage', 'rnbqkbnr/pppppppp/8/8/7P/8/PPPPPPPP/RNBQKB1R b KQkq - 0 9'])(
    'says there is no opening at %s',
    async (fen) => {
      visit(openingPath(fen));
      await heading('Opening not found');
      expect(screen.getByRole('link', { name: 'Find an opening' })).toHaveAttribute('href', '/');
    }
  );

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
    expect(screen.getByRole('heading', { level: 2, name: 'First openings to try' })).toBeVisible();
    expect(screen.getByRole('link', { name: /Playing White.*Italian Game/ })).toBeVisible();
    expect(screen.queryByRole('link', { name: /London System/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Solid' }));
    expect(screen.getByRole('link', { name: /Playing White.*London System/ })).toBeVisible();
    expect(screen.queryByRole('link', { name: /Italian Game/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Browse all openings/ })).toBeVisible();
    expect(screen.getByRole('link', { name: /^Analyse your games/ })).toBeVisible();
  });

  it('opens the board from its button; Back undoes a move, then the board', async () => {
    const router = visit('/?utm=x');
    fireEvent.click(screen.getByRole('link', { name: /^Play moves on the board/ }));
    expect(await screen.findByTestId('explorer-board')).toBeVisible();
    expect(router.state.location).toMatchObject({ search: '?utm=x', hash: '#white' });
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('Play moves on the board');
    expect(screen.queryByText('Out of book')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: /^1\.e4\s*King's Pawn Game/ }));
    await heading("King's Pawn Game");
    await router.navigate(-1);
    await heading('Play moves on the board');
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
    expect(beside()).toHaveTextContent(/^8.2 million Lichess gamesAny rating.*White \d+%/);
    fireEvent.change(menu, { target: { value: 'u1400' } });
    expect(beside()).toHaveTextContent(/Lichess gamesBeginner.*White \d+%/);
    expect(localStorage.getItem('openingbook:my-level')).toBe('u1400');
  });

  it('names every rating when the chosen one has too few games', async () => {
    localStorage.setItem('openingbook:my-level', 'u1400');
    // 524 games in all, 61 of them under 1400.
    visit('/#g3-h5-Nf3-h4-white');
    const menu = await screen.findByRole('combobox', { name: 'Player rating' });
    const beside = menu.closest('[data-result-bar]')!;
    expect(beside).toHaveTextContent(/^524 Lichess gamesAny rating.*White \d+%/);
    expect(beside).toHaveTextContent('Under 100 games at under 1400');
  });

  it('has everything on one page, in place of tabs', async () => {
    visit(page('e4 e5 Nf3 Nc6 Bc4'));
    await heading('Italian Game');
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(await screen.findByRole('heading', { level: 2, name: /to move$/ })).toBeVisible();
    expect(await screen.findByRole('heading', { level: 2, name: 'Common plans' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Practice' })).toBeVisible();
  });

  it('records a jump to a section as a computer records its tab', async () => {
    visit(page('e4 e5 Nf3 Nc6 Bc4'));
    const bar = await screen.findByRole('navigation', { name: 'On this page' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Plans' }));
    expect(trackEvent).toHaveBeenCalledWith('board_tab', { tab: 'plans' });
  });

  it('goes from practice to the plans, further down the page', async () => {
    visit(page('e4 e5 Nf3 Nc6 Bc4'));
    fireEvent.click(await screen.findByRole('button', { name: 'Practice' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Read the plans' }));
    const plans = await screen.findByRole('heading', { level: 2, name: 'Common plans' });
    const section = plans.closest('[data-section="plans"]');
    await waitFor(() => expect(section).toHaveFocus());
    expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts).toContain(section);
  });

  it('opens a shared tab at its section, whatever order the moves came in', async () => {
    const opening = page('e4 e6 d4');
    const router = visit(`${opening}#d4-e6-e4-white-videos`);
    await heading(/Normal Variation/);
    await waitFor(() => expect(address(router)).toBe(`${opening}#videos`));
    await waitFor(() =>
      expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts).toContain(
        document.querySelector('[data-section="videos"]')
      )
    );
  });

  it('says a move left the book, as a computer does, and what to play instead', async () => {
    visit(`${page('e4 c5 Nf3')}#e4-c5-Nf3-h5-white`);
    await heading('Sicilian Defense');
    expect(await screen.findByText('Out of book. Last in:')).toBeVisible();
    // Nothing here is about the opening that was left: only the ways on.
    expect(screen.getByText('Most popular alternatives to 2...h5')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Common plans' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Practice' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Show arrows' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous move' }));
    await waitFor(() => expect(screen.queryByText(/^Out of book\. Last in/)).toBeNull());
  });

  it('puts saved openings where the suggestions were', async () => {
    const router = visit('/#e4-c5-black');
    fireEvent.click(await screen.findByRole('button', { name: 'Save to repertoire' }));
    await router.navigate('/');
    expect(await screen.findByRole('button', { name: 'Your repertoire' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('link', { name: /Playing Black.*Sicilian Defense/ })).toBeVisible();
    expect(screen.queryByText('First openings to try')).toBeNull();
  });
});
