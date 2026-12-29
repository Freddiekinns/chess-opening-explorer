import homeBoard from 'virtual:home-board';
import { expect, it } from 'vitest';

/** Chosen labels that shorten a name rather than repeat a part of it. */
const SHORTER: Record<string, string> = {
  'Two Knights, 4.Ng5': 'Two Knights Defense',
  "King's Indian Defense": "King's Indian",
};

it('gives each pick a name its own page answers to', () => {
  for (const { label, name } of homeBoard.picks) {
    if (label) expect(name).toContain(SHORTER[label] ?? label);
  }
});
