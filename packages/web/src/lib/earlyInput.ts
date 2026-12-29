/**
 * What a visitor did on the home page before the app was there to answer it.
 *
 * index.html draws the first screen (vite-plugins/homeShell.ts), whose links
 * work by themselves but whose search box and buttons do nothing yet, and React
 * replaces it all when it starts. The script beside that drawing notes what is
 * typed and the last thing pressed; the page does it again here.
 */
interface EarlyInput {
  /** The last control pressed or typed in, by its label. */
  last?: string | null;
  typed?: string;
  /** The label of the box that was typed in. */
  into?: string;
}

declare global {
  interface Window {
    earlyInput?: EarlyInput;
  }
}

/** The same words as `label` in vite-plugins/homeShell.ts. */
const labelOf = (el: HTMLButtonElement | HTMLInputElement) =>
  el.getAttribute('aria-label') ||
  (el instanceof HTMLInputElement ? el.placeholder : el.textContent?.trim());

export function replayEarlyInput(): void {
  const early = window.earlyInput;
  delete window.earlyInput;
  if (!early) return;
  const named = (label: string | null | undefined) =>
    label
      ? [...document.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input')].find(
          (el) => labelOf(el) === label
        )
      : undefined;

  const box = named(early.into);
  if (box && early.typed) {
    // Past React's own setter, or it would see no change to report.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
      box,
      early.typed
    );
    box.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const last = named(early.last);
  // A phone's box is a button in all but looks: it opens the search.
  if (last instanceof HTMLInputElement && !last.readOnly) last.focus();
  else last?.click();
}
