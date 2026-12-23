/**
 * The detail page titles itself, and React's <title> is the one Googlebot's
 * rendered DOM reads. For it to match the middleware's, the page payload has
 * to flag the pages the SEO lookup flags as sharing a name — by the same rule,
 * over the same rows.
 */
const request = require('supertest');
const express = require('express');
const { readOpenings, resolveCanonicals } = require('../../scripts/generate-seo-lookup');

const KINGS_PAWN_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const KINGS_PAWN_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const AMAR = 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 1 1';

let logSpy;
beforeAll(() => {
  logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterAll(() => logSpy.mockRestore());

describe('shares_name on the detail page payload', () => {
  const app = express();
  app.use('/api/openings', require('../../packages/api/src/routes/openings.routes'));
  const page = (fen) => request(app).get(`/api/openings/page/${encodeURIComponent(fen)}`);

  it('flags both pages called King’s Pawn Game', async () => {
    for (const fen of [KINGS_PAWN_E4, KINGS_PAWN_E4_E5]) {
      const res = await page(fen);
      expect(res.status).toBe(200);
      expect(res.body.data.opening.shares_name).toBe(true);
    }
  }, 30000);

  it('does not flag a name no other page has', async () => {
    const res = await page(AMAR);
    expect(res.status).toBe(200);
    expect(res.body.data.opening.shares_name).toBeUndefined();
  }, 30000);
});

describe('the API and the SEO lookup agree on every shared name', () => {
  it('flags exactly the rows the generator flags', () => {
    const { sharedNameFens } = require('../../packages/api/src/services/shared-names');
    const ECOService = require('../../packages/api/src/services/eco-service');

    const rows = readOpenings();
    resolveCanonicals(rows);
    const expected = rows.filter((row) => row.sharesName).map((row) => row.fen);

    const actual = [...sharedNameFens(new ECOService().getAllOpenings())];
    expect(expected.length).toBeGreaterThan(1500);
    expect(actual.sort()).toEqual(expected.sort());
  }, 60000);
});
