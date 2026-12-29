import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Plugin } from 'vite';
import { BROWSE_PAGE_SIZE } from '../src/lib/browsePage';
import { homeBoardOn } from './homeBoard';
import { addHomeShell, chooseScript } from './homeShell';
import { staticBase } from './staticData';
import {
  preloadBlock,
  preloadLink,
  swapRoutePreloads,
  type PreloadRoute,
  type RoutePreloads,
} from '../src/lib/routePreloads';

const FIRST_BROWSE = 'virtual:first-browse';

const PAGES: Record<PreloadRoute, string> = {
  // Whichever page `/` shows here (homeSwitch.ts).
  landing: homeBoardOn() ? 'src/pages/BoardHomePage.tsx' : 'src/pages/LandingPage.tsx',
  analyse: 'src/pages/AnalyseGamesPage.tsx',
  repertoire: 'src/pages/RepertoirePage.tsx',
  opening: homeBoardOn() ? 'src/pages/BoardHomePage.tsx' : 'src/pages/OpeningDetailPage.tsx',
};

/** The Discover grid as a first visit asks for it, from the service that
 *  answers /api/openings/browse, so the two cannot disagree. */
function firstBrowse() {
  const require = createRequire(import.meta.url);
  const BrowseService = require('../../api/src/services/browse-service.js');
  const result = new BrowseService().browse({ page: 1, pageSize: BROWSE_PAGE_SIZE });
  const source = JSON.stringify({ success: true, ...result });
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
  return { fileName: `assets/first-browse-${hash}.json`, source };
}

/**
 * Two things the build knows and the first request needs: the Discover grid as
 * a static file, so a new visitor never waits on a cold function for it, and
 * the names of the files each route is about to ask for (lib/routePreloads.ts).
 */
export function firstLoad(): Plugin {
  let building = false;
  let browse: ReturnType<typeof firstBrowse> | null = null;
  let outDir = '';
  let root = '';

  return {
    name: 'first-load',
    configResolved(config) {
      building = config.command === 'build';
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    buildStart() {
      if (!building) return;
      browse = firstBrowse();
      this.emitFile({ type: 'asset', ...browse });
      if (homeBoardOn()) this.emitFile({ type: 'asset', ...chooseScript });
    },
    resolveId(id) {
      if (id === FIRST_BROWSE) return `\0${FIRST_BROWSE}`;
    },
    load(id) {
      // null outside a build: dev and tests ask the API, as every other view does.
      if (id === `\0${FIRST_BROWSE}`) {
        return `export default ${JSON.stringify(browse && `/${browse.fileName}`)};`;
      }
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        const chunks = Object.values(bundle).filter((file) => file.type === 'chunk');

        const filesFor = (source: string) => {
          const entry = chunks.find((c) =>
            c.facadeModuleId?.replace(/\\/g, '/').endsWith(`/${source}`)
          );
          if (!entry) throw new Error(`${source} has no chunk; update PAGES in firstLoad.ts`);
          const files = new Set<string>();
          const visit = (fileName: string) => {
            const chunk = bundle[fileName];
            // index.html already loads the entry and what it imports.
            if (chunk?.type !== 'chunk' || html.includes(fileName) || files.has(fileName)) return;
            files.add(fileName);
            chunk.viteMetadata?.importedCss.forEach((css) => files.add(css));
            chunk.imports.forEach(visit);
          };
          visit(entry.fileName);
          return [...files].map((file) => `/${file}`);
        };

        const preloads = Object.fromEntries(
          Object.entries(PAGES).map(([route, source]) => [route, filesFor(source)])
        ) as Record<PreloadRoute, string[]> as RoutePreloads;
        if (browse) preloads.landing.push(`/${browse.fileName}`);
        if (homeBoardOn()) {
          // The board reads its position from a file, and is played with this.
          const chess = chunks.find((chunk) => chunk.name === 'chess');
          if (chess) preloads.opening.push(`/${chess.fileName}`);
          preloads.positions = `/${staticBase()}`;
        }

        // A stylesheet holds back the first paint, and what #root holds before
        // React needs none of it: the spinner and the middleware's content are
        // styled inline. So it downloads without applying, and main.tsx switches
        // it on. It stays in <head>, ahead of the route stylesheets Vite appends
        // there: after them it would win every tie it is meant to lose.
        const page = html.replace(
          /<link rel="stylesheet"([^>]*)>/g,
          '<link rel="preload" as="style"$1>\n    <link rel="stylesheet" media="not all" data-app-styles$1>'
        );

        const head = [...preloads.landing.map(preloadLink), preloadBlock(preloads)].join('\n    ');
        const loaded = page.replace('</head>', () => `  ${head}\n  </head>`);
        if (!homeBoardOn()) return loaded;
        const app = [...html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)];
        const styles = [...app.map(([, href]) => href), ...preloads.landing];
        return addHomeShell(
          loaded,
          root,
          styles.filter((file) => file.endsWith('.css'))
        );
      },
    },
    // Production's middleware does this; `vite preview`, which CI's phone speed
    // report measures, has to do it too or it reports the landing page's files
    // on every route.
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const { pathname } = new URL(req.url ?? '/', 'http://localhost');
        if (!/^\/(opening\/|analyse$|repertoire$)/.test(pathname)) return next();
        const fen = pathname.startsWith('/opening/')
          ? decodeURIComponent(pathname.slice('/opening/'.length))
          : undefined;
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.end(
          swapRoutePreloads(readFileSync(path.join(outDir, 'index.html'), 'utf8'), pathname, fen)
        );
      });
    },
  };
}
