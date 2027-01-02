/**
 * An opening typed by its name in another language ("Sizilianische
 * Verteidigung"). More than a third of visitors from Google have a browser that isn't
 * in English, and most of these found nothing. Runs on the real corpus: the claim is about
 * which opening comes first.
 */
const searchService = require('../../packages/api/src/services/search-service');
const { toEnglish } = require('../../packages/api/src/services/search/otherLanguages');

const first = async (query, options = { otherLanguages: true }) => {
  const { results } = await searchService.search(query, { limit: 5, ...options });
  return results[0]?.name;
};

describe('search by an opening name in another language', () => {
  beforeAll(() => searchService.initialize());

  test.each([
    // Spanish, Portuguese, French, Italian
    ['Defensa siciliana', 'Sicilian Defense'],
    ['Defesa Caro-Kann', 'Caro-Kann Defense'],
    ['défense française', 'French Defense'],
    ['Difesa francese', 'French Defense'],
    ['Apertura española', 'Ruy Lopez'],
    ['Gambetto di donna', "Queen's Gambit"],
    ['partie écossaise', 'Scotch Game'],
    // German, Polish: compounds and case endings
    ['Sizilianische Verteidigung', 'Sicilian Defense'],
    ['Damengambit', "Queen's Gambit"],
    ['Königsindisch', "King's Indian Defence"], // the corpus spells this one so
    ['Obrona Philidora', 'Philidor Defense'],
    // Russian, Vietnamese
    ['сицилианская защита', 'Sicilian Defense'],
    ['Защита Каро — Канн', 'Caro-Kann Defense'],
    ['Phòng thủ Pháp', 'French Defense'],
    ['английское начало', 'English Opening'],
    // A word between, and names that turn up inside another word:
    // "russe" in "Brussels", "hau" in "Senechaud".
    ['Partita dei quattro cavalli', 'Four Knights Game'],
    ['défense russe', "Petrov's Defense"],
    ['Gambit Hậu', "Queen's Gambit"],
    // "Defence" is part of these names, not only a kind of opening.
    ['Defensa inglesa', 'English Defense'],
    ['Defensa polaca', 'Polish Defense'],
    ['Defensa húngara', 'Hungarian Defence'], // the corpus's spelling
    // A whole name of ours, not the start of "Nimzowitsch-Indisch".
    ['Defensa Nimzowitsch', 'Nimzowitsch Defense'],
    ['partie dame', "Queen's Pawn Game"],
    // Still being typed.
    ['apertura esp', 'Ruy Lopez'],
    ['gambito de dam', "Queen's Gambit"],
    ['sizilianische ver', 'Sicilian Defense'],
    // One word, still being typed (cold test, 2027-01-01): these found nothing,
    // or something else, such as "San Francisco Gambit" on the way to "französisch".
    ['сицил', 'Sicilian Defense'],
    ['испанск', 'Ruy Lopez'],
    ['каро', 'Caro-Kann Defense'],
    ['französ', 'French Defense'],
    ['königsind', "King's Indian Defence"],
    ['damengam', "Queen's Gambit"],
    // A name ours puts the other way round, so word by word it missed the exact name.
    ['Sistema Londres', 'London System'],
    ['Sistema de Londres', 'London System'],
    ['Système de Londres', 'London System'],
    ['system londyński', 'London System'],
    ['sistema de lond', 'London System'],
    // With a level, which searches again for the rest.
    ['Sizilianische Verteidigung for beginners', 'Sicilian Defense'],
  ])('%s leads with %s', async (query, name) => {
    expect(await first(query)).toBe(name);
  });

  // "Blackmar" isn't in the list. Dropping it left "gambit", the Queen's.
  test.each(['гамбит Блэкмара', 'Атака Торре'])(
    'does not guess at a name it lacks: %s',
    (query) => {
      expect(toEnglish(query)).toBeNull();
    }
  );

  test('a variation keeps its own words', async () => {
    expect(await first('Defensa siciliana variante Najdorf')).toMatch(/Najdorf/);
  });

  test.each(['najdorf', 'kings ind', 'caro', 'dragon', 'ragozin', 'uy lopez', 'sicillian'])(
    'finds the same for "%s", on or off',
    async (query) => {
      const { results: on } = await searchService.search(query, { otherLanguages: true });
      const { results: off } = await searchService.search(query, {});
      expect(on.map((o) => o.fen)).toEqual(off.map((o) => o.fen));
    }
  );

  // "königs" could be the King's Gambit, the King's Indian or the King's Knight.
  test.each(['königs', 'sizi', 'refus', 'start', 'attac'])('waits for more of "%s"', (query) => {
    expect(toEnglish(query)).toBeNull();
  });

  // One word is a family, here as in English: "london" leads with the most played line.
  test('"londres" finds what "london" finds', async () => {
    expect(await first('londres')).toBe(await first('london'));
  });

  test('is off unless asked for', async () => {
    expect(await first('Sizilianische Verteidigung', {})).toBeUndefined();
  });

  test.each([
    'aggressive openings',
    'solid defence for black',
    'openings for beginners',
    'attacking d4',
    'sicillian',
    'fried liver',
    'de la bourdonnais',
  ])('leaves an English query alone: %s', (query) => {
    expect(toEnglish(query)).toBeNull();
  });
});
