import url from 'virtual:first-browse';

/**
 * The first page of the unfiltered Discover grid, as the file the build made
 * from the browse service (vite-plugins/firstLoad.ts). It sits on the CDN and
 * index.html preloads it, so the commonest landing view never waits on a cold
 * function. Null when there is no file or it cannot be read, such as an old
 * tab after a deploy, and the caller asks the API.
 */
type FirstBrowse = Awaited<ReturnType<typeof read>>;

let request: Promise<FirstBrowse> | null = null;
let loaded: FirstBrowse = null;

async function read(file: string) {
  try {
    const response = await fetch(file);
    const data = await response.json();
    return data.success && Array.isArray(data.items) ? data : null;
  } catch {
    return null;
  }
}

export function loadFirstBrowse(): Promise<FirstBrowse> | null {
  if (url) request ??= read(url).then((data) => (loaded = data));
  return request;
}

/** The same page if it is already here, for a first render with cards in it. */
export function firstBrowseIfLoaded(): FirstBrowse {
  return loaded;
}
