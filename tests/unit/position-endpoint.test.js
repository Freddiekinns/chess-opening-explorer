/**
 * GET /api/openings/position/:key against the real data: the home page's board
 * asks it for every position a visitor reaches (#304).
 */
const express = require('express');
const request = require('supertest');

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const SICILIAN = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -';

let app;
beforeAll(() => {
  ['log', 'warn'].forEach((m) => jest.spyOn(console, m).mockImplementation(() => {}));
  app = express();
  app.use('/api/openings', require('../../packages/api/src/routes/openings.routes'));
});
afterAll(() => jest.restoreAllMocks());

const ask = (key) => request(app).get(`/api/openings/position/${encodeURIComponent(key)}`);

it('answers a named opening with its page, text, results by level and named replies', async () => {
  const { status, body } = await ask(SICILIAN);
  expect(status).toBe(200);
  const { opening, bands, named } = body.data;
  expect(opening.name).toBe('Sicilian Defense');
  expect(opening.fen).toBe(`${SICILIAN} 0 2`);
  expect(opening.description.length).toBeGreaterThan(50);
  expect(opening.common_plans.length).toBeGreaterThan(0);
  expect(opening.family_id).toBe('sicilian');
  expect(bands.all.totalGames).toBeGreaterThan(1e6);
  expect(bands.all.moves[0].san).toBe('Nf3');
  expect(named.Nf3.name).toMatch(/Sicilian/);
  expect(named.Nf3.fen).toMatch(/ b KQkq - \d+ 2$/);
});

it('ignores the move counters, so different move orders meet', async () => {
  const withCounters = await ask(`${SICILIAN} 7 31`);
  expect(withCounters.body.data.opening.fen).toBe(`${SICILIAN} 0 2`);
});

it('adds up the first moves for the starting position, which has no page', async () => {
  const { body } = await ask(START);
  const { opening, bands, named } = body.data;
  expect(opening).toBeNull();
  const { all } = bands;
  expect(all.moves[0].san).toBe('e4');
  expect(all.totalGames).toBe(all.white + all.draws + all.black);
  expect(all.moves.reduce((sum, m) => sum + m.games, 0)).toBe(all.totalGames);
  expect(named.d4.name).toBe("Queen's Pawn Game");
});

it('names the same parents, and flags the same shared names, as the HTML Google reads', () => {
  const ECOService = require('../../packages/api/src/services/eco-service');
  const PositionService = require('../../packages/api/src/services/position-service');
  const TreeService = require('../../packages/api/src/services/tree-service');
  const {
    buildLinks,
    readOpenings,
    resolveCanonicals,
  } = require('../../scripts/generate-seo-lookup');
  const eco = new ECOService();
  const positions = new PositionService(eco);
  const tree = new TreeService(eco);
  const rows = readOpenings();
  resolveCanonicals(rows);
  const canonicalOf = new Map(rows.filter((r) => r.canonical).map((r) => [r.fen, r.canonical]));
  const own = rows.filter((row) => !row.canonical);
  for (let i = 0; i < own.length; i += 41) {
    const { fen, sharesName } = own[i];
    const { trail, trail_cut, shares_name } = positions.describe(fen);
    const { ancestors, elided } = buildLinks(tree.getTreeContext(fen), canonicalOf);
    expect([fen, trail.map((t) => [t.fen, t.name])]).toEqual([fen, ancestors]);
    expect(Boolean(trail_cut)).toBe(elided);
    expect(Boolean(shares_name)).toBe(Boolean(sharesName));
  }
});

it('gives no numbers for an unnamed position, but names what is one move away', async () => {
  // 1.d4 d5 2.e3 c5: no page of its own, but 3.Nf3 has one.
  const { status, body } = await ask('rnbqkbnr/pp2pppp/8/2pp4/3P4/4P3/PPP2PPP/RNBQKBNR w KQkq -');
  expect(status).toBe(200);
  expect(body.data.opening).toBeNull();
  expect(body.data.bands).toBeNull();
  expect(body.data.named.Nf3.name).toBe("Queen's Pawn: Krause, Reversed QGD");
});

it('answers nonsense with 400, not a crash', async () => {
  expect((await ask('not a position')).status).toBe(400);
  expect((await ask('9/8/8/8/8/8/8/8 w - -')).status).toBe(400);
});

it('stays small enough to ask for on every move', async () => {
  const { gzipSync } = require('zlib');
  const { text } = await ask(SICILIAN);
  expect(gzipSync(text).length).toBeLessThan(6000);
});

it('is cached by the CDN', () => {
  const { headers } = require('../../vercel.json');
  const rule = headers.find((h) => h.source === '/api/openings/position/(.*)');
  expect(rule.headers[0].value).toMatch(/s-maxage=86400/);
});
