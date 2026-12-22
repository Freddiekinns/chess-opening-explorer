// Aggregate endpoint: opening + stats + videos + courses + tree in one
// serverless invocation (was a 5-call fan-out across 4 functions).
const PAGE_BY_FEN = '/api/openings/page/';

let prefetched: { fen: string; response: Promise<Response> } | null = null;

/** Ask for the first page's data while its chunk loads, so that the first
 *  render can be the page and not a loading state for data already here. */
export function prefetchOpeningPage(fen: string): Promise<unknown> {
  const response = fetch(`${PAGE_BY_FEN}${encodeURIComponent(fen)}`);
  prefetched = { fen, response };
  // The page handles a failure when it takes the response.
  return response.catch(() => {});
}

/** The aggregate for one opening. A prefetched answer is given out once: a
 *  retry, or coming back to the page, asks again. */
export function fetchOpeningPage(fen: string): Promise<Response> {
  const ready = prefetched?.fen === fen ? prefetched.response : null;
  prefetched = null;
  return ready ?? fetch(`${PAGE_BY_FEN}${encodeURIComponent(fen)}`);
}
