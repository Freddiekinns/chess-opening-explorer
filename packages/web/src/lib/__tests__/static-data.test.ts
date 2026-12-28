import { createRequire } from 'node:module';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BoardPosition } from '../boardPosition';
import { browseFile, hashKey, packPosition, shardOf, unpackPosition } from '../staticFiles';

vi.mock('virtual:static-data', () => ({ default: '/assets/data-test' }));

/**
 * The files the build writes stand in for the API (lib/staticData.ts), so the
 * two have to say the same thing. These run the real services over the real data.
 */
const requireFromHere = createRequire(import.meta.url);
const services = '../../../../api/src/services';
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const SICILIAN = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -';
// 1.d4 c5 2.e4 d6: no name, but 3.d5 and 3.Nf3 each lead back to one.
const UNNAMED = 'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/8/PPP2PPP/RNBQKBNR w KQkq -';

let service: {
  lookup: (key: string) => BoardPosition;
  pageIndex: () => Map<string, { fen: string }>;
};
let keys: string[];

beforeAll(() => {
  ['log', 'warn'].forEach((m) => vi.spyOn(console, m as 'log').mockImplementation(() => {}));
  const Eco = requireFromHere(`${services}/eco-service.js`);
  const Position = requireFromHere(`${services}/position-service.js`);
  service = new Position(new Eco());
  keys = [...service.pageIndex().keys()];
}, 30000);

const json = (body: unknown) => new Response(JSON.stringify(body));
/** What a host with a catch-all route says about a file that isn't there. */
const missing = () => new Response('<!doctype html>', { headers: { 'content-type': 'text/html' } });

/** Serves the files as the build writes them, made as they are asked for. */
function host(url: string) {
  const [, shard] = url.match(/^\/assets\/data-test\/board\/positions\/(\d+)\.json$/) ?? [];
  if (shard) {
    const mine = keys.filter((key) => shardOf(key) === Number(shard));
    return json(Object.fromEntries(mine.map((key) => [key, packPosition(service.lookup(key))])));
  }
  if (url === '/assets/data-test/board/book.bin') {
    return new Response(Uint32Array.from(keys, hashKey).buffer as ArrayBuffer);
  }
  const [, key] = url.match(/^\/api\/openings\/position\/(.+)$/) ?? [];
  if (key) return json({ success: true, data: service.lookup(decodeURIComponent(key)) });
  return missing();
}

let asked: string[];
let answer: (url: string) => Response;
beforeEach(() => {
  asked = [];
  answer = host;
  vi.resetModules();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      asked.push(url);
      return answer(url);
    })
  );
});
afterEach(() => vi.unstubAllGlobals());

const api = () => asked.filter((url) => url.startsWith('/api/'));

describe('a position from the files', () => {
  it('packs to exactly what the API says, across the book', () => {
    for (let i = 0; i < keys.length; i += 97) {
      const said = JSON.parse(JSON.stringify(service.lookup(keys[i])));
      expect(unpackPosition(JSON.parse(JSON.stringify(packPosition(said))))).toEqual(said);
    }
  });

  it('answers a named position without the API', async () => {
    const { fetchPosition } = await import('../boardPosition');
    expect(await fetchPosition(SICILIAN)).toEqual(service.lookup(SICILIAN));
    expect(api()).toEqual([]);
  });

  it('works out what leads back to the book as the API does', async () => {
    const said = service.lookup(UNNAMED);
    expect(said.opening).toBeNull();
    expect(Object.keys(said.named).length).toBeGreaterThan(0);
    const { fetchPosition } = await import('../boardPosition');
    expect(await fetchPosition(UNNAMED)).toEqual(said);
    expect(api()).toEqual([]);
  });

  it('has the next moves in hand before one is played', async () => {
    const { fetchPosition, movesView, prefetchReplies } = await import('../boardPosition');
    const position = await fetchPosition(SICILIAN);
    prefetchReplies(position, movesView(position, 'all'));
    await vi.waitFor(() => expect(asked.length).toBeGreaterThan(3));
    await new Promise((resolve) => setTimeout(resolve, 50));
    asked = [];
    const next = position.named.Nf3.fen.split(' ').slice(0, 4).join(' ');
    expect((await fetchPosition(next)).opening?.name).toBe(position.named.Nf3.name);
    expect(asked).toEqual([]);
  });

  it('leaves a visitor saving data to ask for what they open', async () => {
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true } });
    const { prefetchPosition } = await import('../boardPosition');
    prefetchPosition(SICILIAN);
    expect(asked).toEqual([]);
  });

  it('asks the API when the files have gone, as in a tab older than a deploy', async () => {
    answer = (url) => (url.startsWith('/assets/') ? missing() : host(url));
    const { fetchPosition } = await import('../boardPosition');
    expect((await fetchPosition(SICILIAN)).opening?.name).toBe('Sicilian Defense');
    expect(api()).toHaveLength(1);
  });

  it('tries again after both failed', async () => {
    answer = () => missing();
    const { fetchPosition } = await import('../boardPosition');
    await expect(fetchPosition(SICILIAN)).rejects.toThrow();
    answer = host;
    expect((await fetchPosition(SICILIAN)).opening?.name).toBe('Sicilian Defense');
  });

  it('gives every named position a hash of its own', () => {
    expect(new Set(keys.map(hashKey)).size).toBe(keys.length);
    expect(keys).not.toContain(START);
  });
});

describe('videos and studies from the files', () => {
  const fen = `${SICILIAN} 0 2`;
  const video = { id: 'v' };
  const shelf = { family: { id: 'sicilian', name: 'Sicilian Defense' }, videos: [video] };
  const files = (own: object) => (url: string) =>
    url.includes('/resources/')
      ? json({ [SICILIAN]: { family: null, videos: [], courses: [], searchLinks: null, ...own } })
      : url.endsWith('/families/sicilian.json')
        ? json({ ...shelf, courses: [] })
        : missing();

  it('shows the position’s own', async () => {
    answer = files({ videos: [video] });
    const { fetchResources } = await import('../boardResources');
    const { videos, videoContext, courses } = await fetchResources(fen);
    expect(videos).toEqual([video]);
    expect(videoContext).toEqual({ source: 'position', family: null });
    expect(courses).toMatchObject({ courses: [], source: 'none' });
    expect(asked).toHaveLength(1);
  });

  it('shows the family’s, and says so, when it has none', async () => {
    answer = files({ videos: null, family: 'sicilian' });
    const { fetchResources } = await import('../boardResources');
    const { videos, videoContext } = await fetchResources(fen);
    expect(videos).toEqual([video]);
    expect(videoContext).toEqual({ source: 'family', family: shelf.family });
  });

  it('asks the API when the files have gone', async () => {
    answer = (url) =>
      url.startsWith('/api/openings/page/')
        ? json({ success: true, data: { videos: [video] } })
        : missing();
    const { fetchResources } = await import('../boardResources');
    expect((await fetchResources(fen)).videos).toEqual([video]);
  });
});

describe('the search slice', () => {
  it('comes from its file, and from the API without one', async () => {
    const row = { fen: 'f', name: 'n', eco: 'A00', moves: '' };
    answer = (url) =>
      url === '/assets/data-test/search/all.json' || url.includes('band=1800')
        ? json({ success: true, data: [row] })
        : missing();
    const { loadSearchIndex } = await import('../searchIndex');
    await loadSearchIndex(null);
    expect(api()).toEqual([]);
    await loadSearchIndex('1800');
    expect(api()).toEqual(['/api/openings/search-index?limit=1000&band=1800']);
  });
});

describe('a Discover view', () => {
  it('is asked for once, and again after a failure', async () => {
    const { readStaticBrowse } = await import('../staticData');
    answer = missing;
    expect(await readStaticBrowse('browse/x.json')).toBeNull();
    answer = () => json({ success: true, items: [] });
    expect(await readStaticBrowse('browse/x.json')).toMatchObject({ items: [] });
    await readStaticBrowse('browse/x.json');
    expect(asked).toHaveLength(2);
  });
});

describe('browseFile', () => {
  const view = { style: null, family: null, band: null, sort: 'popular', page: 1 };
  it('names one file for each view the build makes', () => {
    expect(browseFile(view)).toBe('browse/all.popular.1.json');
    expect(browseFile({ ...view, page: 3 })).toBe('browse/all.popular.3.json');
    expect(browseFile({ ...view, style: 'SHARP', band: '1800', sort: 'name' })).toBe(
      'browse/style.sharp.1800.name.1.json'
    );
    expect(browseFile({ ...view, family: 'kings-gambit' })).toBe(
      'browse/family.kings-gambit.popular.1.json'
    );
  });
  it('leaves the rest to the API', () => {
    expect(browseFile({ ...view, style: 'sharp', family: 'sicilian' })).toBeNull();
    expect(browseFile({ ...view, style: 'sharp', page: 2 })).toBeNull();
    expect(browseFile({ ...view, style: '../../x' })).toBeNull();
  });
});
