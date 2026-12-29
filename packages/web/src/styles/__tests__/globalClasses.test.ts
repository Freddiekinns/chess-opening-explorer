import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { readWebSource } from '../../test/readSource';

/** Names a component carries for a test or another component to find, unstyled. */
const UNSTYLED = ['main-grid', 'opening-grid-item', 'card-board'];

/**
 * A class no stylesheet defines draws nothing and says nothing: clearing out the
 * old pages' CSS took the card titles' and "Opening not found"'s with it, and
 * every rendered test still passed.
 */
it('defines every global class a component names', () => {
  const src = join(process.cwd(), 'src');
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file.endsWith('.tsx') && !file.includes('__tests__')
  );
  const css = readWebSource('src/styles/simplified.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const defined = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(([, name]) => name));
  const missing = files.flatMap((file) =>
    [...readFileSync(join(src, file), 'utf8').matchAll(/className="([^"]+)"/g)]
      .flatMap(([, names]) => names.split(/\s+/))
      .filter((name) => !defined.has(name) && !UNSTYLED.includes(name))
      .map((name) => `${file}: ${name}`)
  );
  expect(missing).toEqual([]);
});
