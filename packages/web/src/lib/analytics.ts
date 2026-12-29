/**
 * Behavioural analytics: PostHog (EU cloud, free tier).
 *
 * Vercel Web Analytics already counts page views, but custom events are
 * Pro-only on Vercel, and the `/api/event` beacons this replaced landed in
 * runtime logs that Hobby keeps for one hour. PostHog keeps them, and gives us
 * funnels and retention per anonymous id.
 *
 * Cookieless: PostHog persists to localStorage under our own anonymous random
 * id — no PII, per-device, clearable with site data. Autocapture and session
 * replay are off; only the named `trackEvent` calls are sent, including the
 * `$pageview` App reports on each route change, plus PostHog's `$pageleave`.
 * The SDK is loaded lazily and only on the production host, so dev, tests and
 * preview deployments never send anything. Never throws; losing an event is
 * fine.
 */

import type { CaptureResult, PostHog } from 'posthog-js/dist/module.slim';

const ANON_ID_KEY = 'openingbook:anon-id';
const PRODUCTION_HOST = 'openingbook.xyz';
// Project token: write-only and meant to ship in client code.
const POSTHOG_KEY = 'phc_mgukGJQpEVS56H4JDUd6qYvpPSFRSaCjQpa8kkn8ppgo';
const POSTHOG_HOST = 'https://eu.i.posthog.com';

function randomId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // fall through to the weak fallback
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getAnonId(): string {
  try {
    const existing = localStorage.getItem(ANON_ID_KEY);
    if (existing) return existing;
    const id = randomId();
    localStorage.setItem(ANON_ID_KEY, id);
    return id;
  } catch {
    return 'no-storage';
  }
}

/** The SDK is nearly as large as React, and asked for on mount it shared a
 *  phone's connection with the page's own first content. Events wait in the
 *  promise until the page has loaded and gone quiet. */
async function pageSettled(): Promise<void> {
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  }
  // Safari has no requestIdleCallback.
  if (typeof requestIdleCallback === 'function') {
    await new Promise((resolve) => requestIdleCallback(resolve, { timeout: 2000 }));
  }
}

// `?username=` on /analyse and on its links to openings is a player's Lichess or
// Chess.com name. Only that parameter goes: the rest say where a visit came from.
function withoutUsername(text: string): string {
  return text.replace(/([?&])(?:username=[^&#]*(?:&|(?=#)|$))+/gi, '$1').replace(/[?&](?=#|$)/, '');
}

// The board keeps a line after the `#`, on the home page and on an opening's
// (lib/boardLine.ts), and a line can come from a pasted game.
function withoutLine(url: string): string {
  return url.replace(/^(https?:\/\/[^/?#]+(?:\/|\/opening\/[^?#]*)?(?:\?[^#]*)?)#.*$/, '$1');
}

/**
 * Runs on the finished event, after the SDK has added its own URLs (session
 * entry, referrer, initial URL) and for events `trackEvent` never sees, such as
 * `$pageleave`. If it throws, the SDK drops the event rather than sending it.
 */
function removeUsernames(event: CaptureResult | null): CaptureResult | null {
  if (!event) return null;
  const clean = <T>(value: T): T =>
    JSON.parse(JSON.stringify(value), (_key, item) => {
      if (typeof item !== 'string') return item;
      const text = /^https?:/.test(item) ? withoutLine(item) : item;
      return /[?&]username=/i.test(text) ? withoutUsername(text) : text;
    });
  return {
    ...event,
    properties: clean(event.properties),
    ...(event.$set && { $set: clean(event.$set) }),
    ...(event.$set_once && { $set_once: clean(event.$set_once) }),
  };
}

/** `beforeSend` for Vercel's Analytics and SpeedInsights, which report the full
 *  page URL and send the `url` this returns. The board's line goes too. */
export function withoutUsernameInUrl<T extends { url: string }>(event: T): T {
  return { ...event, url: withoutUsername(withoutLine(event.url)) };
}

let client: Promise<PostHog | null> | null = null;

function loadPostHog(): Promise<PostHog | null> {
  if (!client) {
    client =
      typeof location === 'undefined' || location.hostname !== PRODUCTION_HOST
        ? Promise.resolve(null)
        : pageSettled()
            .then(() => import('posthog-js/dist/module.slim'))
            .then(({ default: posthog }) => {
              posthog.init(POSTHOG_KEY, {
                api_host: POSTHOG_HOST,
                persistence: 'localStorage',
                autocapture: false,
                disable_session_recording: true,
                // The slim build has no history autocapture, so it would see
                // only the first page of a visit; App reports page views.
                capture_pageview: false,
                // Defaults to following capture_pageview, which left visits
                // with no end and so no duration.
                capture_pageleave: true,
                before_send: removeUsernames,
                bootstrap: { distinctID: getAnonId() },
              });
              return posthog;
            })
            .catch(() => null);
  }
  return client;
}

export function trackEvent(event: string, data?: Record<string, string | number>): void {
  try {
    // Read now: callers often navigate straight after tracking, and PostHog is
    // reached a microtask later, when the URL is already the next page's.
    const properties = { $current_url: location.href, ...data };
    void loadPostHog()
      .then((posthog) => posthog?.capture(event, properties))
      .catch(() => {});
  } catch {
    // Instrumentation must never break the page.
  }
}
