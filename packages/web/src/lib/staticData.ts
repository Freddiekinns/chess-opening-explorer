import base from 'virtual:static-data';
import { BROWSE_DEPTH, browseFile, type BrowseView } from './staticFiles';

/**
 * Answers the build already worked out (vite-plugins/staticData.ts). A file on
 * the CDN takes the same 75 ms every time. The API gives the same answer in
 * anything from 0.1 to 2.7 seconds, by whether its function is awake and has
 * read its data yet (production, 2026-12-28). So the page asks here first, and
 * the API when there is no file: in dev, for a view the build doesn't make, or
 * in a tab older than the last deploy.
 */

/** False in dev and tests, where every answer comes from the API. */
export const hasStaticData = base !== null;

export function staticUrl(file: string): string {
  return `${base}/${file}`;
}

/** Rejects when there is no such file: the host answers those with index.html. */
export async function readStatic<T>(file: string): Promise<T> {
  if (!hasStaticData) throw new Error('No static data');
  const response = await fetch(staticUrl(file));
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return (await response.json()) as T;
}

/** A Discover view's file, or null when only the API has it. */
export function staticBrowseFile(view: BrowseView): string | null {
  if (!hasStaticData || view.page > BROWSE_DEPTH) return null;
  return browseFile(view);
}

// The API's own answer, untyped here as it is there.
type BrowseAnswer = Awaited<ReturnType<Response['json']>>;
const views = new Map<string, Promise<BrowseAnswer>>();

/** Kept for the visit, so going back to a filter is instant. Null when it can't
 *  be read, and the caller asks the API. */
export function readStaticBrowse(file: string): Promise<BrowseAnswer> {
  let view = views.get(file);
  if (!view) {
    view = readStatic<BrowseAnswer>(file)
      .catch(() => null)
      .then((data) => {
        if (data?.success && Array.isArray(data.items)) return data;
        views.delete(file);
        return null;
      });
    views.set(file, view);
  }
  return view;
}

/** Not on a connection the visitor has asked us to go easy on. */
export function mayPrefetch(): boolean {
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  return hasStaticData && !connection?.saveData;
}

/** Runs once the browser has nothing better to do. Returns a cancel. */
export function whenIdle(task: () => void, timeout = 1000): () => void {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(task, { timeout });
    return () => cancelIdleCallback(id);
  }
  const timer = setTimeout(task, 200); // Safari
  return () => clearTimeout(timer);
}
