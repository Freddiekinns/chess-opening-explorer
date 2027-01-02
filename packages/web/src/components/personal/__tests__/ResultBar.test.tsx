import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { ResultBar } from '../ResultBar';

describe('ResultBar', () => {
  it('draws a zero in the quiet colour, not the win or loss colour', () => {
    const { container } = render(<ResultBar win={4} draw={1} loss={0} />);
    const [won, lost] = [...container.querySelectorAll('b')];
    expect(won.className).not.toMatch(/zero/);
    expect(lost.className).toMatch(/zero/);
  });

  it('quietens a zero win too', () => {
    const { container } = render(<ResultBar win={0} draw={0} loss={2} words />);
    const won = container.querySelector('b');
    expect(won?.className).toMatch(/zero/);
  });
});
