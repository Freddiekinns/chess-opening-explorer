/// <reference types="vite/client" />

/** The static first Discover page; null outside a build (vite-plugins/firstLoad.ts). */
declare module 'virtual:first-browse' {
  const url: string | null;
  export default url;
}

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
