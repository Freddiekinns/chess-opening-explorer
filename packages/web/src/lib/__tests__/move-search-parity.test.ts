/**
 * A run of moves ranks the same on the keystroke and from the server, over the
 * real openings: see `local-server-parity.test.ts` for why the two must agree.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { findAndRankOpenings, type Opening } from '../localSearch';

const require = createRequire(import.meta.url);
const { MoveIndex } = require('../../../../api/src/services/search/MoveIndex.js');

const DATA = resolve(__dirname, '../../../../../api/data');
const read = (file: string) => JSON.parse(readFileSync(`${DATA}/${file}`, 'utf8'));
const stats = read('popularity_stats.json').positions as Record<
  string,
  { games_analyzed?: number }
>;
const OPENINGS: Opening[] = ['A', 'B', 'C', 'D', 'E'].flatMap((letter) =>
  Object.entries(read(`eco/eco${letter}.json`) as Record<string, Opening>).map(
    ([fen, opening]) => ({ ...opening, fen, games_analyzed: stats[fen]?.games_analyzed ?? 0 })
  )
);
const index = new MoveIndex(OPENINGS);
const byGames = [...OPENINGS].sort((a, b) => b.games_analyzed! - a.games_analyzed!);
/** What the browser holds: see `searchIndex.ts`. */
const SLICE = byGames.slice(0, 1000);

const scored = (openings: Opening[]) => openings.map((o) => [o.fen, o.searchScore]);

describe('a run of moves ranks the same on both halves', () => {
  it.each([
    'e4 c5',
    '1.e4 c5 2.Nf3',
    '1. d4 d5 2. c4',
    'd4 d5 c',
    'e4 e5 nf3 nc6 bb5 a6 ba4 nf6 0-0',
    'Nf3 d5 d4 Nf6 c4 e6',
    'd4 c4',
    'd4 nf3 bf4',
    'd4 nf3 b',
    'nf3 g3',
  ])('%s', (query) => {
    const server = index.search(query);
    expect(server.length).toBeGreaterThan(1);
    expect(scored(findAndRankOpenings(query, OPENINGS))).toEqual(scored(server));
  });

  it('leaves moves no line starts with to the names', () => {
    expect(index.search('c5 e4')).toEqual([]);
    expect(findAndRankOpenings('c5 e4', OPENINGS).length).toBeGreaterThan(0);
  });
});

/*
 * The browser holds the most-played thousand, so a line it can't find may still
 * be in the book. It must not say otherwise: Enter would open the wrong page.
 */
describe('from the slice the browser holds', () => {
  it.each(['e4 c6 d4 d5 nc3 nf6', 'e4 c5 a4 h5', 'd4 h4 a4 h3'])(
    'waits for the server on a line it does not have: %s',
    (query) => {
      expect(findAndRankOpenings(query, SLICE)).toEqual([]);
    }
  );

  it('never leads with a shorter line than the server does', () => {
    const wrong = byGames
      .slice(0, 6000)
      .filter((_, i) => i % 25 === 0)
      .filter(({ moves }) => moves.trim().split(/\s+/).length > 2)
      .filter(({ moves }) => {
        const [first] = findAndRankOpenings(moves, SLICE);
        return first && first.moves.length < index.search(moves)[0].moves.length;
      });
    expect(wrong.map((o) => o.name)).toEqual([]);
  });
});
