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

it('answers one position from its block of the index exactly as the whole index does', async () => {
  const VideoAccessService = require('../../packages/api/src/services/video-access-service');
  const index = JSON.parse(
    fs.readFileSync(require('path').join(__dirname, '../../api/data/video-index.json'), 'utf8')
  );
  const positions = Object.values(index.positions).filter((p) => p.opening?.id);
  // Every 400th, plus the edges of the file, where a block search would slip.
  const sample = [...positions.filter((_, i) => i % 400 === 0), positions.at(-1)];
  const parse = jest.spyOn(JSON, 'parse');

  const service = new VideoAccessService();
  for (const { opening, videos } of sample) {
    expect(await service.getVideosForPosition(opening.id)).toEqual(videos);
  }

  const largest = Math.max(...parse.mock.calls.map(([text]) => text.length));
  expect(largest).toBeLessThan(1_000_000);
});
