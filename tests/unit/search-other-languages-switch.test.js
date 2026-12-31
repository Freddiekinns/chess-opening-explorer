/** Names in other languages stay off for visitors until the owner switches them on. */
const request = require('supertest');
const express = require('express');

const mockSearch = jest.fn();
jest.mock('../../packages/api/src/services/search-service', () => ({
  search: (...args) => mockSearch(...args),
}));

const app = express();
app.use('/', require('../../packages/api/src/routes/openings.routes'));

describe('the other-languages switch', () => {
  const env = process.env.VERCEL_ENV;
  beforeEach(() => mockSearch.mockReset().mockResolvedValue({ results: [], totalResults: 0 }));
  afterEach(() => {
    if (env === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = env;
  });

  test.each([
    ['production', '', undefined],
    ['production', '&lab=names', true],
    ['preview', '', true],
  ])('on %s with "%s" asks for %s', async (vercelEnv, lab, expected) => {
    process.env.VERCEL_ENV = vercelEnv;
    await request(app).get(`/semantic-search?q=siciliana${lab}`).expect(200);
    expect(mockSearch.mock.calls[0][1].otherLanguages).toBe(expected);
  });
});
