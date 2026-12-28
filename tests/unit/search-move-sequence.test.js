/**
 * Searching by a run of moves.
 *
 * Only a single move had a branch, so "e4 c5" was matched against names. Many
 * names carry moves ("QGA: 3.e4 c5"), so it led with the Queen's Gambit
 * Accepted, and the Sicilian was nowhere in the list.
 */

const searchService = require('../../packages/api/src/services/search-service');

jest.mock('../../packages/api/src/services/opening-data-service', () => ({
  getOpenings: jest.fn(),
}));

jest.mock('fuse.js', () =>
  jest.fn().mockImplementation(() => ({
    search: jest.fn(() => []),
  }))
);

const { getOpenings } = require('../../packages/api/src/services/opening-data-service');

const opening = (name, moves, games_analyzed) => ({
  fen: `fen ${moves}`,
  eco: 'A00',
  name,
  moves,
  games_analyzed,
});

const OPENINGS = [
  opening("King's Pawn Game", '1. e4', 1500),
  opening('Sicilian Defense', '1. e4 c5', 690),
  opening('Sicilian Defense: Open', '1. e4 c5 2. Nf3', 370),
  // Played more than its parent here, to show the line itself still leads.
  opening('Sicilian Defense: Closed', '1. e4 c5 2. Nc3', 900),
  opening('Sicilian Defense: Alapin Variation', '1. e4 c5 2. c3', 60),
  opening('QGA: 3.e4 c5', '1. d4 d5 2. c4 dxc4 3. e4 c5', 5000),
  opening('Ruy Lopez: Castles', '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O', 40),
  opening('Ruy Lopez: Check', '1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. Bxc6+', 5),
  opening('French Defense: Tarrasch Variation', '1. e4 e6 2. d4 d5 3. Nd2 c5 4. Ngf3', 30),
];

const names = async (query, options) =>
  (await searchService.search(query, options)).results.map((result) => result.name);

describe('searchService — a run of moves', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getOpenings.mockResolvedValue(OPENINGS);
    searchService.initialized = false;
    searchService.openings = null;
  });

  it('leads with the opening those moves reach, then its lines by games', async () => {
    expect(await names('e4 c5')).toEqual([
      'Sicilian Defense',
      'Sicilian Defense: Closed',
      'Sicilian Defense: Open',
      'Sicilian Defense: Alapin Variation',
    ]);
  });

  it.each([
    '1. e4 c5',
    '1.e4 c5',
    '1 e4 c5',
    'E4 C5',
    'e4, c5',
    '1. e4 1... c5',
    '1. e4 c5 2.',
    'e4  c5 ',
    'e4! c5?!',
  ])('reads "%s" as the same moves', async (query) => {
    expect((await names(query))[0]).toBe('Sicilian Defense');
    expect(await names(query)).toHaveLength(4);
  });

  it.each([
    ['e4 e5 nf3 nc6 bb5 a6 ba4 nf6 0-0', 'Ruy Lopez: Castles'],
    ['e4 e5 nf3 nc6 bb5 d6 bxc6', 'Ruy Lopez: Check'],
    ['e4 e6 d4 d5 nd2 c5 ngf3', 'French Defense: Tarrasch Variation'],
  ])('reads castling, checks and two-knight moves: %s', async (query, name) => {
    expect(await names(query)).toEqual([name]);
  });

  it('reads a numbered first move as that move', async () => {
    expect(await names('1.e4')).toEqual(await names('e4'));
    expect((await names('1. e4'))[0]).toBe("King's Pawn Game");
  });

  it('keeps answering while the last move is being typed', async () => {
    expect(await names('e4 c5 n')).toEqual(['Sicilian Defense: Closed', 'Sicilian Defense: Open']);
  });

  it('gives the last opening on the way when the moves leave the book', async () => {
    expect(await names('e4 c5 a4 h5')).toEqual(['Sicilian Defense']);
  });

  // Black never plays c4, Nf3 or Bf4: these are White's moves with the replies
  // left out, which is how a system or a gambit is remembered.
  it.each([
    ['d4 c4', ['QGA: 3.e4 c5']],
    ['e4 nf3', ['Sicilian Defense: Open', 'Ruy Lopez: Castles', 'Ruy Lopez: Check']],
    ['e4 nf3 bb5', ['Ruy Lopez: Castles', 'Ruy Lopez: Check']],
    ['e4 nf3 b', ['Ruy Lopez: Castles', 'Ruy Lopez: Check']],
    ['1. e4 2. Nf3', ['Sicilian Defense: Open', 'Ruy Lopez: Castles', 'Ruy Lopez: Check']],
  ])("reads one side's moves: %s", async (query, expected) => {
    expect(await names(query)).toEqual(expected);
  });

  it('still searches names for anything that is not all moves', async () => {
    expect(await names('sicilian open')).toEqual(['Sicilian Defense: Open']);
  });

  it('pages and counts like every other search', async () => {
    const page = await searchService.search('e4 c5', { limit: 1, offset: 1 });
    expect(page.results.map((result) => result.name)).toEqual(['Sicilian Defense: Closed']);
    expect(page).toMatchObject({ totalResults: 4, hasMore: true, searchType: 'move_search' });
  });
});
