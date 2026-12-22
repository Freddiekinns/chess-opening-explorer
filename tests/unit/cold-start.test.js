/**
 * The first request on a fresh serverless instance pays for everything it
 * loads. These pin the work that request must not do.
 */
const fs = require('fs');

const videoReads = (spy) => spy.mock.calls.filter(([file]) => /video-index\.json$/.test(file));

afterEach(() => jest.restoreAllMocks());

it('caching a value does not serialise it', () => {
  const { SimpleCacheService } = require('../../packages/api/src/services/cache-service');
  const toJSON = jest.fn(() => ({}));

  new SimpleCacheService().getOrSet('big', () => ({ toJSON }));

  expect(toJSON).not.toHaveBeenCalled();
});

it('reads the video index when videos are asked for, not before, and once', async () => {
  const VideoAccessService = require('../../packages/api/src/services/video-access-service');
  const read = jest.spyOn(fs, 'readFileSync');

  const service = new VideoAccessService();
  expect(videoReads(read)).toHaveLength(0);

  await service.getVideosForPosition(
    'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
  );
  expect(service.getAllPositions().length).toBeGreaterThan(0);
  expect(videoReads(read)).toHaveLength(1);
});

it('reads the popularity file once', () => {
  jest.resetModules();
  const freshFs = require('fs');
  const read = jest.spyOn(freshFs, 'readFileSync');
  const stats = require('../../packages/api/src/services/popularity-stats-service');

  stats.getStatsForFen('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');

  expect(read.mock.calls.filter(([f]) => /popularity_stats\.json$/.test(f))).toHaveLength(1);
});
