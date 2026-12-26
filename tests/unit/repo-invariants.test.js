/**
 * Guard tests for the rules in AGENTS.md that were, until now, only prose.
 *
 * Each of these encodes a regression that already happened once. A rule
 * written down is advisory; a rule with a test behind it is deterministic,
 * and the failure message is the place to explain why rather than the file
 * the reader is about to edit.
 */
const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');

describe('vercel.json does not own the explorer route s headers', () => {
  const vercel = JSON.parse(read('vercel.json'));

  /**
   * `explorer.routes.js` sets Cache-Control per band — 7d masters, 24h rating
   * bands, no-store on failure. Vercel config headers override what a function
   * sends, so a single entry here would flatten all three to one TTL and
   * silently burn the 25 req/min Lichess token allowance.
   *
   * Matched as patterns rather than compared as prefixes: a broad
   * `/api/(.*)` entry is the likelier regression and would not start with
   * `/api/explorer`.
   */
  const covers = (source, pathname) => {
    const pattern = source.replace(/:[A-Za-z0-9_]+\*/g, '.*').replace(/:[A-Za-z0-9_]+/g, '[^/]+');
    return new RegExp(`^${pattern}$`).test(pathname);
  };

  test('no headers entry matches /api/explorer', () => {
    const matching = (vercel.headers || [])
      .map((h) => h.source)
      .filter((source) => covers(source, '/api/explorer'));
    expect(matching).toEqual([]);
  });

  test('the guard above would catch a broad /api entry', () => {
    expect(covers('/api/(.*)', '/api/explorer')).toBe(true);
  });

  // Guards the test above against being satisfied by deleting the route.
  test('the explorer rewrite still exists', () => {
    const sources = (vercel.rewrites || []).map((r) => r.source);
    expect(sources).toContain('/api/explorer');
  });
});

describe('what cannot change within a deployment is cached for longer than a visit', () => {
  /**
   * Measured 2026-11-12: every `/assets/` file went out `max-age=0`, so each
   * page view revalidated every chunk it already held, and the data routes
   * expired at the edge after an hour, so the first visitor after a quiet spell
   * waited on a cold function (2.8 s for the landing page's `/browse`).
   *
   * Neither can go stale. Vite names an asset by a hash of its content, and the
   * data routes read JSON files that ship with the deployment — Vercel's CDN
   * keys its cache on the deployment, so a deploy starts from an empty one.
   * A route whose answer can change between deploys does not belong in
   * `deploymentScoped`: `/api/explorer` and `/api/openings/random` are not.
   */
  const vercel = JSON.parse(read('vercel.json'));
  const cacheControl = (source) =>
    (vercel.headers || [])
      .find((h) => h.source === source)
      ?.headers.find((h) => h.key === 'Cache-Control')?.value;
  const seconds = (value, directive) =>
    Number(new RegExp(`(?:^|[\\s,])${directive}=(\\d+)`).exec(value || '')?.[1] ?? 0);

  const DAY = 86400;
  const deploymentScoped = [
    '/api/openings/search-index',
    '/api/openings/browse',
    '/api/openings/semantic-search',
    '/api/openings/page/(.*)',
    '/api/openings/position/(.*)',
    '/api/openings/fen/(.*)',
    '/api/families',
  ];

  test('hashed build assets are immutable for a year', () => {
    const value = cacheControl('/assets/(.*)');
    expect(seconds(value, 'max-age')).toBe(365 * DAY);
    expect(value).toContain('immutable');
  });

  test.each(deploymentScoped)('%s stays at the edge a day, and a week stale', (source) => {
    const value = cacheControl(source);
    expect(seconds(value, 's-maxage')).toBeGreaterThanOrEqual(DAY);
    expect(seconds(value, 'stale-while-revalidate')).toBeGreaterThanOrEqual(7 * DAY);
  });
});

describe('every response carries the standard security headers', () => {
  /**
   * helmet() sits in server.js, which production never runs: Vercel serves the
   * static build and the function wrappers, so until 2026-12-22 the live site
   * sent HSTS and nothing else. vercel.json is where headers reach both.
   *
   * `/api/explorer` is left out because the guard above allows it no entry.
   */
  const vercel = JSON.parse(read('vercel.json'));
  const headersFor = (pathname) =>
    Object.fromEntries(
      (vercel.headers || [])
        .filter((h) => new RegExp(`^${h.source}$`).test(pathname))
        .flatMap((h) => h.headers.map(({ key, value }) => [key, value]))
    );

  const paths = [
    '/',
    '/analyse',
    '/opening/rnbqkbnr%2Fpppppppp%2F8%2F8%2F4P3%2F8%2FPPPP1PPP%2FRNBQKBNR%20b%20KQkq%20-%200%201',
    '/api/openings/browse',
    '/api/personal/games',
    '/assets/index-abc123.js',
    '/sitemap-index.xml',
  ];

  test.each(paths)('%s', (pathname) => {
    expect(headersFor(pathname)).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      'Permissions-Policy': expect.stringContaining('camera=()'),
      'Content-Security-Policy-Report-Only': expect.stringContaining("default-src 'self'"),
    });
  });

  // Config headers override a function's own, so a TTL on the site-wide rule
  // would flatten every route's caching at once.
  test('they bring no Cache-Control with them', () => {
    expect(headersFor('/')).not.toHaveProperty('Cache-Control');
    expect(headersFor('/api/personal/games')).not.toHaveProperty('Cache-Control');
  });

  const policy = Object.fromEntries(
    (headersFor('/')['Content-Security-Policy-Report-Only'] || '')
      .split(';')
      .map((d) => d.trim().split(/\s+/))
      .map(([name, ...sources]) => [name, sources])
  );

  // Each origin is checked against the file that uses it, so moving a host in
  // the code without the policy fails here, not in a visitor's console.
  test.each([
    ['frame-src', 'https://www.youtube-nocookie.com', 'components/detail/VideoGallery.tsx'],
    ['connect-src', 'https://eu.i.posthog.com', 'lib/analytics.ts'],
  ])('%s allows %s', (directive, origin, file) => {
    expect(read(`packages/web/src/${file}`)).toContain(origin);
    expect(policy[directive]).toContain(origin);
  });

  test('img-src allows the video thumbnails', () => {
    expect(policy['img-src']).toContain('https://i.ytimg.com');
  });

  // posthog-js derives this host from api_host and loads its config from it.
  test.each(['script-src', 'connect-src'])('%s allows the PostHog asset host', (directive) => {
    expect(policy[directive]).toContain('https://eu-assets.i.posthog.com');
  });

  test('scripts are never allowed inline', () => {
    expect(policy['script-src']).toBeDefined();
    expect(policy['script-src']).not.toContain("'unsafe-inline'");
  });
});

describe('the middleware matcher lets the static SEO files through', () => {
  /**
   * The matcher is a broad negative lookahead, so anything not named in it
   * goes through the Edge function — including files Google fetches directly.
   * When these fell out of the exclusions in the 2026-03-29 refactor, Search
   * Console reported the sitemap as "Couldn't fetch / Type: Unknown".
   *
   * Asserting the real pattern's behaviour rather than its text, so a rewrite
   * that keeps the exclusions but reshapes the regex still passes.
   */
  const source = read('middleware.ts');
  const block = source.match(/matcher:\s*\[([\s\S]*?)\]/);
  const entries = block ? [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];

  test('the matcher is where this test expects to find it', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  // Every entry, not just the first: a second entry is what would re-admit
  // the static files while a first-entry-only check stayed green.
  const matches = (pathname) => entries.some((e) => new RegExp(`^${e}$`).test(pathname));

  test.each([
    ['/robots.txt'],
    ['/sitemap.xml'],
    ['/sitemap-index.xml'],
    ['/sitemaps/openings-0.xml'],
    ['/favicon.ico'],
    ['/brand/icon-512.png'],
    ['/brand/site.webmanifest'],
  ])('the middleware does not intercept %s', (pathname) => {
    expect(matches(pathname)).toBe(false);
  });

  test('the middleware still runs for opening pages', () => {
    expect(matches('/opening/rnbqkbnr-pppppppp-8-8-4P3-8-PPPP1PPP-RNBQKBNR-b-KQkq-e3-0-1')).toBe(
      true
    );
  });
});

describe('description is not a fuzzy search key', () => {
  /**
   * Fuse over `description` scored a third of the corpus as matches —
   * "sicilian" hit 4,269 of 12,377 openings — and cost 850–2,800ms a query.
   * Literal name matching answers the same queries in 2–5ms; every
   * re-ranking pass that used to exist downstream was there to undo this.
   */
  const { FUSE_OPTIONS } = require('../../packages/api/src/services/search/SearchConstants');

  test('FUSE_OPTIONS.keys covers name and style_tags only', () => {
    const keys = FUSE_OPTIONS.keys.map((k) => (typeof k === 'string' ? k : k.name));
    expect(keys.sort()).toEqual(['name', 'style_tags']);
  });
});

describe('the middleware reads the shared route list', () => {
  /**
   * The Record<StaticRoute, ReactElement> in App.tsx stops the app and the
   * constant drifting. Nothing but this stops the *middleware* quietly going
   * back to a hardcoded list, which is how it would start 404ing a real page.
   */
  const source = read('middleware.ts');

  test('middleware.ts imports STATIC_ROUTES from siteConfig', () => {
    expect(source).toMatch(
      /import\s*{[^}]*STATIC_ROUTES[^}]*}\s*from\s*'\.\/packages\/web\/src\/lib\/siteConfig'/s
    );
  });

  test('middleware.ts does not keep its own literal route list', () => {
    expect(source).not.toMatch(/\[\s*'\/'\s*,\s*'\/analyse'/);
  });
});

describe('/personal-explorer redirects at the edge, not in the browser', () => {
  /**
   * It used to render a component that called window.location.replace, so the
   * URL answered 200 and then moved — the same "status that lies about what
   * this URL is" failure as a soft 404, and Google reads a 200-then-client-
   * redirect as a weak signal where a 301 is unambiguous. Vercel resolves
   * redirects before middleware, so config is the right home for it.
   */
  const vercel = JSON.parse(read('vercel.json'));
  const app = read('packages/web/src/App.tsx');

  test('vercel.json redirects it permanently to /analyse', () => {
    const rule = (vercel.redirects || []).find((r) => r.source === '/personal-explorer');
    expect(rule).toBeDefined();
    expect(rule.destination).toBe('/analyse');
    expect(rule.permanent).toBe(true);
  });

  test('the www redirect it was modelled on is still there', () => {
    const sources = (vercel.redirects || []).map((r) => r.source);
    expect(sources).toContain('/:path*');
  });

  test('App.tsx no longer routes it', () => {
    expect(app).not.toContain('/personal-explorer');
    expect(app).not.toContain('AnalyseRedirect');
  });
});

describe('Dependabot branches do not deploy to Vercel', () => {
  /**
   * Every deployment stores its own copy of the ~78 MB `api/data` in each
   * function. The 2026-08-30 Dependabot pass shipped ~100 previews nobody read,
   * and Functions Storage reached 7.98 of Hobby's 10 GB.
   *
   * `**`, not `*`: Vercel matches with minimatch, and Dependabot branches are
   * `dependabot/npm_and_yarn/<name>` — two segments past the prefix.
   */
  const vercel = JSON.parse(read('vercel.json'));

  test('git.deploymentEnabled turns off dependabot/**', () => {
    expect(vercel.git?.deploymentEnabled?.['dependabot/**']).toBe(false);
  });
});

describe('jsdom is declared at the root, in step with packages/web', () => {
  /**
   * vitest is hoisted to the root `node_modules`, so its `import('jsdom')`
   * resolves from there and never sees `packages/web/node_modules/jsdom`. It
   * worked for months on an optional peer npm happened to install; #100's
   * lockfile regeneration dropped it and took the frontend suite from 592
   * passing to "no tests".
   */
  const rootPkg = JSON.parse(read('package.json'));
  const webPkg = JSON.parse(read('packages/web/package.json'));

  test('the root devDependency exists and matches the web range', () => {
    const webRange = webPkg.devDependencies?.jsdom ?? webPkg.dependencies?.jsdom;
    expect(rootPkg.devDependencies?.jsdom).toBeDefined();
    expect(rootPkg.devDependencies.jsdom).toBe(webRange);
  });
});

describe('vitest is declared at the root, in step with packages/web', () => {
  /**
   * jest-dom lives in the root `node_modules` and types its matchers by
   * augmenting the `vitest` module, resolved from there. #162's lockfile
   * nested vitest under packages/web and packages/shared with none at the
   * root, and every jest-dom matcher stopped type-checking (570 errors).
   * A root declaration is what pins vitest to the root.
   */
  const rootPkg = JSON.parse(read('package.json'));
  const webPkg = JSON.parse(read('packages/web/package.json'));
  const lock = JSON.parse(read('package-lock.json'));

  test('the root devDependency exists and matches the web range', () => {
    expect(rootPkg.devDependencies?.vitest).toBeDefined();
    expect(rootPkg.devDependencies.vitest).toBe(webPkg.devDependencies.vitest);
  });

  test('the lockfile installs vitest at the root and nowhere else', () => {
    const vitestPaths = Object.keys(lock.packages).filter((p) =>
      /(^|\/)node_modules\/vitest$/.test(p)
    );
    expect(vitestPaths).toEqual(['node_modules/vitest']);
  });
});

describe('the video matcher reads channels from config, never a literal', () => {
  /**
   * `config/youtube_channels.json` is the single source of truth for channels
   * and tiers, resolved through `lib/channel-tiers.js`. A name or channel ID
   * copied into matcher code drifts from it silently: a raw "Chess Network"
   * compare once demoted a premium channel and withheld 183 of its videos.
   *
   * Only string literals count — comments may name a channel to explain an
   * incident. Names compare as letters and digits, as `channel-tiers.js` does.
   */
  const { trusted_channels: channels } = JSON.parse(read('config/youtube_channels.json'));
  const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const names = new Set(channels.map((c) => normalise(c.name)));
  const ids = new Set(channels.map((c) => c.channel_id));

  const libDir = path.join(repoRoot, 'tools/video-pipeline/lib');
  const literalsIn = (source) => {
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
    return [...code.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2]);
  };
  const offenders = (source) =>
    literalsIn(source).filter((lit) => ids.has(lit) || names.has(normalise(lit)));

  test('the config is where this test expects to find it', () => {
    expect(channels.length).toBeGreaterThan(0);
  });

  test.each(fs.readdirSync(libDir).filter((f) => f.endsWith('.js')))(
    'lib/%s holds no channel name or ID literal',
    (file) => {
      expect(offenders(fs.readFileSync(path.join(libDir, file), 'utf8'))).toEqual([]);
    }
  );

  test('the guard would catch a hardcoded name or ID', () => {
    const sample = channels[0];
    expect(offenders(`const premium = ['${sample.name}'];`)).toEqual([sample.name]);
    expect(offenders(`if (id === "${sample.channel_id}") {}`)).toEqual([sample.channel_id]);
  });

  test('a channel named only in a comment is fine', () => {
    expect(offenders(`// ${channels[0].name} once ranked here\nconst x = 1;`)).toEqual([]);
  });
});

describe('popularity data stays inside its size budget', () => {
  /**
   * Discover parses popularity-bands.json on a cold start, and the detail page
   * reads one position-stats shard per request. Their speed is their size, and
   * the monthly refresh rewrites both, so a budget here turns slow drift (a new
   * field, a wider move list) into a red data PR instead of a slower site.
   * The combiner already refuses a shard over 250 KB; this holds the committed
   * files to it on every PR, and adds the ceiling the bands file never had.
   */
  const MAX_SHARD_BYTES = 250_000;
  const MAX_BANDS_BYTES = 3_500_000; // 2.6 MB at 2026-07..09
  const size = (rel) => fs.statSync(path.join(repoRoot, rel)).size;

  test('the bands file Discover loads', () => {
    expect(size('api/data/popularity-bands.json')).toBeLessThan(MAX_BANDS_BYTES);
  });

  test('every position-stats shard', () => {
    const dir = 'api/data/position-stats';
    const oversized = fs
      .readdirSync(path.join(repoRoot, dir))
      .filter((file) => size(`${dir}/${file}`) > MAX_SHARD_BYTES);
    expect(oversized).toEqual([]);
  });
});
