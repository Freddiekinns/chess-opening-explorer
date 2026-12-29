/**
 * Fails when the JS and CSS a page fetches without a click outgrows its limit.
 *
 *   npm run size                 check packages/web/dist against the limits
 *   npm run size -- --update     record today's sizes, limit = total + 5 kB
 *
 * The limit is on the page's total, so moving code between chunks is free. The
 * per-chunk sizes in bundle-limits.json are only there to name what grew.
 * Sizes are gzipped and a kB is 1,000 bytes, as in Vite's own build output.
 */
const fs = require('fs');
const path = require('path');
const { gzipSync } = require('zlib');

const DIST = path.join(__dirname, '..', 'packages', 'web', 'dist');
const LIMITS_FILE = path.join(__dirname, 'bundle-limits.json');
const HEADROOM = 5000;

// Fetched as soon as the app mounts, on the production host.
const POSTHOG = '../../node_modules/posthog-js/dist/module.slim.js';

// Fetched once the page is idle, or on the first touch of the board.
const CHESS = '../../node_modules/chess.js/dist/esm/chess.js';

/** The lazy chunks each page fetches on its own, by source path in Vite's
 *  manifest. A lazy chunk that waits for a click does not belong here. */
const PAGES = {
  'landing page': ['src/pages/BoardHomePage.tsx', CHESS, POSTHOG],
  'opening page': [
    'src/pages/BoardHomePage.tsx',
    'src/components/home/PlansTab.tsx',
    'src/components/home/Shelf.tsx',
    'src/components/home/MasterGames.tsx',
    'src/components/detail/PlayThrough.tsx',
    CHESS,
    POSTHOG,
  ],
};

const kB = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;

/** `assets/vendor-CYusic42.js` -> `vendor.js`. */
const chunkName = (file) => path.posix.basename(file).replace(/-[\w-]{8}(\.\w+)$/, '$1');

/** Gzipped bytes by chunk name for index.html plus the given lazy entries. */
function measurePage(dist, entries) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite', 'manifest.json'), 'utf8'));
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  // The route preloads are the landing page's; the middleware swaps them for
  // other routes. Each page's own files come from its entries instead.
  const shared = html.replace(/<link [^>]*data-route-preload[^>]*>/g, '');
  const files = new Set(
    [...shared.matchAll(/(?:src|href)="\/([^"]+\.(?:js|css))"/g)].map((m) => m[1])
  );

  const seen = new Set();
  const visit = (key) => {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) {
      throw new Error(`${key} is not in the build; update PAGES in scripts/check-bundle-size.js`);
    }
    for (const file of [chunk.file, ...(chunk.css || [])]) files.add(file);
    (chunk.imports || []).forEach(visit);
  };
  ['index.html', ...entries].forEach(visit);

  const chunks = {};
  for (const file of files) {
    const name = chunkName(file);
    chunks[name] = (chunks[name] || 0) + gzipSync(fs.readFileSync(path.join(dist, file))).length;
  }
  return chunks;
}

const total = (chunks) => Object.values(chunks).reduce((sum, size) => sum + size, 0);

/** One message per page over its limit, naming the chunks that grew. */
function findProblems(measured, limits) {
  const problems = [];
  for (const [page, chunks] of Object.entries(measured)) {
    if (!limits[page]) {
      problems.push(`The ${page} has no limit in scripts/bundle-limits.json.`);
      continue;
    }
    const { limit, chunks: before } = limits[page];
    if (total(chunks) <= limit) continue;

    const grown = Object.entries(chunks)
      .map(([name, size]) => ({ name, size, was: before[name] || 0 }))
      .filter(({ size, was }) => size > was && kB(size) !== kB(was))
      .sort((a, b) => b.size - b.was - (a.size - a.was))
      .map(({ name, size, was }) =>
        was ? `${name} grew from ${kB(was)} to ${kB(size)}` : `${name} is new, ${kB(size)}`
      );
    problems.push(
      `The ${page} loads ${kB(total(chunks))} gzipped, over its ${kB(limit)} limit:\n` +
        grown.map((line) => `  - ${line}`).join('\n')
    );
  }
  return problems;
}

function main() {
  const measured = Object.fromEntries(
    Object.entries(PAGES).map(([page, entries]) => [page, measurePage(DIST, entries)])
  );

  if (process.argv.includes('--update')) {
    const limits = Object.fromEntries(
      Object.entries(measured).map(([page, chunks]) => [
        page,
        { limit: total(chunks) + HEADROOM, chunks },
      ])
    );
    fs.writeFileSync(LIMITS_FILE, `${JSON.stringify(limits, null, 2)}\n`);
  }

  const limits = JSON.parse(fs.readFileSync(LIMITS_FILE, 'utf8'));
  for (const [page, chunks] of Object.entries(measured)) {
    const limit = limits[page] ? kB(limits[page].limit) : 'none';
    console.log(`${page}: ${kB(total(chunks))} gzipped JS and CSS (limit ${limit})`);
  }

  const problems = findProblems(measured, limits);
  if (problems.length) {
    console.error(`\n${problems.join('\n')}`);
    console.error(
      '\nMake it smaller or load it on demand. If the page is worth the extra download,\n' +
        'run `npm run size -- --update` after a build and say why in the PR.'
    );
    process.exit(1);
  }
}

if (require.main === module) main();

module.exports = { PAGES, measurePage, findProblems };
