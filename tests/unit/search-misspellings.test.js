/**
 * A misspelt name finds what the right spelling finds, in the same order.
 *
 * Fuse scored a typo on the text alone, and the popularity boost only applied
 * to names holding the query as typed, which a typo never is. So "sicillian"
 * led with a three-move line named just "Sicilian", above the Sicilian Defense
 * played ninety times as often (found in the pre-launch review, 2026-12-29).
 */
jest.mock('../../packages/api/src/services/opening-data-service', () => ({
  getOpenings: jest.fn(),
}));

const searchService = require('../../packages/api/src/services/search-service');
const { getOpenings } = require('../../packages/api/src/services/opening-data-service');

const opening = (name, games_analyzed, band) => ({
  fen: `${name} ${games_analyzed}`,
  name,
  eco: 'A00',
  moves: '1. a3',
  games_analyzed,
  rating_bands: band && { 1400: { g: band, w: 0, d: 0, b: 0 } },
});

const names = async (query, options) =>
  (await searchService.search(query, options)).results.map((o) => o.name);

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  getOpenings.mockResolvedValue([
    opening('Sicilian', 178_974),
    opening('Sicilian, Closed', 1_562_358),
    opening('Sicilian Defense', 16_695_861),
    opening('Sicilian Defense: Dragon Variation', 415_927),
    opening('Indian Defense', 8_000_237),
    opening("King's Indian Defense", 784_728),
    opening('Scandinavian Defense', 10_454_189),
    opening('Italian Game: Evans Gambit', 150_826),
    opening('French Defense', 10_079_667),
    opening("Neo-King's Indian: Franco System", 68_185),
    opening('Nimzowitsch Defense', 900_000),
  ]);
});

describe('a misspelt name', () => {
  test.each([
    ['sicillian', 'sicilian'],
    ['scicilian', 'sicilian'],
    ['sicillian defense', 'sicilian defense'],
    ['kings indain', 'kings indian'],
    ['frnech', 'french'],
  ])('%s lists what %s does', async (wrong, right) => {
    expect(await names(wrong)).toEqual(await names(right));
  });

  test('a popular opening does not climb over the one that was meant', async () => {
    expect((await names('dragn'))[0]).toBe('Sicilian Defense: Dragon Variation');
    expect((await names('evens gambit'))[0]).toBe('Italian Game: Evans Gambit');
  });

  test('of two words as near, the more played opening has it', async () => {
    // "French" and "Franco" are each one letter away.
    expect((await names('franch'))[0]).toBe('French Defense');
  });

  test('one too far from any word is still left to the fuzzy pass', async () => {
    expect((await names('nimzovich'))[0]).toBe('Nimzowitsch Defense');
  });

  test('a word that is not a name is not turned into one', async () => {
    expect(await names('zzzzzzzz')).toEqual([]);
  });
});
