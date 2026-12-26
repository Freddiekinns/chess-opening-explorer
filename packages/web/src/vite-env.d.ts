/// <reference types="vite/client" />

/** Whether this build has the board home page (homeSwitch.ts). */
declare const __HOME_BOARD__: boolean;

/** The static first Discover page; null outside a build (vite-plugins/firstLoad.ts). */
declare module 'virtual:first-browse' {
  const url: string | null;
  export default url;
}

/** The start position, picks and style counts (vite-plugins/homeBoard.ts). */
declare module 'virtual:home-board' {
  const data: {
    start: import('./lib/boardPosition').BoardPosition;
    picks: import('./lib/homePicks').Pick[];
    counts: Record<string, number>;
  };
  export default data;
}

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
