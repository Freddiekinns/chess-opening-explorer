// @vitest-environment-options {"url": "https://openingbook.xyz/opening/abc"}
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { CaptureResult } from 'posthog-js/dist/module.slim';

const init = vi.fn();
const capture = vi.fn();
vi.mock('posthog-js/dist/module.slim', () => ({ default: { init, capture } }));

async function loadAnalytics() {
  vi.resetModules();
  return import('../analytics');
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('trackEvent on openingbook.xyz', () => {
  beforeEach(() => {
    localStorage.clear();
    init.mockReset();
    capture.mockReset();
  });

  it('initialises PostHog once, cookieless, under the anonymous id', async () => {
    const { trackEvent, getAnonId } = await loadAnalytics();
    trackEvent('analyse_run');
    trackEvent('band_select', { band: '1400' });
    await flush();

    expect(init).toHaveBeenCalledTimes(1);
    const [key, config] = init.mock.calls[0];
    expect(key).toMatch(/^phc_/);
    expect(config).toMatchObject({
      api_host: 'https://eu.i.posthog.com',
      persistence: 'localStorage',
      autocapture: false,
      disable_session_recording: true,
      // The slim build cannot see route changes; App reports page views.
      capture_pageview: false,
      // Without this, turning off capture_pageview turns off $pageleave too.
      capture_pageleave: true,
      bootstrap: { distinctID: getAnonId() },
    });
  });

  it('captures the event with its properties', async () => {
    const { trackEvent } = await loadAnalytics();
    trackEvent('band_select', { band: '1400' });
    await flush();

    expect(capture).toHaveBeenCalledWith('band_select', expect.objectContaining({ band: '1400' }));
  });

  // search_select fires and then navigates in the same handler; PostHog is
  // reached a microtask later, so it stamped the destination page's URL.
  it('stamps the URL the event fired on, not the one navigated to', async () => {
    const { trackEvent } = await loadAnalytics();
    trackEvent('search_select', { surface: 'hero', rank: 0 });
    history.pushState({}, '', '/opening/elsewhere');
    await flush();

    expect(capture).toHaveBeenCalledWith(
      'search_select',
      expect.objectContaining({ $current_url: 'https://openingbook.xyz/opening/abc' })
    );
    history.pushState({}, '', '/opening/abc');
  });

  // The SDK is the page's largest download after React; asked for on mount it
  // delayed the first content on a phone.
  it('waits for the page to load, then sends what happened meanwhile', async () => {
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('interactive');
    const { trackEvent } = await loadAnalytics();
    trackEvent('$pageview');
    await flush();
    expect(init).not.toHaveBeenCalled();

    state.mockRestore();
    window.dispatchEvent(new Event('load'));
    await flush();
    expect(capture).toHaveBeenCalledWith('$pageview', expect.anything());
  });

  it('swallows a PostHog failure', async () => {
    capture.mockImplementation(() => {
      throw new Error('blocked');
    });
    const { trackEvent } = await loadAnalytics();
    expect(() => trackEvent('video_click', { rank: 1 })).not.toThrow();
    await flush();
  });
});

// Links from the Analyse page carry the player's Lichess or Chess.com name. The
// real SDK runs here, because it stamps URLs that never pass through
// trackEvent: the session's entry URL, the referrer, and all of $pageleave.
describe('player usernames in page URLs', () => {
  const PERSONAL =
    '/opening/abc?utm_source=newsletter&ref=personal&platform=lichess&username=Some%20Player';

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}')))
    );
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://openingbook.xyz/analyse?username=Some%20Player&platform=lichess',
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'referrer');
    init.mockReset();
    capture.mockReset();
    history.replaceState({}, '', '/opening/abc');
  });

  it('never reach PostHog, from trackEvent or from the SDK', async () => {
    const { default: posthog } = await vi.importActual<
      typeof import('posthog-js/dist/module.slim')
    >('posthog-js/dist/module.slim');
    const sent: CaptureResult[] = [];
    init.mockImplementation((key, config) => {
      posthog.init(key, config);
      // Emitted with the finished event, just before it is queued to send.
      posthog.on('eventCaptured', (event: CaptureResult) => sent.push(event));
    });
    capture.mockImplementation((event, properties) => posthog.capture(event, properties));

    history.replaceState({}, '', PERSONAL);
    const { trackEvent, getAnonId } = await loadAnalytics();
    trackEvent('$pageview');
    await flush();
    window.dispatchEvent(new Event('pagehide'));

    expect(sent.map(({ event }) => event)).toEqual(['$pageview', '$pageleave']);
    const cleaned =
      'https://openingbook.xyz/opening/abc?utm_source=newsletter&ref=personal&platform=lichess';
    for (const { properties } of sent) {
      expect(properties).toMatchObject({
        $current_url: cleaned,
        $session_entry_url: cleaned,
        $referrer: 'https://openingbook.xyz/analyse?platform=lichess',
        utm_source: 'newsletter',
        // A visitor is still followed by the random id and the session.
        distinct_id: getAnonId(),
        $session_id: posthog.get_session_id(),
      });
    }
    expect(posthog.get_session_id()).toBeTruthy();
    expect(JSON.stringify(sent)).not.toMatch(/username|Some(%20| )Player/i);
  });

  it.each([
    ['/analyse?username=a', '/analyse'],
    ['/analyse?username=a#top', '/analyse#top'],
    ['/analyse?username=a&username=b&ref=personal', '/analyse?ref=personal'],
    ['/analyse?ref=personal&username=a&platform=lichess', '/analyse?ref=personal&platform=lichess'],
    ['/browse?family=Sicilian%20Defense', '/browse?family=Sicilian%20Defense'],
  ])('%s is sent as %s', async (from, to) => {
    const { trackEvent } = await loadAnalytics();
    trackEvent('analyse_run');
    await flush();
    const { before_send } = init.mock.calls[0][1];
    const event = {
      uuid: 'id',
      event: 'x',
      properties: { $current_url: `https://openingbook.xyz${from}` },
      $set_once: { $initial_current_url: `https://openingbook.xyz${from}` },
    };

    expect(before_send(event)).toEqual({
      uuid: 'id',
      event: 'x',
      properties: { $current_url: `https://openingbook.xyz${to}` },
      $set_once: { $initial_current_url: `https://openingbook.xyz${to}` },
    });
  });
});
