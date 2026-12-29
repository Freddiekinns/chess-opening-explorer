import { lazy, useState, type ComponentType } from 'react';

type PageModule<P> = { default: ComponentType<P> };

/**
 * A route's page in its own chunk, like React.lazy, except that a page already
 * loaded renders at once. A lazy component suspends on its first render even
 * with its chunk in hand, and React then holds the spinner up for 300 ms before
 * it lets the page replace it. The home board's tabs and practice load this way
 * too, with `preload` called while the visitor is still reading.
 */
export function pageComponent<P extends object = object>(load: () => Promise<PageModule<P>>) {
  let loaded: ComponentType<P> | null = null;
  const preload = () =>
    load().then((module) => {
      loaded = module.default;
      return module;
    });
  const Lazy = lazy(preload);

  // Held in state so that a page which began as Lazy stays Lazy: swapping the
  // component on a later render would remount it.
  const Page = (props: P) => {
    const [Component] = useState<ComponentType<P>>(() => loaded ?? (Lazy as ComponentType<P>));
    return <Component {...props} />;
  };
  return Object.assign(Page, { preload });
}
