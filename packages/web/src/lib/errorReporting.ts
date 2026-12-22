/**
 * Browser crashes, sent to PostHog as `client_error`.
 *
 * Three sources: the app's error boundary, uncaught errors and unhandled
 * promise rejections. They go through `trackEvent`, so nothing leaves any host
 * but production and the SDK is loaded no earlier than it otherwise would be.
 * Error messages can quote what a visitor typed, so they are scrubbed first.
 */

import { trackEvent } from './analytics';
import { STATIC_ROUTES } from './siteConfig';

export type CrashSource = 'boundary' | 'window' | 'promise';

const MAX_REPORTS_PER_PAGE_LOAD = 5;
const MAX_MESSAGE_LENGTH = 200;
const EXTENSION_URL = /^[a-z-]+-extension:\/\//i;

const reported = new Set<string>();

/** Which page, as a pattern: an unknown path can hold anything. */
function routePattern(pathname: string): string {
  if (pathname.startsWith('/opening/')) return '/opening/:fen';
  const path = pathname.replace(/\/+$/, '') || '/';
  return STATIC_ROUTES.find((route) => route === path) ?? '*';
}

/**
 * Takes out URLs, query strings, emails and quoted text. The quotes a browser
 * puts round names from our own code are kept — `(reading 'map')` is most of
 * what makes a crash findable.
 */
function scrubMessage(message: string): string {
  return message
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, '[url]')
    .replace(/(^|[\s("'`])\/[^\s/]\S*/g, '$1[url]')
    .replace(/\?[^\s?=]*=\S*/g, '[query]')
    .replace(/[^\s@]{1,64}@[^\s@]+/g, '[email]')
    .replace(
      /(\b(?:reading|setting|evaluating|property) (["'])[^"']*\2|\bexecute '\w+' on '\w+')|"[\s\S]*"|(^|\W)'[\s\S]*'/g,
      (_match, codeName?: string, _quote?: string, before = '') => codeName ?? `${before}[text]`
    )
    .slice(0, MAX_MESSAGE_LENGTH);
}

/** Thrown by an extension, judged by the innermost frame: extensions also wrap
 *  `fetch`, which puts them further down the stack of errors that are ours. */
function isFromExtension(stack: string, message: string): boolean {
  const innermost = stack.replace(message, '').match(/[a-z-]+:\/\/\S+/i);
  return innermost !== null && EXTENSION_URL.test(innermost[0]);
}

export function reportCrash(error: unknown, source: CrashSource): void {
  try {
    const thrown = (typeof error === 'object' && error !== null ? error : {}) as Partial<Error>;
    const name = String(thrown.name ?? 'NonError');
    const rawMessage = String(thrown.message ?? (typeof error === 'string' ? error : ''));

    if (name === 'AbortError') return;
    if (isFromExtension(String(thrown.stack ?? ''), rawMessage)) return;

    const message = scrubMessage(rawMessage);
    const route = routePattern(location.pathname);

    // An error in a loop, or one that reaches both the boundary and the
    // window, is one crash.
    const key = `${name}|${message}|${route}`;
    if (reported.has(key) || reported.size >= MAX_REPORTS_PER_PAGE_LOAD) return;
    reported.add(key);

    trackEvent('client_error', {
      // Replaces trackEvent's full URL: /analyse takes a ?username=, and an
      // unknown path can hold anything.
      $current_url: location.origin + (route === '*' ? '/*' : location.pathname),
      error_name: name.slice(0, 50),
      message,
      route,
      source,
    });
  } catch {
    // Reporting must never cause an error of its own.
  }
}

/** Call once, before the first render. Returns the matching removal. */
export function installErrorReporting(): () => void {
  const onError = (event: ErrorEvent) => {
    // No error object means "Script error." from another origin or a
    // ResizeObserver notice: neither is a crash we could act on.
    if (event.error == null || EXTENSION_URL.test(event.filename)) return;
    reportCrash(event.error, 'window');
  };
  const onRejection = (event: PromiseRejectionEvent) => reportCrash(event.reason, 'promise');

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
