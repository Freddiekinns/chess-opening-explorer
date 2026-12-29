import { expect, it } from 'vitest';
import { levelLabel } from '../styleProfile';

// It used to fall back to "Beginner", stating something nobody had judged.
it('gives the shown level word or nothing, never a default', () => {
  const level = { axis: 'level', value: 'advanced', label: 'Advanced', glossary: 'Long lines.' };
  expect(levelLabel({ words: [level], plans: [] })).toBe('Advanced');
  expect(levelLabel({ words: [], plans: [] })).toBeUndefined();
  expect(levelLabel(null)).toBeUndefined();
});
