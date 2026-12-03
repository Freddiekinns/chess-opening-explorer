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

  test('a page with no entry, or a level whose file is missing, gets empty lists', async () => {
    const res = await get(FRENCH, '2200');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ puzzles: { white: [], black: [] }, surprises: null });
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
});
