import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Suspense } from 'react';
import { firstLoad } from '../../../vite-plugins/firstLoad';
import { chooseScript, shellHead } from '../../../vite-plugins/homeShell';
import vercel from '../../../../../vercel.json';
import { applyAppStyles } from '../appStyles';
import { pageComponent } from '../pageComponent';
import { preloadBlock, preloadLink, swapRoutePreloads } from '../routePreloads';
import { shardOf } from '../staticFiles';
import { browseResponse } from '../../test/fixtures/browseResponse';

vi.mock('virtual:first-browse', () => ({ default: '/assets/first-browse-abc.json' }));

const preloads = {
  landing: ['/assets/Landing.js', '/assets/Landing.css', '/assets/first-browse.json'],
  analyse: ['/assets/Analyse.js'],
  repertoire: ['/assets/Repertoire.js'],
  opening: ['/assets/Opening.js'],
  positions: '/assets/data-abc',
};
const html = `<html><head>${preloads.landing.map(preloadLink).join('\n')}${preloadBlock(preloads)}</head><body></body></html>`;
const linked = (page: string) => [...page.matchAll(/<link [^>]*href="([^"]+)"/g)].map((m) => m[1]);

afterEach(() => {
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
});

describe('swapRoutePreloads', () => {
  it.each([
    ['/', preloads.landing],
    ['/analyse', preloads.analyse],
    ['/repertoire', preloads.repertoire],
    ['/opening/abc', preloads.opening],
  ])('names the files %s uses and no other route’s', (pathname, files) => {
    expect(linked(swapRoutePreloads(html, pathname))).toEqual(files);
  });

  it('asks for the opening’s position, from the file its page reads', () => {
    const fen = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const key = fen.split(' ').slice(0, 4).join(' ');
    expect(linked(swapRoutePreloads(html, `/opening/${encodeURIComponent(fen)}`, fen))).toEqual([
      ...preloads.opening,
      `/assets/data-abc/board/positions/${shardOf(key)}.json`,
    ]);
  });

  it('leaves HTML it does not recognise as it was', () => {
    const dev = '<html><head></head></html>';
    const broken = '<head><script type="application/json" id="route-preloads">{</script></head>';
    expect(swapRoutePreloads(dev, '/analyse')).toBe(dev);
    expect(swapRoutePreloads(broken, '/analyse')).toBe(broken);
  });

  it('asks for each file in the mode its real request uses', () => {
    expect(preloadLink('/a.js')).toContain('rel="modulepreload" crossorigin');
    expect(preloadLink('/a.css')).toContain('as="style" crossorigin');
    expect(preloadLink('/api/x')).toContain('as="fetch" crossorigin');
  });
});

describe('who sees the home page’s first screen before the app starts', () => {
  const shown = (hash: string, saved: string | null) => {
    window.location.hash = hash;
    localStorage.clear();
    if (saved) localStorage.setItem('chess-repertoire', saved);
    document.documentElement.className = '';
    new Function(chooseScript.source)();
    return document.documentElement.classList.contains('home-shell');
  };
  afterEach(() => {
    window.location.hash = '';
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('a new visitor does', () => {
    expect(shown('', null)).toBe(true);
    expect(shown('', '[]')).toBe(true);
  });
  it('someone whose first screen is another one does not', () => {
    expect(shown('#e4-c5-black', null)).toBe(false);
    expect(shown('', '[{"fen":"x"}]')).toBe(false);
  });
});

// Each file it waits for shares a phone's connection with the app's scripts, and
// held the heading back from 1.15 s to 2.1 s.
describe('the home page’s first paint', () => {
  it('waits for no file but the page itself', () => {
    const head = shellHead(['.page{color:red}', '.tile{color:blue}']);
    expect(head).toContain('.page{color:red}\n.tile{color:blue}');
    expect(head).toContain(chooseScript.source);
    expect(head).not.toMatch(/<link|src=/);
  });

  it('refuses a stylesheet that would end the tag it is written in', () => {
    expect(() => shellHead(['a::after{content:"</style>"}'])).toThrow(/<\/style/);
  });

  it('runs a script the content security policy names', () => {
    const policies = vercel.headers
      .flatMap(({ headers }) => headers)
      .filter(({ key }) => key.startsWith('Content-Security-Policy'));
    expect(policies).toHaveLength(1);
    expect(policies[0].value).toContain(`'${chooseScript.csp}'`);
  });
});

// Drawing the page is the build's own check (homeShell.ts); these are about the links.
vi.mock('../../../vite-plugins/homeShell', async (actual) => ({
  ...(await actual<typeof import('../../../vite-plugins/homeShell')>()),
  addHomeShell: (html: string) => html,
}));

describe('the stylesheet in the built index.html', () => {
  const built = () => {
    const chunk = (name: string) => ({
      type: 'chunk',
      fileName: `assets/${name}.js`,
      facadeModuleId: `/repo/src/pages/${name}.tsx`,
      imports: [],
      viteMetadata: { importedCss: new Set([`assets/${name}.css`]) },
    });
    const names = ['BoardHomePage', 'AnalyseGamesPage', 'RepertoirePage'];
    const sheet = (name: string) => ({ type: 'asset', fileName: `assets/${name}.css`, source: '' });
    const bundle = Object.fromEntries([
      ...names.map((n) => [`assets/${n}.js`, chunk(n)]),
      ...['index', ...names].map((n) => [`assets/${n}.css`, sheet(n)]),
    ]);
    const { handler } = firstLoad().transformIndexHtml as unknown as {
      handler: (html: string, ctx: { bundle: unknown }) => string;
    };
    return handler(
      '<head><link rel="stylesheet" crossorigin href="/assets/index.css"></head><body><div id="root"></div></body>',
      { bundle }
    );
  };

  // Vite appends a route's stylesheet to <head>. An app stylesheet after it
  // would beat every page rule of the same specificity.
  it('stays in <head>, so route stylesheets still come after it', () => {
    const page = built();
    expect(page.indexOf('data-app-styles')).toBeGreaterThan(-1);
    expect(page.indexOf('data-app-styles')).toBeLessThan(page.indexOf('</head>'));
  });

  it('does not hold back the first paint', () => {
    const [sheet] = built().match(/<link rel="stylesheet"[^>]*>/g) ?? [];
    expect(sheet).toContain('media="not all"');
  });

  it('is switched on once it has loaded, or failed to', async () => {
    document.head.innerHTML = '<link data-app-styles media="not all">';
    const link = document.querySelector('link')!;
    const applied = applyAppStyles();
    link.dispatchEvent(new Event('error'));
    await applied;
    expect(link.media).toBe('all');
  });
});

describe('pageComponent', () => {
  it('renders a preloaded page at once, without the fallback', async () => {
    const Page = pageComponent(async () => ({ default: () => <p>page</p> }));
    await Page.preload();
    render(
      <Suspense fallback={<p>spinner</p>}>
        <Page />
      </Suspense>
    );
    expect(screen.getByText('page')).toBeInTheDocument();
  });

  it('loads on demand otherwise', async () => {
    const Page = pageComponent(async () => ({ default: () => <p>page</p> }));
    render(
      <Suspense fallback={<p>spinner</p>}>
        <Page />
      </Suspense>
    );
    expect(screen.getByText('spinner')).toBeInTheDocument();
    expect(await screen.findByText('page')).toBeInTheDocument();
  });
});

describe('the static first page of Discover', () => {
  const file = '/assets/first-browse-abc.json';
  const urls = () => vi.mocked(globalThis.fetch).mock.calls.map(([url]) => String(url));

  const discover = async (entry: string) => {
    vi.resetModules();
    const { useBrowse } = await import('../../hooks/useBrowse');
    return renderHook(() => useBrowse(), {
      wrapper: ({ children }) => <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>,
    });
  };

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ json: async () => browseResponse() }))
    );
  });

  it('answers the default view without the API', async () => {
    const { result } = await discover('/');
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(urls()).toEqual([file]);
  });

  it('is not used once a filter or a saved level changes the grid', async () => {
    const filtered = await discover('/?style=gambit');
    await waitFor(() => expect(filtered.result.current.loading).toBe(false));
    localStorage.setItem('openingbook:my-level', '1400');
    const levelled = await discover('/');
    await waitFor(() => expect(levelled.result.current.loading).toBe(false));
    expect(urls()).toHaveLength(2);
    expect(urls().every((url) => url.startsWith('/api/openings/browse?'))).toBe(true);
  });

  it('falls back to the API when the file is gone after a deploy', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === file) return new Response('<!doctype html>');
        return { json: async () => browseResponse() };
      })
    );
    const { result } = await discover('/');
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(result.current.error).toBe(false);
    expect(urls()[1]).toMatch(/^\/api\/openings\/browse\?/);
  });
});
