const request = require('supertest');
const express = require('express');

// The play-through's test step for one page. The service reads its files
// through fs, so fs is mocked with two levels' worth of data; the other
// services bootstrap against the same mocked filesystem and find nothing.
jest.mock('fs');
jest.mock('path');
jest.mock('../../packages/api/src/utils/path-resolver', () => ({
  getECODataPath: jest.fn(() => '/mock/data/eco'),
  getPopularityStatsPath: jest.fn(() => '/mock/data/popularity_stats.json'),
  getVideosDataPath: jest.fn(() => '/mock/data/videos'),
  getAPIDataPath: jest.fn((file) => `/mock/api/${file || ''}`),
  getDataPath: jest.fn((file) => `/mock/data/${file || ''}`),
  getVideoIndexPath: jest.fn(() => '/mock/data/video-index.json'),
}));

const FRENCH = 'rnbqkbnr/ppp2ppp/8/3p4/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4';
const PUZZLE = { id: 'xAVdL', fen: 'f', moves: ['a2a3', 'a7a6'], rating: 1500 };
const SURPRISES = { side: 'black', items: [{ ply: 4, dev: 'e5', reply: 'c5' }] };

const FILES = {
  '/mock/api/play-through/puzzles-1400.json': { [FRENCH]: { black: [PUZZLE] } },
  '/mock/api/play-through/surprises-1400.json': { [FRENCH]: SURPRISES },
  '/mock/api/play-through/puzzles-2200.json': {},
  // surprises-2200.json is missing
};

describe('GET /api/openings/play-through/:fen', () => {
  let app;
  let playThrough;

  beforeAll(() => {
    const fs = require('fs');
    const path = require('path');
    fs.existsSync = jest.fn(() => false);
    fs.readdirSync = jest.fn(() => []);
    fs.readFileSync = jest.fn((file) => {
      if (!(file in FILES)) throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
      return JSON.stringify(FILES[file]);
    });
    path.join = jest.fn((...parts) => parts.join('/'));
    ['warn', 'log', 'error'].forEach((m) => jest.spyOn(console, m).mockImplementation(() => {}));
    playThrough = require('../../packages/api/src/services/play-through-service');
    app = express();
    app.use('/api/openings', require('../../packages/api/src/routes/openings.routes'));
  });

  beforeEach(() => playThrough.reset());

  const get = (fen, level) =>
    request(app).get(
      `/api/openings/play-through/${encodeURIComponent(fen)}${level ? `?level=${level}` : ''}`
    );

  test("returns one page's puzzles and surprises at the level asked for", async () => {
    const res = await get(FRENCH, '1400');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      puzzles: { white: [], black: [PUZZLE] },
      surprises: SURPRISES,
    });
  });

  test('defaults to Intermediate', async () => {
    const res = await get(FRENCH);
    expect(res.body.data.puzzles.black).toEqual([PUZZLE]);
  });

  test('a level with no entry borrows puzzles from the others; a missing file means no surprises', async () => {
    const res = await get(FRENCH, '2200');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ puzzles: { white: [], black: [PUZZLE] }, surprises: null });
  });

  test('a page with no entry at any level gets empty lists', async () => {
    const res = await get('8/8/8/8/8/8/8/K6k w - - 0 1', '1400');
    expect(res.body.data).toEqual({ puzzles: { white: [], black: [] }, surprises: null });
  });

  // Owner, #249 (2026-12-08): "All the Najdorf ones were the same concept" and
  // "should we stop at three or allow someone to keep drilling". A level's three
  // puzzles often share their solving move; the other levels hold more.
  test('one puzzle per solving move, then the other levels: nearest first, harder before easier', async () => {
    const p = (id, solve, rating) => ({ id, fen: 'f', moves: ['a2a3', solve], rating });
    FILES['/mock/api/play-through/puzzles-u1400.json'] = {
      [FRENCH]: { black: [p('u1', 'c6d4', 1200), p('u2', 'b7b5', 1300)] },
    };
    FILES['/mock/api/play-through/puzzles-1400.json'] = {
      [FRENCH]: { black: [p('a', 'c6d4', 1550), p('b', 'c6d4', 1600), p('c', 'e7e5', 1650)] },
    };
    FILES['/mock/api/play-through/puzzles-1800.json'] = {
      [FRENCH]: { black: [p('h1', 'e7e5', 1950), p('h2', 'f8b4', 2000), p('a', 'c6d4', 1550)] },
    };
    FILES['/mock/api/play-through/puzzles-2200.json'] = {
      [FRENCH]: { black: [p('x1', 'h7h6', 2400)] },
    };
    try {
      const res = await get(FRENCH, '1400');
      expect(res.body.data.puzzles.black.map((q) => q.id)).toEqual(['a', 'c', 'h2', 'u2', 'x1']);
    } finally {
      FILES['/mock/api/play-through/puzzles-1400.json'] = { [FRENCH]: { black: [PUZZLE] } };
      FILES['/mock/api/play-through/puzzles-2200.json'] = {};
      delete FILES['/mock/api/play-through/puzzles-u1400.json'];
      delete FILES['/mock/api/play-through/puzzles-1800.json'];
    }
  });

  // Critic (round 2, night 1): ...e5 from e7 and ...e5 from e6 are one idea
  // (the Najdorf's Beginner puzzles), but their from-to moves differ.
  test('takes the same piece landing on the same square as the same idea', async () => {
    // After 1.e4 (a2a3 stands in for the opponent's mistake): e7e5 and e6e5.
    const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    const E6 = 'rnbqkbnr/pppp1ppp/4p3/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2';
    FILES['/mock/api/play-through/puzzles-1400.json'] = {
      [FRENCH]: {
        black: [
          { id: 'p1', fen: START, moves: ['a2a3', 'e7e5'], rating: 1500 },
          { id: 'p2', fen: E6, moves: ['a2a3', 'e6e5'], rating: 1500 },
          { id: 'p3', fen: START, moves: ['a2a3', 'g8f6'], rating: 1500 },
        ],
      },
    };
    try {
      const res = await get(FRENCH, '1400');
      expect(res.body.data.puzzles.black.map((q) => q.id)).toEqual(['p1', 'p3']);
    } finally {
      FILES['/mock/api/play-through/puzzles-1400.json'] = { [FRENCH]: { black: [PUZZLE] } };
    }
  });

  test('rejects a level that has no files', async () => {
    const res = await get(FRENCH, 'all');
    expect(res.status).toBe(400);
  });

  test('stays at the edge a day, and a week stale (the answer changes only with a deploy)', async () => {
    const res = await get(FRENCH, '1400');
    expect(res.headers['cache-control']).toMatch(/s-maxage=86400/);
    expect(res.headers['cache-control']).toMatch(/stale-while-revalidate=604800/);
  });

  // Code review of #263: with no max-age, every reopen of practice went back to
  // the network for an answer that changes only with a deploy.
  test('lets the browser keep it an hour', async () => {
    const res = await get(FRENCH, '1400');
    expect(res.headers['cache-control']).toMatch(/(^|[ ,])max-age=3600/);
  });

  test('practice-ways takes a side and a level, and is empty for an unknown page', async () => {
    const url = `/api/openings/practice-ways/${encodeURIComponent(FRENCH)}`;
    const ok = await request(app).get(`${url}?side=black&level=all`);
    expect(ok.status).toBe(200);
    expect(ok.body.data).toEqual([]);
    expect((await request(app).get(`${url}?side=red`)).status).toBe(400);
    expect((await request(app).get(`${url}?level=masters`)).status).toBe(400);
  });

  test('lines-from takes one to four runs of moves, and is cached at the edge', async () => {
    const from = (moves) => request(app).get('/api/openings/lines-from').query({ moves });
    const ok = await from('e4 c6|d4 d5');
    expect(ok.status).toBe(200);
    expect(ok.body.data).toEqual([[], []]);
    expect(ok.headers['cache-control']).toMatch(/s-maxage=86400/);
    expect((await request(app).get('/api/openings/lines-from')).status).toBe(400);
    expect((await from('a|b|c|d|e')).status).toBe(400);
    expect((await from('e4 '.repeat(200))).status).toBe(400);
  });
});
