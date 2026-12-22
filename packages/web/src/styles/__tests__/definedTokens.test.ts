import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { readWebSource } from '../../test/readSource';

/**
 * A `var()` naming a token nobody defines is not an error: the browser drops
 * the declaration and says nothing. The repertoire headings lost their size
 * that way when `--font-size-h2` was removed, and the "no results" panel never
 * had a background.
 */
const webRoot = join(__dirname, '../../..');

const sources = readdirSync(join(webRoot, 'src'), { recursive: true, encoding: 'utf8' })
  .map((file) => file.replace(/\\/g, '/'))
  .filter((file) => /\.(css|tsx?)$/.test(file) && !file.includes('__tests__/'))
  .map((file) => ({
    file,
    text: readWebSource(`src/${file}`).replace(/\/\*[\s\S]*?\*\//g, ''),
  }));

describe('design tokens', () => {
  it('defines every token used without a fallback', () => {
    // Set in a stylesheet (`--x: …`) or from an inline style (`'--x': …`).
    const defined = new Set(
      sources.flatMap(({ text }) => [...text.matchAll(/(--[\w-]+)['"]?\]?\s*:/g)].map((m) => m[1]))
    );
    const missing = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)]
        .filter((m) => !defined.has(m[1]))
        .map((m) => `${file}: ${m[1]}`)
    );

    expect(missing).toEqual([]);
  });
});
