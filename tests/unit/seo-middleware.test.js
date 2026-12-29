const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..', '..');
const { shardForFen } = require('../../scripts/generate-seo-lookup');

// middleware.ts is TypeScript and imports siteConfig.ts, so it is bundled the
// way Vercel bundles it rather than stubbed — these tests then run the real
// edge handler against the real built index.html.
const compiled = new Map();

/**
 * Compile once, instantiate per call.
 *
 * middleware.ts keeps `seoShardCache` at module scope, so a single shared
 * instance carries a warm cache between tests — which silently voided the
 * fail-open tests: the FEN's shard was already resident, `fetch` was never
 * reached, and flipping `unavailable` to `missing` (the regression AGENTS.md
 * warns is catastrophic) left the whole file green. Every test gets its own
 * module, and therefore its own empty cache.
 */
function bundle(entry) {
  if (!compiled.has(entry)) {
    compiled.set(
      entry,
      esbuild.buildSync({
        entryPoints: [path.join(ROOT, entry)],
        bundle: true,
        format: 'cjs',
        platform: 'node',
        target: 'node18',
        write: false,
      }).outputFiles[0].text
    );
  }
  const module = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function('module', 'exports', 'require', compiled.get(entry))(
    module,
    module.exports,
    require
  );
  return module.exports;
}

const loadMiddleware = () => bundle('middleware.ts').default;
const loadSiteConfig = () => bundle('packages/web/src/lib/siteConfig.ts');

const SOURCE_INDEX = path.join(ROOT, 'packages', 'web', 'index.html');

/**
 * Vite lifts the module script out of <body> and into <head>, and production
 * middleware only ever sees that built shape — but only the source is
 * committed, and the backend CI job runs no build. Reading `dist/index.html`
 * therefore passed locally and ENOENT'd every test in this file on CI.
 *
 * So the built shape is derived from the committed source, and both shapes are
 * exercised: the `#root` swap has to survive a script before `</body>` and a
 * body that ends at `</div>`.
 */
function builtShape(source) {
  const built = source
    .replace(/\n\s*<script type="module" src="\/src\/main\.tsx"><\/script>/, '')
    .replace(
      '</head>',
      '  <script type="module" crossorigin src="/assets/index-B87xrc7G.js"></script>\n' +
        '    <link rel="stylesheet" crossorigin href="/assets/index-CJb08JiK.css">\n  </head>'
    );
  const body = built.slice(built.indexOf('<body>'));
  if (body.includes('<script')) throw new Error('builtShape left a script in <body>');
  return built;
}

const AMAR_FEN = 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 1 1';
// Same first four FEN fields as AMAR_FEN — the same board, reached by a
// different move order. This is the only kind of duplicate in the corpus.
const DUPLICATE_FEN = 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 3 2';
// The same board again, under a name and a description of its own, as 263 are.
const RENAMED_FEN = 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R b KQkq - 5 3';
const NO_STATS_FEN = 'rnbqkbnr/pppppppp/8/8/8/7N/PPPPPPPP/RNBQKB1R w KQkq - 0 8';
// Two different positions that share a name, as 2,071 real pages do.
const SHARED_A = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const SHARED_B = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

// A name carrying markup, so the escaping test has something to bite on.
const XSS_FEN = 'rnbqkbnr/pppppppp/8/8/7P/8/PPPPPPP1/RNBQKBNR b KQkq h3 0 1';
// A page whose breadcrumb was cut to root plus the nearest two.
const ELIDED_FEN = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2';
// Flagged elided with a single ancestor. The generator caps at three so it
// cannot currently produce this, but the cap and the renderer live in separate
// files and only this fixture stops them drifting apart silently.
const LONE_ELIDED_FEN = 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1';

const DESCRIPTION =
  'The Amar Opening is a highly unorthodox and provocative flank move, immediately placing a knight on the rim of the board. ' +
  'It cedes central control to Black in exchange for surprise value, aiming to steer the game into unusual channels.';

const SHARD = {
  [AMAR_FEN]: ['Amar Opening', 'A00', '1. Nh3', DESCRIPTION, 1533432, 0.4284, 0.0498, 0.5216, null, null, [[SHARED_A, "King's Pawn Game"]], [[SHARED_B, 'Paris Gambit'], [DUPLICATE_FEN, 'Amar Gambit']]], // prettier-ignore
  [NO_STATS_FEN]: ['Quiet Line', 'A00', '1. Nh3 e5', 'A sideline with no recorded games.'],
  [DUPLICATE_FEN]: ['Amar Opening', 'A00', '1. Nh3', DESCRIPTION, 12, 0.5, 0.1, 0.4, AMAR_FEN],
  [RENAMED_FEN]: ['Paris Opening', 'A00', '1. Nf3 Nf6 2. Ng1 Ng8 3. Nh3', 'The other record of this board.', 12, 0.5, 0.1, 0.4, AMAR_FEN], // prettier-ignore
  [SHARED_A]: ["King's Pawn Game", 'C20', '1. e4', 'The most played first move.', 3778178876, 0.5, 0.05, 0.45, null, 1], // prettier-ignore
  [SHARED_B]: ["King's Pawn Game", 'C20', '1. e4 e5', 'Black answers in kind.', 1501326875, 0.5, 0.05, 0.45, null, 1], // prettier-ignore
  [XSS_FEN]: ['Nasty Line', 'A00', '1. h4', 'A sideline.', 5, 0.5, 0.1, 0.4, null, null, [], [['f', '<script>alert(1)</script>']]], // prettier-ignore
  [ELIDED_FEN]: ['Deep Line', 'B90', '1. e4 c5', 'A deep line.', 99, 0.5, 0.1, 0.4, null, null, [[SHARED_A, 'Root'], [SHARED_B, 'Parent']], [], 1], // prettier-ignore
  [LONE_ELIDED_FEN]: ['Lone Line', 'A04', '1. Nf3', 'One ancestor.', 7, 0.5, 0.1, 0.4, null, null, [[SHARED_A, 'Only Root']], [], 1], // prettier-ignore
};

let middleware;
let sourceHtml;
let indexHtml;

beforeAll(() => {
  sourceHtml = fs.readFileSync(SOURCE_INDEX, 'utf-8');
});

beforeEach(() => {
  // Fresh module per test, so no test inherits another's warm shard cache.
  middleware = loadMiddleware();
  // Default to the shape production actually serves; the swap is re-checked
  // against the source shape in its own test below.
  indexHtml = builtShape(sourceHtml);
});

beforeEach(() => {
  global.fetch = jest.fn(async (input) => {
    // The handler passes a Request for pass-through and a URL for its own
    // subrequests, so normalise both.
    const url = input instanceof Request ? input.url : String(input);
    if (url.includes('/seo-lookup/')) {
      // Serve the fixture only for the shard the FEN actually hashes to.
      const shard = parseInt(url.split('/').pop().replace('.json', ''), 16);
      const subset = Object.fromEntries(
        Object.entries(SHARD).filter(([fen]) => shardForFen(fen) === shard)
      );
      return new Response(JSON.stringify(subset), { status: 200 });
    }
    // Everything else is a pass-through to the origin. vercel.json rewrites
    // every path that is not an API route or a static SEO file to index.html,
    // so the origin answers 200 here — a mock that 404d instead would make a
    // working pass-through look like a broken one.
    return new Response(indexHtml, { status: 200 });
  });
});

const get = (pathname) => middleware(new Request(`https://openingbook.xyz${pathname}`));

const openingUrl = (fen) => `/opening/${encodeURIComponent(fen)}`;

describe('SEO middleware — content in the HTML', () => {
  it('puts the opening name, moves and description in the body', async () => {
    const res = await get(openingUrl(AMAR_FEN));
    const html = await res.text();

    expect(res.status).toBe(200);
    expect(html).toContain('<h1');
    expect(html).toContain('Amar Opening');
    expect(html).toContain('ECO A00');
    expect(html).toContain('1. Nh3');
    // The whole description, not the 155-char meta truncation.
    expect(html).toContain('provocative flank move');
    expect(html).toContain('unusual channels');
  });

  it('renders real win rates and never a rate it does not have', async () => {
    const withStats = await (await get(openingUrl(AMAR_FEN))).text();
    expect(withStats).toContain('1,533,432 Lichess games');
    expect(withStats).toContain('White wins 43%');
    expect(withStats).toContain('Draw 5%');
    expect(withStats).toContain('Black wins 52%');

    const withoutStats = await (await get(openingUrl(NO_STATS_FEN))).text();
    expect(withoutStats).toContain('Quiet Line');
    expect(withoutStats).not.toContain('Win rate over');
    expect(withoutStats).not.toMatch(/White wins 0%/);
  });

  it.each([
    ['built (script hoisted to head)', (src) => builtShape(src)],
    ['source (script before </body>)', (src) => src],
  ])('leaves no stray markup when it swaps out the spinner — %s', async (_label, shape) => {
    indexHtml = shape(sourceHtml);
    const html = await (await get(openingUrl(AMAR_FEN))).text();

    expect(html).toContain('Amar Opening');
    expect(html).not.toContain('loading-spinner"></div>');
    // One #root, and every div it contains is closed exactly once.
    expect(html.match(/<div id="root">/g)).toHaveLength(1);
    const body = html.slice(html.indexOf('<body>'), html.indexOf('</body>'));
    expect((body.match(/<div/g) || []).length).toBe((body.match(/<\/div>/g) || []).length);
  });

  it('keeps the app script that boots React', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    expect(html).toMatch(/<script type="module"[^>]*src="\/assets\//);
  });
});

describe('SEO middleware — meta and canonicals', () => {
  it('uses the opening own description, not the boilerplate template', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    const description = html.match(/<meta name="description" content="([^"]*)"/)[1];

    expect(description).toContain('highly unorthodox');
    expect(description).not.toContain('Learn key ideas, watch videos');
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it('falls back to a built description only when the opening has none', async () => {
    const html = await (await get(openingUrl(NO_STATS_FEN))).text();
    const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
    expect(description).toContain('sideline with no recorded games');
  });

  it('self-canonicalises a page that owns its name', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];
    expect(canonical).toBe(`https://openingbook.xyz${openingUrl(AMAR_FEN)}`);
  });

  it('points a duplicate position at the URL that owns the board', async () => {
    const html = await (await get(openingUrl(DUPLICATE_FEN))).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];
    const ogUrl = html.match(/<meta property="og:url" content="([^"]*)"/)[1];

    expect(canonical).toBe(`https://openingbook.xyz${openingUrl(AMAR_FEN)}`);
    // og:url still describes the page that was requested.
    expect(ogUrl).toBe(`https://openingbook.xyz${openingUrl(DUPLICATE_FEN)}`);
  });

  // Two pages sharing a name are different positions, not duplicates. Folding
  // them onto one URL de-indexed 1,677 real pages carrying 6.65 billion games,
  // including King's Pawn Game at 1.e4 e5 (1.5B). They keep their URLs; it is
  // the title that has to tell them apart.
  it('keeps both pages that share a name, and separates them by title', async () => {
    const a = await (await get(openingUrl(SHARED_A))).text();
    const b = await (await get(openingUrl(SHARED_B))).text();

    const titleOf = (html) => html.match(/<title>([^<]*)<\/title>/)[1];
    const canonicalOf = (html) => html.match(/<link rel="canonical" href="([^"]*)"/)[1];

    // An apostrophe needs no escaping in text content or a double-quoted
    // attribute, so it survives verbatim.
    expect(titleOf(a)).toBe("King's Pawn Game: 1. e4 (C20) — Opening Book");
    expect(titleOf(b)).toBe("King's Pawn Game: 1. e4 e5 (C20) — Opening Book");
    expect(titleOf(a)).not.toBe(titleOf(b));

    // Neither is canonicalised away.
    expect(canonicalOf(a)).toBe(`https://openingbook.xyz${openingUrl(SHARED_A)}`);
    expect(canonicalOf(b)).toBe(`https://openingbook.xyz${openingUrl(SHARED_B)}`);
  });

  it('leaves an unshared name alone in the title', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    expect(html).toContain('<title>Amar Opening (A00) — Opening Book</title>');
  });

  it('emits structured data naming the opening', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    const parsed = JSON.parse(
      jsonLd
        .replace(/\\u003c/g, '<')
        .replace(/\\u003e/g, '>')
        .replace(/\\u0026/g, '&')
    );

    expect(parsed['@type']).toBe('WebPage');
    expect(parsed.name).toBe('Amar Opening');
    expect(parsed.about.name).toBe('Amar Opening');
  });

  // `%2F` and `/` are different paths, but the middleware decodes both to the
  // same FEN and serves the same page. Echoing the request path into the
  // canonical made every opening a second self-canonical page at the
  // slash-separated address.
  it('canonicalises a slash-separated FEN to the encoded URL the sitemap lists', async () => {
    const res = await get(`/opening/${AMAR_FEN.replace(/ /g, '%20')}`);
    const html = await res.text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];

    expect(res.status).toBe(200);
    expect(canonical).toBe(`https://openingbook.xyz${openingUrl(AMAR_FEN)}`);
  });

  it('keeps exactly one title, description and canonical', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/<meta name="description"/g)).toHaveLength(1);
    expect(html.match(/<link rel="canonical"/g)).toHaveLength(1);
  });
});

describe('SEO middleware — unknown positions', () => {
  it('404s an unknown FEN instead of serving the landing page at 200', async () => {
    const res = await get(openingUrl('8/8/8/8/8/8/8/8 w - - 0 1'));
    const html = await res.text();

    expect(res.status).toBe(404);
    expect(html).toContain('Opening not found');
    expect(res.headers.get('cache-control')).toContain('s-maxage=3600');
  });

  it('404s a malformed FEN encoding rather than throwing', async () => {
    const res = await get('/opening/%E0%A4%A');
    expect(res.status).toBe(404);
  });
});

describe('SEO middleware — shard failure must fail open', () => {
  // 404ing on a transient CDN miss would take every opening page in the shard
  // out of the index, which is the failure this whole change exists to undo.
  let shardRequests;

  const failShardWith = (shardResponse) => {
    shardRequests = 0;
    global.fetch = jest.fn(async (input) => {
      const url = input instanceof Request ? input.url : String(input);
      if (url.includes('/seo-lookup/')) {
        shardRequests++;
        return shardResponse();
      }
      return new Response(indexHtml, { status: 200 });
    });
  };

  // Each of these asserts the shard was actually requested. Without it the
  // suite passed against a middleware whose fail-open branch had been deleted,
  // because a warm module-level cache meant fetch was never called.
  it.each([
    ['404s', () => new Response('', { status: 404 })],
    [
      'throws',
      () => {
        throw new Error('network');
      },
    ],
    ['is not valid JSON', () => new Response('<html>oops</html>', { status: 200 })],
    ['is JSON but not an object', () => new Response('null', { status: 200 })],
  ])('serves 200, not 404, when the shard %s', async (_label, response) => {
    failShardWith(response);
    const res = await get(openingUrl(AMAR_FEN));
    const html = await res.text();

    expect(shardRequests).toBeGreaterThan(0);
    expect(res.status).toBe(200);
    expect(html).not.toContain('Opening not found');
  });

  // The FEN is known even when its shard is not: a degraded page must not
  // become the slash-separated address's own canonical either.
  it('canonicalises a slash-separated FEN to the encoded URL when the shard is down', async () => {
    failShardWith(() => new Response('', { status: 500 }));
    const html = await (await get(`/opening/${AMAR_FEN.replace(/ /g, '%20')}`)).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];

    expect(shardRequests).toBeGreaterThan(0);
    expect(canonical).toBe(`https://openingbook.xyz${openingUrl(AMAR_FEN)}`);
  });

  it('holds a degraded response for a minute, not a day', async () => {
    failShardWith(() => new Response('', { status: 500 }));
    const res = await get(openingUrl(AMAR_FEN));

    expect(shardRequests).toBeGreaterThan(0);
    // The body carries the landing page's boilerplate; caching that for a day
    // would pin identical metadata onto every URL in the shard.
    expect(res.headers.get('cache-control')).toBe('s-maxage=60, stale-while-revalidate=60');
  });

  it('still 404s when the shard loads and the FEN is genuinely absent', async () => {
    const res = await get(openingUrl('8/8/8/8/8/8/8/8 w - - 0 1'));
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toContain('s-maxage=3600');
  });

  it('caches a good page for a day', async () => {
    const res = await get(openingUrl(AMAR_FEN));
    expect(res.headers.get('cache-control')).toBe('s-maxage=86400, stale-while-revalidate=604800');
  });
});

describe('SEO middleware — agrees with the React page', () => {
  // React 19 hoists OpeningDetailPage's <meta> into <head> beside the one the
  // middleware wrote, so the two descriptions have to be the same string.
  const { buildOpeningDescription } = loadSiteConfig();

  it('builds its description with the shared helper', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    const rendered = html.match(/<meta name="description" content="([^"]*)"/)[1];

    expect(rendered).toBe(
      buildOpeningDescription({
        name: 'Amar Opening',
        eco: 'A00',
        moves: '1. Nh3',
        description: DESCRIPTION,
      })
    );
  });

  it('emits exactly one canonical, because the page no longer renders one', async () => {
    const page = fs.readFileSync(
      path.join(ROOT, 'packages', 'web', 'src', 'pages', 'OpeningDetailPage.tsx'),
      'utf-8'
    );
    expect(page).not.toMatch(/rel="canonical"/);
    expect(page).not.toMatch(/property="og:url"/);
  });

  it('nor does the page the board is on, which is the home page as well', async () => {
    const page = fs.readFileSync(
      path.join(ROOT, 'packages', 'web', 'src', 'pages', 'BoardHomePage.tsx'),
      'utf-8'
    );
    const head = page.slice(page.indexOf('const OpeningHead'));
    expect(head).toContain('buildOpeningDescription');
    expect(head).not.toMatch(/rel="canonical"/);
    expect(head).not.toMatch(/property="og:url"/);
  });
});

describe('SEO middleware — untouched routes', () => {
  it('still titles the analyse page and leaves its body alone', async () => {
    const res = await get('/analyse');
    const html = await res.text();

    expect(res.status).toBe(200);
    expect(html).toContain('Analyse Your Games');
    expect(html).toContain('loading-spinner');
  });

  it('redirects the legacy vercel host to the canonical domain', async () => {
    const res = await middleware(new Request('https://openingbook.vercel.app/opening/anything'));
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toContain('https://openingbook.xyz/');
  });
});

describe('SEO middleware — paths that are not pages', () => {
  /**
   * App.tsx renders LandingPage for `*`, so before this branch every typo and
   * every stale URL answered 200 with the landing page behind it. Search
   * Console was reporting 42 of them as soft 404s.
   */
  it('404s a path that is not a route instead of serving the landing page', async () => {
    const res = await get('/some-random-page');
    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).toContain('Page not found');
  });

  it.each([['/'], ['/analyse'], ['/repertoire']])('still serves %s at 200', async (pathname) => {
    const res = await get(pathname);
    expect(res.status).toBe(200);
  });

  /**
   * The matcher already excludes every static file the build emits, but a 404
   * served over a real asset is a worse failure than a soft 404 — so anything
   * that looks like a file is handed straight to the origin.
   */
  it('passes a path with a file extension through to the origin', async () => {
    const res = await get('/manifest.webmanifest');
    expect(res.status).not.toBe(404);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://openingbook.xyz/manifest.webmanifest' })
    );
  });

  it('does not 404 an opening that exists', async () => {
    const res = await get(openingUrl(AMAR_FEN));
    expect(res.status).toBe(200);
  });
});

describe('SEO middleware — trailing slashes', () => {
  /**
   * React Router treats `/analyse/` and `/analyse` as one route, so a bare
   * string compare against STATIC_ROUTES 404s a live page. The first version
   * of the not-found branch did exactly that: `/analyse/` and `/repertoire/`
   * went from 200 to a hard 404, on a change whose whole purpose is indexing.
   *
   * Redirected rather than served, so each page keeps one URL.
   */
  it.each([['/analyse/'], ['/repertoire/'], ['/personal-explorer/']])(
    'redirects %s to its canonical form instead of 404ing it',
    async (pathname) => {
      const res = await get(pathname);
      expect(res.status).toBe(308);
      expect(res.headers.get('location')).toBe(`https://openingbook.xyz${pathname.slice(0, -1)}`);
    }
  );

  it('keeps the query string when it redirects', async () => {
    const res = await middleware(new Request('https://openingbook.xyz/analyse/?user=fred'));
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe('https://openingbook.xyz/analyse?user=fred');
  });

  it('leaves the root alone — / is not a trailing slash', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
  });

  it('still 404s an unknown path that happens to end in a slash', async () => {
    const res = await get('/no-such-page/');
    expect(res.status).toBe(308);
    const followed = await get('/no-such-page');
    expect(followed.status).toBe(404);
  });

  it('redirects a slashed opening URL rather than 404ing the position', async () => {
    const res = await get(`${openingUrl(AMAR_FEN)}/`);
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe(`https://openingbook.xyz${openingUrl(AMAR_FEN)}`);
  });
});

describe('SEO middleware — internal links in the pre-render', () => {
  /**
   * The navigator links exist only in the React render, so the pre-hydration
   * body was a dead end and the sitemap was Google's only route into the
   * corpus. 3,615 pages sat in "Discovered - currently not indexed".
   */
  const rootOf = (html) => html.slice(html.indexOf('<div id="root">'), html.indexOf('</body>'));

  it('renders the ancestor breadcrumb as real anchors', async () => {
    const body = rootOf(await (await get(openingUrl(AMAR_FEN))).text());

    expect(body).toContain('Part of:');
    expect(body).toContain(`href="/opening/${encodeURIComponent(SHARED_A)}"`);
    expect(body).toContain("King's Pawn Game");
  });

  it('renders the related lines as real anchors', async () => {
    const body = rootOf(await (await get(openingUrl(AMAR_FEN))).text());

    expect(body).toContain('Related lines:');
    expect(body).toContain(`href="/opening/${encodeURIComponent(SHARED_B)}"`);
    expect(body).toContain('Paris Gambit');
    expect(body).toContain('Amar Gambit');
  });

  it('escapes a name that contains markup rather than injecting it', async () => {
    const html = await (await get(openingUrl(XSS_FEN))).text();
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });

  it('marks a cut trail with an ellipsis rather than implying it is complete', async () => {
    const body = rootOf(await (await get(openingUrl(ELIDED_FEN))).text());
    expect(body).toContain('Part of:');
    expect(body).toContain('…');
  });

  it('does not dangle an ellipsis off a one-item trail', async () => {
    // "Part of: Only Root › …" trailing off into nothing, in the HTML a
    // crawler reads. Unreachable from today's generator, which is exactly why
    // it needs a fixture rather than a comment.
    const body = rootOf(await (await get(openingUrl(LONE_ELIDED_FEN))).text());
    expect(body).toContain('Only Root');
    expect(body).not.toContain('…');
  });

  it('does not draw an ellipsis on a complete trail', async () => {
    const body = rootOf(await (await get(openingUrl(AMAR_FEN))).text());
    const partOf = body.slice(body.indexOf('Part of:'), body.indexOf('Related lines:'));
    expect(partOf).not.toContain('…');
  });

  it('omits both rows entirely for an opening with no links', async () => {
    const body = rootOf(await (await get(openingUrl(NO_STATS_FEN))).text());

    expect(body).toContain('Quiet Line');
    expect(body).not.toContain('Part of:');
    expect(body).not.toContain('Related lines:');
  });

  it('leaves the body well-formed with the link rows present', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    const body = html.slice(html.indexOf('<body>'), html.indexOf('</body>'));
    expect((body.match(/<div/g) || []).length).toBe((body.match(/<\/div>/g) || []).length);
    expect((body.match(/<a /g) || []).length).toBe((body.match(/<\/a>/g) || []).length);
  });
});

describe('SEO middleware — route preloads', () => {
  const link = (href) => `<link rel="modulepreload" crossorigin href="${href}" data-route-preload>`;
  const files = {
    landing: ['/assets/L.js'],
    analyse: ['/assets/A.js'],
    repertoire: ['/assets/R.js'],
    opening: ['/assets/O.js'],
  };

  // What vite-plugins/firstLoad.ts writes; the source index.html has neither.
  beforeEach(() => {
    indexHtml = indexHtml.replace(
      '</head>',
      `${link('/assets/L.js')}<script type="application/json" id="route-preloads">${JSON.stringify(files)}</script></head>`
    );
  });

  it.each([
    ['/analyse', '/assets/A.js'],
    ['/repertoire', '/assets/R.js'],
  ])('%s asks for its own files, not the landing page’s', async (pathname, file) => {
    const html = await (await get(pathname)).text();
    expect(html).toContain(link(file));
    expect(html).not.toContain(link('/assets/L.js'));
  });

  it('asks for an opening’s data at the URL the page will fetch', async () => {
    const html = await (await get(openingUrl(AMAR_FEN))).text();
    expect(html).toContain(link('/assets/O.js'));
    expect(html).toContain(
      `<link rel="preload" as="fetch" crossorigin href="/api/openings/page/${encodeURIComponent(AMAR_FEN)}" data-route-preload>`
    );
  });

  // The board's page looks an opening up by its board, so it describes the
  // record that owns it. React adds its description beside this one.
  it('describes a second address as the page there will', async () => {
    const own = await (await get(openingUrl(RENAMED_FEN))).text();
    expect(own).toContain('<title>Paris Opening');
    expect(own).toContain('The other record of this board.');

    middleware = loadMiddleware();
    indexHtml = indexHtml.replace(
      JSON.stringify(files),
      JSON.stringify({ ...files, positions: '/assets/data-abc' })
    );
    const board = await (await get(openingUrl(RENAMED_FEN))).text();
    expect(board).toContain('<title>Amar Opening');
    expect(board).toContain('The Amar Opening is a highly unorthodox');
    expect(board).not.toContain('Paris Opening');
    expect(board).not.toContain('The other record of this board.');
    expect(board).toContain(`href="https://openingbook.xyz${openingUrl(AMAR_FEN)}"`);
  });

  it('asks for no data on an opening that does not exist', async () => {
    const res = await get(openingUrl('8/8/8/8/8/8/8/8 w - - 0 1'));
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain('/api/openings/page/');
  });
});

// index.html carries the home page's first screen (vite-plugins/homeShell.ts),
// and it is every route's document. Left in, 12,377 pages would open on the
// home page and say so to a crawler.
describe('SEO middleware — the home page’s first screen', () => {
  const HOME = 'Find an opening to explore';
  beforeEach(() => {
    const piece = (html) => `<!--home-shell-->${html}<!--/home-shell-->`;
    indexHtml = indexHtml
      .replace('</head>', `${piece('<link rel="stylesheet" href="/assets/home.css">')}</head>`)
      .replace('<div id="root">', `<div id="root">${piece(`<div><h1>${HOME}</h1></div>`)}`);
  });

  it('is on the home page', async () => {
    expect(await (await get('/')).text()).toContain(HOME);
  });

  it.each([
    ['/analyse'],
    ['/repertoire'],
    ['/some-random-page'],
    [openingUrl(AMAR_FEN)],
    [openingUrl('8/8/8/8/8/8/8/8 w - - 0 1')],
  ])('is not on %s', async (pathname) => {
    const html = await (await get(pathname)).text();
    expect(html).not.toContain(HOME);
    expect(html).not.toContain('/assets/home.css');
    expect(html).toContain('<div id="root">');
  });

  it('is not on an opening whose details did not load', async () => {
    const answer = global.fetch;
    global.fetch = jest.fn(async (input, init) =>
      String(input.url ?? input).includes('/seo-lookup/')
        ? new Response('', { status: 503 })
        : answer(input, init)
    );
    const res = await get(openingUrl(AMAR_FEN));
    expect(res.status).toBe(200);
    expect(await res.text()).not.toContain(HOME);
  });
});

describe('SEO middleware — its own requests to the origin', () => {
  // A preview deployment answers a request without the visitor's cookie with
  // Vercel's sign-in page, at 200. Served as index.html that is a blank page.
  it.each([['/repertoire'], ['/analyse'], [openingUrl(AMAR_FEN)], ['/some-random-page']])(
    '%s sends the visitor’s cookie with each one',
    async (pathname) => {
      await middleware(
        new Request(`https://openingbook.xyz${pathname}`, { headers: { cookie: 'a=1' } })
      );
      const calls = global.fetch.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      calls.forEach(([input, init]) =>
        expect(new Request(input, init).headers.get('cookie')).toBe('a=1')
      );
    }
  );

  // `stale-while-revalidate` reaches the browser from here. An old copy names
  // files the next deployment does not have.
  it('keeps the origin’s caching rule on /repertoire', async () => {
    const rule = 'public, max-age=0, must-revalidate';
    global.fetch = jest.fn(
      async () => new Response(indexHtml, { headers: { 'cache-control': rule } })
    );
    expect((await get('/repertoire')).headers.get('cache-control')).toBe(rule);
  });

  it('hands on a failed page instead of serving it at 200', async () => {
    global.fetch = jest.fn(async () => new Response('down', { status: 503 }));
    const res = await get('/repertoire');
    expect(res.status).toBe(503);
    expect(res.headers.get('cache-control')).toBeNull();
  });
});
