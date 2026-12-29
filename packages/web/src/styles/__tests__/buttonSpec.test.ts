import { describe, it, expect } from 'vitest';
import { readWebSource } from '../../test/readSource';

/**
 * The button tiers: primary is filled --color-brand-orange on
 * --color-text-inverse; accent-outline is transparent with an orange border and
 * orange label; secondary is the grey --btn--secondary.
 *
 * Practice is **accent-outline**. It was filled primary until 2026-07-30: how
 * much of the page's attention it has earned is the product owner's call, and the
 * answer is not yet. See §3.4 of the UX-review spec before promoting it back.
 *
 * In a stylesheet test because Vitest proxies CSS module class names: nothing
 * rendered can observe a background colour.
 */

/** The rule where `selector` stands alone at the start of a line. */
const ruleBody = (css: string, selector: string): string => {
  const match = new RegExp(`^\\${selector} \\{`, 'm').exec(css);
  expect(match, `${selector} not found`).not.toBeNull();
  const start = match!.index;
  return css.slice(start, css.indexOf('}', start));
};

describe('button tiers', () => {
  it('draws Practice as an orange outline, not a fill', () => {
    const css = readWebSource('src/pages/BoardHomePage.module.css');
    const shape = ruleBody(css, '.practise');
    // The orange is its own rule, after the one it shares its shape with.
    const accent = ruleBody(css.slice(css.indexOf(shape) + shape.length), '.practise');

    expect(shape).toMatch(/background:\s*none/);
    expect(accent).toMatch(/border-color:[^;]*--color-brand-orange/);
    expect(accent).toMatch(/color:\s*var\(--color-brand-orange/);
    expect(accent).not.toMatch(/background/);
  });

  it('keeps Load more below Practice: no brand colour on pagination', () => {
    const rule = ruleBody(readWebSource('src/styles/simplified.css'), '.load-more-btn');

    expect(rule).not.toMatch(/--color-brand-orange/);
  });
});
