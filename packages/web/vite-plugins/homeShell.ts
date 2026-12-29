import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';
import { markHomeShell } from '../src/lib/homeShell';
import { MOBILE_QUERY } from '../src/hooks/useMediaQuery';
import { homeBoard } from './homeBoard';

/** What the first screen does without: the grid is below it, and asks the API
 *  or a file for its cards. Its height is kept, so the scrollbar doesn't come
 *  and go. */
const STUBS: [RegExp, string][] = [
  [
    /\/landing\/PopularOpeningsGrid$/,
    `import { jsx } from 'react/jsx-runtime';
     export const PopularOpeningsGrid = () => jsx('div', { style: { height: '200vh' } });`,
  ],
  [/^virtual:(first-browse|static-data)$/, 'export default null;'],
];

/** A visitor with something saved, or on a shared line, has another first
 *  screen. They wait on the spinner, as everyone did, and never see this one.
 *  It also notes what is typed and pressed until the app can answer
 *  (src/lib/earlyInput.ts).
 *  Written in the page, so the first paint doesn't wait for it: vercel.json's
 *  content security policy names its hash, and a test says when that is stale. */
const CHOOSE = `var r;try{r=localStorage.getItem('chess-repertoire')}catch(e){}
if(!location.hash&&(!r||r==='[]'))document.documentElement.classList.add('home-shell');
(function(e){function label(c){return c.getAttribute('aria-label')||c.placeholder||c.textContent.trim()}
['click','input','focusin'].forEach(function(type){document.addEventListener(type,function(v){
var t=v.target;if(!t.closest||!t.closest('.shell-phone,.shell-desktop'))return;
var c=t.closest('button,input');
if(type==='input'){e.typed=t.value;e.into=label(t)}
if(type!=='focusin'||(c&&c.tagName==='INPUT'&&!c.readOnly))e.last=c&&label(c)
},true)})})(window.earlyInput={})`;
export const chooseScript = {
  source: CHOOSE,
  csp: `sha256-${createHash('sha256').update(CHOOSE).digest('base64')}`,
};

const STYLE = `.home-shell #root>.home-splash,.shell-phone,.shell-desktop{display:none!important}
@media ${MOBILE_QUERY}{.home-shell .shell-phone{display:block!important}}
@media not all and ${MOBILE_QUERY}{.home-shell .shell-desktop{display:block!important}}`;

/** What the first screen needs in <head>. The stylesheets are written out: as
 *  files they queued beside the app's scripts and held a phone's first paint
 *  from 1.15 s to 2.1 s. The app still loads them as files, for every route. */
export function shellHead(css: string[]): string {
  const sheet = css.join('\n');
  if (/<\/style/i.test(sheet)) throw new Error('homeShell.ts: a stylesheet contains </style');
  return `<style>${STYLE}</style><script>${CHOOSE}</script><style>${sheet}</style>`;
}

/** Draws the page itself, once for a computer and once for a phone. */
async function draw(root: string) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      {
        name: 'home-shell-stubs',
        enforce: 'pre',
        resolveId(id) {
          const stub = STUBS.findIndex(([name]) => name.test(id));
          return stub < 0 ? undefined : `\0home-shell-stub:${stub}`;
        },
        load(id) {
          const stub = id.match(/^\0home-shell-stub:(\d+)$/);
          return stub ? STUBS[Number(stub[1])][1] : undefined;
        },
      },
      react(),
      homeBoard(),
    ],
    ssr: { noExternal: true },
    build: {
      ssr: 'src/homeShell.tsx',
      write: false,
      rollupOptions: { output: { codeSplitting: false } },
    },
  });
  if (!('output' in result)) throw new Error('homeShell.ts: expected one build');
  const dir = mkdtempSync(path.join(tmpdir(), 'home-shell-'));
  const file = path.join(dir, 'shell.mjs');
  writeFileSync(file, result.output[0].code);

  // The page reads these as it loads and draws, and Node has neither.
  let phone = false;
  const page = globalThis as Record<string, unknown>;
  const before = { window: page.window, localStorage: page.localStorage };
  page.window = {
    location: { search: '', hash: '', hostname: '', origin: '' },
    matchMedia: (query: string) => ({ matches: phone && query === MOBILE_QUERY }),
  };
  try {
    const { render } = (await import(pathToFileURL(file).href)) as { render: () => string };
    const desktop = render();
    phone = true;
    return { desktop, phone: render() };
  } finally {
    page.window = before.window;
    if (before.window === undefined) delete page.window;
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Each piece drawn once and pointed at after that: written out, the boards'
 *  pieces were 240 kB, and reading them held the app back 0.2 s on a phone. */
function shareDrawings(html: string): string {
  const symbols = new Map<string, string>();
  const body = html.replace(
    /<svg ([^>]*viewBox="0 0 45 45"[^>]*)>([\s\S]*?)<\/svg>/g,
    (_, attributes: string, drawing: string) => {
      if (!symbols.has(drawing)) symbols.set(drawing, `shell-piece-${symbols.size}`);
      return `<svg ${attributes}><use href="#${symbols.get(drawing)}"/></svg>`;
    }
  );
  const defs = [...symbols].map(
    ([drawing, id]) => `<symbol id="${id}" viewBox="0 0 45 45">${drawing}</symbol>`
  );
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${defs.join('')}</svg>${body}`;
}

/** Puts it in index.html. `css` is the page's stylesheets, in the order the app
 *  applies them. */
export async function addHomeShell(html: string, root: string, css: string[]) {
  const shell = await draw(root);
  if (![shell.desktop, shell.phone].every((drawn) => /<h1[ >]/.test(drawn))) {
    throw new Error('homeShell.ts: the home page drew no heading');
  }
  const head = markHomeShell(shellHead(css));
  const body = markHomeShell(
    shareDrawings(
      `<div class="shell-desktop">${shell.desktop}</div><div class="shell-phone">${shell.phone}</div>`
    )
  );
  const splash = '<div id="root">';
  if (!html.includes(splash)) throw new Error('homeShell.ts: index.html has no #root');
  return html
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace(splash, () => `${splash}${body}`);
}
