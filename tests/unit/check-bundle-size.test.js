const fs = require('fs');
const os = require('os');
const path = require('path');
const { randomBytes } = require('crypto');

const { PAGES, measurePage, findProblems } = require('../../scripts/check-bundle-size');
const LIMITS = require('../../scripts/bundle-limits.json');

/** Random bytes do not compress, so a chunk's gzipped size is close to `size`. */
const FILES = {
  'assets/index-AAAAAAAA.js': 1000,
  'assets/index-BBBBBBBB.css': 500,
  'assets/vendor-C-C_CCCC.js': 3000,
  'assets/Landing-DDDDDDDD.js': 800,
  'assets/Modal-EEEEEEEE.js': 9000,
  'fonts/fonts.css': 200,
};

const MANIFEST = {
  'index.html': {
    file: 'assets/index-AAAAAAAA.js',
    imports: ['_vendor.js'],
    dynamicImports: ['src/Landing.tsx'],
    css: ['assets/index-BBBBBBBB.css'],
  },
  '_vendor.js': { file: 'assets/vendor-C-C_CCCC.js' },
  'src/Landing.tsx': {
    file: 'assets/Landing-DDDDDDDD.js',
    imports: ['index.html', '_vendor.js'],
    dynamicImports: ['src/Modal.tsx'],
  },
  'src/Modal.tsx': { file: 'assets/Modal-EEEEEEEE.js' },
};

let dist;

beforeEach(() => {
  dist = fs.mkdtempSync(path.join(os.tmpdir(), 'bundle-size-'));
  for (const [file, size] of Object.entries(FILES)) writeChunk(file, size);
  fs.mkdirSync(path.join(dist, '.vite'));
  fs.writeFileSync(path.join(dist, '.vite', 'manifest.json'), JSON.stringify(MANIFEST));
  fs.writeFileSync(
    path.join(dist, 'index.html'),
    '<link rel="stylesheet" href="/fonts/fonts.css" />' +
      '<link rel="stylesheet" crossorigin href="/assets/index-BBBBBBBB.css">' +
      '<script type="module" crossorigin src="/assets/index-AAAAAAAA.js"></script>'
  );
});

afterEach(() => fs.rmSync(dist, { recursive: true, force: true }));

function writeChunk(file, size) {
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), randomBytes(size));
}

describe('measurePage', () => {
  it('counts each file the page loads once, and leaves out what a click loads', () => {
    const chunks = measurePage(dist, ['src/Landing.tsx']);

    expect(Object.keys(chunks).sort()).toEqual([
      'Landing.js',
      'fonts.css',
      'index.css',
      'index.js',
      'vendor.js',
    ]);
  });

  it('measures gzipped bytes', () => {
    fs.writeFileSync(path.join(dist, 'assets/vendor-C-C_CCCC.js'), 'a'.repeat(100000));

    expect(measurePage(dist, ['src/Landing.tsx'])['vendor.js']).toBeLessThan(1000);
  });

  it('refuses to pass a page whose entry is no longer in the build', () => {
    expect(() => measurePage(dist, ['src/Renamed.tsx'])).toThrow('src/Renamed.tsx');
  });
});

describe('findProblems', () => {
  const page = (chunks) => ({ 'landing page': chunks });
  const limits = {
    'landing page': { limit: 5000, chunks: { 'vendor.js': 3000, 'index.js': 1500 } },
  };

  it('accepts a page at its limit', () => {
    expect(findProblems(page({ 'vendor.js': 3500, 'index.js': 1500 }), limits)).toEqual([]);
  });

  it('names the chunk that grew when a planted change goes over the limit', () => {
    writeChunk('assets/vendor-C-C_CCCC.js', 30000);
    const measured = measurePage(dist, ['src/Landing.tsx']);

    const [problem, ...rest] = findProblems(page(measured), limits);

    expect(rest).toEqual([]);
    expect(problem).toMatch(/landing page loads 3\d\.\d kB gzipped, over its 5\.0 kB limit/);
    expect(problem).toMatch(/vendor\.js grew from 3\.0 kB to 30\.\d kB/);
    expect(problem).not.toContain('index.js grew');
  });

  it('leaves out a chunk whose growth does not show at one decimal', () => {
    const [problem] = findProblems(page({ 'vendor.js': 9000, 'index.js': 1501 }), limits);

    expect(problem).not.toContain('index.js');
  });

  it('names a chunk that was not there before', () => {
    const [problem] = findProblems(
      page({ 'vendor.js': 3000, 'index.js': 1500, 'moment.js': 7000 }),
      limits
    );

    expect(problem).toContain('moment.js is new, 7.0 kB');
  });

  it('fails a page that has no committed limit', () => {
    expect(findProblems({ 'new page': { 'index.js': 1 } }, limits)).toEqual([
      expect.stringContaining('new page has no limit'),
    ]);
  });
});

it('has a committed limit for every page it measures', () => {
  expect(Object.keys(LIMITS)).toEqual(Object.keys(PAGES));
});
