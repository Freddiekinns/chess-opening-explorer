import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WeakSpots } from '../WeakSpots';
import type { WeakSpot } from '../weakSpots';

const spot = (name: string, family: string): WeakSpot => ({
  line: [{ san: 'e4', from: 'e2', to: 'e4', fen: 'x' }],
  name,
  family,
  games: 4,
  win: 1,
  draw: 1,
  loss: 2,
  score: 0.375,
  usual: 0.8,
});
const dict = {
  sicilian: { id: 'sicilian', display_name: 'Sicilian Defense' },
  italian: { id: 'italian', display_name: 'Italian Game' },
};
const show = (s: WeakSpot) =>
  render(<WeakSpots spots={[s]} usual={0.8} side="black" familiesDict={dict} onPick={() => {}} />);

describe('WeakSpots', () => {
  it('names the family where the opening’s own name doesn’t say it', () => {
    show(spot("Bishop's Opening: Paulsen Defence", 'italian'));
    expect(screen.getByText('Italian Game')).toBeInTheDocument();
  });

  it('leaves the family out where only the spelling differs', () => {
    show(spot('Sicilian Defence', 'sicilian'));
    expect(screen.queryByText('Sicilian Defense')).not.toBeInTheDocument();
  });

  it('shows the score in whole percent', () => {
    show(spot('Sicilian Defence', 'sicilian'));
    expect(screen.getByText('38%')).toBeInTheDocument();
  });
});
