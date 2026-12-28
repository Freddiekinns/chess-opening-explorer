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

const ECO = resolve(__dirname, '../../../../../api/data/eco');
const OPENINGS: Opening[] = ['A', 'B', 'C', 'D', 'E'].flatMap((letter) =>
  Object.entries(
    JSON.parse(readFileSync(`${ECO}/eco${letter}.json`, 'utf8')) as Record<string, Opening>
  ).map(([fen, opening], i) => ({ ...opening, fen, games_analyzed: (i * 7919) % 100_003 }))
);
const index = new MoveIndex(OPENINGS);

describe('a run of moves ranks the same on both halves', () => {
  it.each([
    'e4 c5',
    '1.e4 c5 2.Nf3',
    '1. d4 d5 2. c4',
    'd4 d5 c',
    'e4 e5 nf3 nc6 bb5 a6 ba4 nf6 0-0',
    'e4 c5 a4 h5',
    'Nf3 d5 d4 Nf6 c4 e6',
    'c5 e4',
  ])('%s', (query) => {
    const local = findAndRankOpenings(query, OPENINGS);
    const server = index.search(query);
    if (query !== 'c5 e4') expect(server.length).toBeGreaterThan(0);
    else expect(server).toEqual([]);
    if (server.length) {
      expect(local.map((o) => [o.fen, o.searchScore])).toEqual(
        server.map((o: Opening) => [o.fen, o.searchScore])
      );
    }
  });
});
