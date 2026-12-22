import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import App from '../App';

type Hook = (event: Record<string, unknown>) => { url: string } | null;

/** What Vercel's own script does with the calls queued for it: keep the last
 *  `beforeSend`, then send the `url` of whatever that returns. */
function sentBy(queue: [string, unknown?][] | undefined, event: Record<string, unknown>) {
  const hooks = (queue ?? []).filter(([name]) => name === 'beforeSend');
  const hook = hooks[hooks.length - 1]?.[1] as Hook | undefined;
  return hook ? hook(event) : event;
}

// Links from the Analyse page carry the player's Lichess or Chess.com name, and
// both Vercel scripts report the full page URL.
describe('player usernames in the page URLs sent to Vercel', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}')))
    );
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    for (const key of ['va', 'vaq', 'si', 'siq']) Reflect.deleteProperty(window, key);
    document.head.querySelectorAll('script').forEach((script) => script.remove());
  });

  it.each([
    [
      '/opening/abc?utm_source=newsletter&ref=personal&platform=lichess&username=Some%20Player',
      '/opening/abc?utm_source=newsletter&ref=personal&platform=lichess',
    ],
    ['/analyse?username=Some%20Player', '/analyse'],
    ['/opening/abc?utm_source=newsletter', '/opening/abc?utm_source=newsletter'],
  ])('%s is sent as %s', (from, to) => {
    const url = `https://openingbook.xyz${from}`;
    const cleaned = `https://openingbook.xyz${to}`;

    // Whatever else is on the event has to survive the clean-up.
    const pageview = { type: 'pageview', payload: undefined, url };
    expect.soft(sentBy(window.vaq, pageview)).toEqual({ ...pageview, url: cleaned });

    const vital = { type: 'vital', route: undefined, navigationType: 'navigate', url };
    expect.soft(sentBy(window.siq, vital)).toEqual({ ...vital, url: cleaned });
  });
});
