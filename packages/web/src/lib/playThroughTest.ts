/**
 * The play-through's test (puzzles and surprises) for one page at one level.
 * The page fetches it as it loads, while practice is switched on, so the
 * Puzzles step is there the moment practice opens: fetched on opening, it came
 * in seconds late on a cold request (owner, 2026-12-13). Small, and cached by
 * the CDN per page and level.
 */

// One file per level; the others borrow one of these (night 12).
const FILE_LEVELS = ['u1400', '1400', '1800', '2200'];

/** The test's level for a band: Masters takes Expert's, All and none Intermediate's. */
export function testLevel(band: string | null | undefined): string {
  const level = band === 'masters' ? '2200' : (band ?? '1400');
  return FILE_LEVELS.includes(level) ? level : '1400';
}

/** The test, or null when the request fails. */
export function fetchTest<T>(fen: string, level: string): Promise<T | null> {
  return fetch(`/api/openings/play-through/${encodeURIComponent(fen)}?level=${level}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((body: { data?: T } | null) => body?.data ?? null)
    .catch(() => null);
}

const ready = new Map<string, unknown>();
const inFlight = new Map<string, Promise<unknown>>();
const keyOf = (fen: string, level: string) => `${level} ${fen}`;

/**
 * Starts fetching the test, once per page and level. A failed request is not
 * kept, so the next open asks again rather than showing no test all visit.
 */
export function prefetchTest(fen: string, level: string): void {
  const key = keyOf(fen, level);
  if (ready.has(key) || inFlight.has(key)) return;
  inFlight.set(
    key,
    fetchTest(fen, level).then((data) => {
      inFlight.delete(key);
      if (data !== null) ready.set(key, data);
      return data;
    })
  );
}

/** What the page fetched ahead: the test itself, or its request still running. */
export function peekTest<T>(
  fen: string,
  level: string
): { data: T | null } | { pending: Promise<T | null> } | null {
  const key = keyOf(fen, level);
  if (ready.has(key)) return { data: ready.get(key) as T | null };
  const pending = inFlight.get(key);
  return pending ? { pending: pending as Promise<T | null> } : null;
}

/** For tests: forget what was fetched ahead. */
export function forgetTests(): void {
  ready.clear();
  inFlight.clear();
}
