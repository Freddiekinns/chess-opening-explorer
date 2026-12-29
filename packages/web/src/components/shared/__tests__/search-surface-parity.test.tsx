import { SEARCH_HINT } from '../../../lib/searchQuery';
/**
 * Guard: the three search surfaces ask the same question and give the same
 * answer, in the same time.
 *
 * They did not. `SearchBar` (hero), `TopBarSearch` and `SearchOverlay` each
 * owned a fetch, a debounce and a no-results string. Only the hero expanded
 * abbreviations, so "qgd" resolved to the Queen's Gambit Declined there and to
 * whatever the fuzzy index made of the literal three letters in the top bar —
 * and "kid" returned 12,093 results led by the Kiddie Countergambit. The
 * debounces were 300ms and 250ms for no stated reason.
 *
 * Sharing the hook fixed the question and the answer, and left the timing: the
 * hero held a slice of the search index and the other two did not, so it drew
 * openings on the keystroke while they waited on the network. That is the
 * difference a user actually reports. The slice is now shared too, so this
 * pins all three: the request, the copy when it fails, and drawing something
 * before the server has said anything.
 */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { SearchBar } from '../SearchBar';
import SearchOverlay from '../SearchOverlay';
import TopBar from '../../layout/TopBar';
import { resetSearchIndex } from '../../../test/searchIndexStub';
import { trackEvent } from '../../../lib/analytics';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => navigateMock };
});

/** The slice every surface now ranks against while the server is still thinking. */
const LOCAL_INDEX = [
  {
    fen: 'fen-qgd-local',
    name: "Queen's Gambit Declined",
    eco: 'D30',
    moves: '1. d4 d5 2. c4 e6',
    src: 'test',
    games_analyzed: 9000,
  },
];

const SERVED = [
  {
    fen: 'fen-qgd-served',
    name: "Queen's Gambit Declined: Normal Defense",
    eco: 'D35',
    moves: '1. d4 d5 2. c4 e6 3. Nc3 Nf6',
    searchScore: 5.4,
  },
];

const createFetchMock = (data: unknown[], onSearch?: () => void, extra = {}) =>
  vi.fn(async (url: string) => {
    if (String(url).includes('/api/openings/search-index')) {
      return { ok: true, json: async () => ({ success: true, data: LOCAL_INDEX }) };
    }
    onSearch?.();
    return { ok: true, json: async () => ({ success: true, data, ...extra }) };
  });

let fetchMock: ReturnType<typeof createFetchMock>;

function stubSearch(data: unknown[], onSearch?: () => void, extra = {}) {
  resetSearchIndex();
  fetchMock = createFetchMock(data, onSearch, extra);
  vi.stubGlobal('fetch', fetchMock);
}

/** Every surface, in the configuration it actually ships in. */
const surfaces = [
  {
    name: 'hero',
    render: () =>
      render(
        <MemoryRouter>
          <SearchBar onSelect={vi.fn()} onSurprise={vi.fn()} />
        </MemoryRouter>
      ),
    field: () => screen.getByRole('textbox'),
  },
  {
    name: 'top bar',
    render: () =>
      render(
        <MemoryRouter>
          <TopBar />
        </MemoryRouter>
      ),
    field: () => screen.getByPlaceholderText('Find an opening'),
  },
  {
    name: 'mobile overlay',
    render: () =>
      render(
        <MemoryRouter>
          <SearchOverlay open onClose={vi.fn()} />
        </MemoryRouter>
      ),
    field: () => screen.getByPlaceholderText(SEARCH_HINT),
  },
];

const searchRequests = () =>
  fetchMock.mock.calls
    .map(([url]) => String(url))
    .filter((url) => url.includes('/api/openings/semantic-search'));

beforeEach(() => {
  localStorage.clear();
  navigateMock.mockReset();
  vi.mocked(trackEvent).mockClear();
  resetSearchIndex();
  vi.unstubAllGlobals();
});

describe('search surface parity', () => {
  describe.each(surfaces)('$name', (surface) => {
    it('scope line reads Ranked for all players', async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');

      expect(await screen.findByText('Ranked for all players')).toBeInTheDocument();
      await waitFor(() => expect(searchRequests().length).toBeGreaterThan(0));
      expect(searchRequests()[0]).not.toContain('band=');
    });

    it('scope line reads Ranked for intermediate players, and both halves ask for it', async () => {
      const user = userEvent.setup();
      localStorage.setItem('openingbook:my-level', '1400');
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');

      expect(await screen.findByText('Ranked for intermediate players')).toBeInTheDocument();
      await waitFor(() => expect(searchRequests().length).toBeGreaterThan(0));
      expect(searchRequests()[0]).toContain('band=1400');
      const indexRequests = fetchMock.mock.calls
        .map(([url]) => String(url))
        .filter((url) => url.includes('/api/openings/search-index'));
      expect(indexRequests[0]).toContain('band=1400');
    });

    it('Change opens the band menu without closing the dropdown', async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');
      await screen.findByText("Queen's Gambit Declined: Normal Defense");

      await user.click(screen.getByRole('button', { name: 'Change' }));
      expect(screen.getByText('Lichess rating')).toBeInTheDocument();
      await user.click(screen.getByRole('option', { name: /^Advanced/ }));

      // Re-ranked in place: the list is repainted for the new level, not closed.
      expect(await screen.findByText('Ranked for advanced players')).toBeInTheDocument();
      expect(
        await screen.findByText("Queen's Gambit Declined: Normal Defense")
      ).toBeInTheDocument();
      expect(localStorage.getItem('openingbook:my-level')).toBe('1800');
      await waitFor(() =>
        expect(searchRequests()[searchRequests().length - 1]).toContain('band=1800')
      );
      expect(trackEvent).toHaveBeenCalledWith('band_select', { band: '1800', surface: 'search' });
    });

    // "openings for beginners" ranks for beginners whatever the saved level
    // (#206). The query states the level, so there is nothing to Change.
    it('a level word in the query names the level, with no Change', async () => {
      const user = userEvent.setup();
      localStorage.setItem('openingbook:my-level', '1400');
      stubSearch(SERVED, undefined, { band: 'u1400' });
      surface.render();

      await user.type(surface.field(), 'beginner openings');

      expect(await screen.findByText('Ranked for beginners')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Change' })).not.toBeInTheDocument();
      expect(localStorage.getItem('openingbook:my-level')).toBe('1400');
    });

    // A name wins over a level word ("Beginner's Trap"), and only the server
    // knows it found one, so its band is the last word.
    it('takes the band the server ranked by', async () => {
      const user = userEvent.setup();
      localStorage.setItem('openingbook:my-level', '1400');
      stubSearch(SERVED, undefined, { band: '1400' });
      surface.render();

      await user.type(surface.field(), 'beginners trap');

      expect(await screen.findByText('Ranked for intermediate players')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument();
    });

    it('expands "qgd" before asking the server', async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');

      await waitFor(() => expect(searchRequests().length).toBeGreaterThan(0));
      expect(searchRequests()[0]).toContain(`q=${encodeURIComponent("Queen's Gambit Declined")}`);
    });

    // The complaint that started this: "the hero returns immediately, the top
    // bar hangs and loads". Both drew from the same hook and the same ranking;
    // only the hero had an index to answer from while the request was in the
    // air. Held open here — the search route never resolves — so the assertion
    // is specifically that openings appear without the server.
    it('draws openings before the server has answered', async () => {
      const user = userEvent.setup();
      resetSearchIndex();
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) => {
          if (String(url).includes('/api/openings/search-index')) {
            return { ok: true, json: async () => ({ success: true, data: LOCAL_INDEX }) };
          }
          return new Promise(() => {});
        })
      );
      surface.render();

      await user.type(surface.field(), 'qgd');

      await waitFor(() => expect(screen.getByText("Queen's Gambit Declined")).toBeInTheDocument());
    });

    // One request per query. Semantic search used to be followed by a plain
    // name search whenever the first came back empty, so a miss cost two round
    // trips before the dead end appeared. The route matches names literally
    // now and the plain search found nothing it misses across 389 sampled
    // queries, so the second trip is gone.
    it('asks the server once', async () => {
      const user = userEvent.setup();
      const searchCalls = vi.fn();
      stubSearch([], searchCalls);
      surface.render();

      await user.type(surface.field(), 'zzzz');

      await waitFor(() =>
        expect(screen.getByText('No openings match your search')).toBeInTheDocument()
      );
      expect(searchCalls).toHaveBeenCalledTimes(1);
    });

    it("shows the server's openings, not a local guess", async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');

      await waitFor(() =>
        expect(screen.getByText("Queen's Gambit Declined: Normal Defense")).toBeInTheDocument()
      );
    });

    // The search text is never sent, so the shape is how we learn whether
    // anyone searches by style. All three surfaces have to report it, or the
    // count depends on which box people happened to use.
    it('reports the shape of the query, never its text, when a result is chosen', async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'solid openings');
      await user.click(await screen.findByText("Queen's Gambit Declined: Normal Defense"));

      expect(trackEvent).toHaveBeenCalledWith(
        'search_select',
        expect.objectContaining({ rank: 0, query_shape: 'style' })
      );
      const sent = JSON.stringify(vi.mocked(trackEvent).mock.calls);
      expect(sent).not.toContain('solid openings');
    });

    it('says the same thing when the search fails', async () => {
      const user = userEvent.setup();
      stubSearch([]);
      surface.render();

      await user.type(surface.field(), 'zzzz');

      await waitFor(() =>
        expect(screen.getByText('No openings match your search')).toBeInTheDocument()
      );
      expect(
        screen.getByText('Try an ECO code (B02) or paste a PGN on the Analyse tab.')
      ).toBeInTheDocument();
    });

    // The list has to stop answering the previous question. Left in place, the
    // old openings sit under a query that matched nothing and the dead end
    // never appears at all.
    it("clears the last query's openings when the next one matches nothing", async () => {
      const user = userEvent.setup();
      stubSearch(SERVED);
      surface.render();

      await user.type(surface.field(), 'qgd');
      await waitFor(() =>
        expect(screen.getByText("Queen's Gambit Declined: Normal Defense")).toBeInTheDocument()
      );

      stubSearch([]);
      await user.clear(surface.field());
      await user.type(surface.field(), 'zzzz');

      await waitFor(() =>
        expect(screen.getByText('No openings match your search')).toBeInTheDocument()
      );
      expect(screen.queryByText("Queen's Gambit Declined: Normal Defense")).not.toBeInTheDocument();
    });
  });

  it('promotes a saved opening over the equally-ranked one above it', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'chess-repertoire',
      JSON.stringify([
        { fen: 'fen-b', name: 'Sicilian Dragon', eco: 'B70', moves: '1. e4 c5', savedAt: 1 },
      ])
    );
    stubSearch([
      { fen: 'fen-a', name: 'Sicilian Najdorf', eco: 'B90', moves: '1. e4 c5', searchScore: 1.5 },
      { fen: 'fen-b', name: 'Sicilian Dragon', eco: 'B70', moves: '1. e4 c5', searchScore: 1.5 },
    ]);

    render(
      <MemoryRouter>
        <SearchOverlay open onClose={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(SEARCH_HINT), 'sicilian');
    await waitFor(() => expect(screen.getByText('Sicilian Dragon')).toBeInTheDocument());

    const rows = screen.getAllByRole('listitem');
    expect(within(rows[0]).getByText('Sicilian Dragon')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Saved')).toBeInTheDocument();
    expect(within(rows[1]).getByText('Sicilian Najdorf')).toBeInTheDocument();
  });
});
