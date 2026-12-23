/**
 * index.html downloads the app's stylesheet without applying it, so that the
 * content drawn before React paints at once (vite-plugins/firstLoad.ts). Switch
 * it on, once it is here. In dev there is no such link and nothing to wait for.
 */
export async function applyAppStyles(): Promise<void> {
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[data-app-styles]')];
  await Promise.all(
    links.map(async (link) => {
      if (!link.sheet) {
        await new Promise((resolve) => {
          link.addEventListener('load', resolve, { once: true });
          // An unstyled page is still a page. The timer is for a link that
          // failed before this ran, whose error event has been and gone.
          link.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 3000);
        });
      }
      link.media = 'all';
    })
  );
}

/** The fonts wait until the app starts too; index.html says why. */
export function loadFonts(): void {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/fonts/fonts.css';
  document.head.append(link);
}
