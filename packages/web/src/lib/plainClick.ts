import type { MouseEvent } from 'react';

/** A left click or a tap with nothing held. Anything else (a new tab, a new
 *  window) is the browser's to handle, with the link's own address. */
export const plainClick = (e: MouseEvent) =>
  !e.defaultPrevented && e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
