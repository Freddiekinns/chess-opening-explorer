/** Cards per Discover request. Its own module because the build reads it too:
 *  the static first page (vite-plugins/firstLoad.ts) has to be the same size as
 *  the pages "Load more" appends to it. */
export const BROWSE_PAGE_SIZE = 12;
