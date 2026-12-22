// @vitest-environment-options {"url": "https://openingbook.xyz/opening/abc?username=hikaru"}
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const init = vi.fn();
const capture = vi.fn();
vi.mock('posthog-js/dist/module.slim', () => ({ default: { init, capture } }));

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const reports = () => capture.mock.calls.filter(([event]) => event === 'client_error');
const lastReport = () => reports()[reports().length - 1]?.[1];

let uninstall: () => void = () => {};

async function load() {
  vi.resetModules();
  return import('../errorReporting');
}

function rejection(reason: unknown): Event {
  return Object.assign(new Event('unhandledrejection'), { reason });
}

beforeEach(() => {
  init.mockReset();
  capture.mockReset();
  history.replaceState({}, '', '/opening/abc?username=hikaru');
});

afterEach(() => {
  uninstall();
  uninstall = () => {};
});

describe('reportCrash', () => {
  it('sends a small set of properties, and no query string', async () => {
    const { reportCrash } = await load();
    reportCrash(new TypeError("Cannot read properties of undefined (reading 'map')"), 'boundary');
    await flush();

    expect(reports()).toEqual([
      [
        'client_error',
        {
          $current_url: 'https://openingbook.xyz/opening/abc',
          error_name: 'TypeError',
          message: "Cannot read properties of undefined (reading 'map')",
          route: '/opening/:fen',
          source: 'boundary',
        },
      ],
    ]);
  });

  it.each([
    ['/', '/'],
    ['/analyse', '/analyse'],
    ['/analyse/', '/analyse'],
    ['/opening/rnbqkbnr%2Fpppppppp', '/opening/:fen'],
    ['/someone@example.com', '*'],
  ])('reports %s as the route pattern %s', async (path, route) => {
    const { reportCrash } = await load();
    history.replaceState({}, '', path);
    reportCrash(new Error('boom'), 'window');
    await flush();
    expect(lastReport().route).toBe(route);
  });

  it('does not send the path of a page that does not exist', async () => {
    const { reportCrash } = await load();
    history.replaceState({}, '', '/someone@example.com');
    reportCrash(new Error('boom'), 'window');
    await flush();
    expect(JSON.stringify(lastReport())).not.toContain('someone');
  });

  it('reports the same crash once, however many ways it surfaces', async () => {
    const { reportCrash } = await load();
    const error = new Error('boom');
    reportCrash(error, 'boundary');
    reportCrash(error, 'window');
    reportCrash(new Error('boom'), 'window');
    await flush();
    expect(reports()).toHaveLength(1);
  });

  it('stops after five reports in one page load', async () => {
    const { reportCrash } = await load();
    for (let i = 0; i < 20; i += 1) reportCrash(new Error(`boom ${i}`), 'window');
    await flush();
    expect(reports()).toHaveLength(5);
  });

  it('ignores an abort', async () => {
    const { reportCrash } = await load();
    reportCrash(new DOMException('signal is aborted without reason', 'AbortError'), 'promise');
    await flush();
    expect(reports()).toHaveLength(0);
  });

  it.each(['chrome-extension', 'moz-extension', 'safari-web-extension'])(
    'ignores an error thrown from %s code',
    async (scheme) => {
      const { reportCrash } = await load();
      const error = new Error('boom');
      error.stack = `Error: boom\n    at f (${scheme}://abcdef/content.js:1:2)\n    at g (https://openingbook.xyz/assets/index.js:1:2)`;
      reportCrash(error, 'window');
      await flush();
      expect(reports()).toHaveLength(0);
    }
  );

  it('keeps our own error when an extension is only further down the stack', async () => {
    const { reportCrash } = await load();
    const error = new Error('boom');
    error.stack =
      'Error: boom\n    at f (https://openingbook.xyz/assets/index.js:1:2)\n    at g (chrome-extension://abcdef/content.js:1:2)';
    reportCrash(error, 'window');
    await flush();
    expect(reports()).toHaveLength(1);
  });

  it('never throws, whatever was thrown', async () => {
    const { reportCrash } = await load();
    const hostile = {
      get name() {
        throw new Error('gotcha');
      },
    };
    for (const value of [hostile, null, undefined, 42, Symbol('x'), Object.create(null)]) {
      expect(() => reportCrash(value, 'promise')).not.toThrow();
    }
  });
});

describe('message scrubbing', () => {
  const scrubbed = async (message: string) => {
    const { reportCrash } = await load();
    reportCrash(new Error(message), 'window');
    await flush();
    return lastReport().message as string;
  };

  it.each([
    [
      'Failed to fetch dynamically imported module: https://openingbook.xyz/assets/Page-a1.js?v=2',
      'Failed to fetch dynamically imported module: [url]',
    ],
    [
      'Bad response from /api/openings/semantic-search?q=sicilian&limit=8',
      'Bad response from [url]',
    ],
    ['Lookup failed ?q=sicilian', 'Lookup failed [query]'],
    ['No opening matches "king\'s gambit"', 'No opening matches [text]'],
    ["No opening matches 'king's gambit'", 'No opening matches [text]'],
    [
      'Unexpected token \'h\', "{"name":"hikaru"}" is not valid JSON',
      'Unexpected token [text], [text] is not valid JSON',
    ],
    ['No games for someone@example.com', 'No games for [email]'],
  ])('%s', async (message, expected) => {
    expect(await scrubbed(message)).toBe(expected);
  });

  it.each([
    "Cannot read properties of undefined (reading 'map')",
    'can\'t access property "map", x is undefined',
    "undefined is not an object (evaluating 'a.b')",
    "Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.",
  ])('keeps the code names that make a crash findable: %s', async (message) => {
    expect(await scrubbed(message)).toBe(message);
  });

  it('trims a long message', async () => {
    expect((await scrubbed('x '.repeat(500))).length).toBeLessThanOrEqual(200);
  });
});

describe('installErrorReporting', () => {
  it('loads nothing until there is an error', async () => {
    uninstall = (await load()).installErrorReporting();
    await flush();
    expect(init).not.toHaveBeenCalled();
  });

  it('reports an uncaught error', async () => {
    uninstall = (await load()).installErrorReporting();
    window.dispatchEvent(new ErrorEvent('error', { error: new RangeError('boom') }));
    await flush();
    expect(reports()).toHaveLength(1);
    expect(lastReport()).toMatchObject({ error_name: 'RangeError', source: 'window' });
  });

  it('reports an unhandled rejection', async () => {
    uninstall = (await load()).installErrorReporting();
    window.dispatchEvent(rejection(new Error('boom')));
    await flush();
    expect(reports()).toHaveLength(1);
    expect(lastReport()).toMatchObject({ error_name: 'Error', source: 'promise' });
  });

  // "Script error." from another origin and ResizeObserver's loop notice carry
  // no error object: nothing to act on, and they would use up the cap.
  it('ignores an error event with no error behind it', async () => {
    uninstall = (await load()).installErrorReporting();
    window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.' }));
    await flush();
    expect(reports()).toHaveLength(0);
  });

  it('ignores an error whose file belongs to an extension', async () => {
    uninstall = (await load()).installErrorReporting();
    window.dispatchEvent(
      new ErrorEvent('error', {
        error: 'a thrown string has no stack',
        filename: 'chrome-extension://abcdef/content.js',
      })
    );
    await flush();
    expect(reports()).toHaveLength(0);
  });
});
