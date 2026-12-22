import { Chess } from 'chess.js';

const ANNOTATION_FALLBACK = '#9bb26a';

/** Arrows are SVG attributes, which can't read a CSS variable, so resolve it. */
export function annotationColour(): string {
  if (typeof document === 'undefined') return ANNOTATION_FALLBACK;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-annotation')
    .trim();
  return value || ANNOTATION_FALLBACK;
}

/** The squares a move runs between; null when it can't be played from `fen`. */
export function moveSquares(fen: string, san: string): { from: string; to: string } | null {
  try {
    const { from, to } = new Chess(fen).move(san);
    return { from, to };
  } catch {
    return null;
  }
}
