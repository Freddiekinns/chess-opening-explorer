import { describe, expect, test } from 'vitest';
import { levelEcho } from '../explorerStats';

describe('levelEcho', () => {
  test('uses the rating range, not the learner label', () => {
    expect(levelEcho('1400')).toBe('1400–1800');
    expect(levelEcho('all')).toBe('all ratings');
    expect(levelEcho('u1400')).toBe('under 1400');
  });

  test('masters echoes as "masters", so labels do not read "Games · master games"', () => {
    expect(levelEcho('masters')).toBe('masters');
  });
});
