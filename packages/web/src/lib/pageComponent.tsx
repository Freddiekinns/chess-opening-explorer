import { lazy, useState, type ComponentType } from 'react';

type PageModule = { default: ComponentType };

/**
 * A route's page in its own chunk, like React.lazy, except that a page already
 * loaded renders at once. A lazy component suspends on its first render even
 * with its chunk in hand, and React then holds the spinner up for 300 ms before
 * it lets the page replace it.
 */
export function pageComponent(load: () => Promise<PageModule>) {
  let loaded: ComponentType | null = null;
  const preload = () =>
    load().then((module) => {
      loaded = module.default;
      return module;
    });
  const Lazy = lazy(preload);

  // Held in state so that a page which began as Lazy stays Lazy: swapping the
  // component on a later render would remount it.
  const Page = () => {
    const [Component] = useState<ComponentType>(() => loaded ?? Lazy);
    return <Component />;
  };
  return Object.assign(Page, { preload });
}
