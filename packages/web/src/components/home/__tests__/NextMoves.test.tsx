import { useLayoutEffect, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import type { BoardPosition, MovesView } from '../../../lib/boardPosition';
import { NextMoves } from '../NextMoves';

/** Moves nobody has counted, which are listed all the same. */
const position = (key: string, sans: string[]): BoardPosition => ({
  key,
  opening: null,
  bands: null,
  named: Object.fromEntries(sans.map((san) => [san, { fen: `${key} ${san}`, name: san }])),
});

/** Plays the first reply in the instant the list is drawn. */
function QuickPlay() {
  const [at, setAt] = useState(position('first', ['e4']));
  useLayoutEffect(() => {
    // No pointer: a click from the keyboard has no detail.
    fireEvent.click(document.querySelector('li button, li a')!, { detail: 0 });
  }, []);
  return (
    <NextMoves
      position={at}
      view={null}
      ply={0}
      onPlay={() => setAt(position('next', ['c5', 'e5']))}
    />
  );
}

it('moves the focus to the next list, however soon a move is played from this one', async () => {
  render(
    <MemoryRouter>
      <QuickPlay />
    </MemoryRouter>
  );
  const row = await screen.findByRole('link', { name: /c5/ });
  expect(row).toHaveFocus();
});

it('says which moves leave the book, and not that an unnamed page does', () => {
  const at = position('here', []);
  at.opening = null;
  at.named = { exf4: { fen: 'x', name: 'Vienna Gambit: 3...exf4' } };
  const move = (san: string) => ({ san, uci: '', white: 40, draws: 20, black: 40, games: 100 });
  const view = {
    band: 'all',
    thin: false,
    result: {
      white: 80,
      draws: 40,
      black: 80,
      totalGames: 200,
      moves: [move('exf4'), move('Nc6')],
    },
  } as unknown as MovesView;
  render(
    <MemoryRouter>
      <NextMoves position={at} view={view} ply={5} parent="Vienna Gambit" onPlay={() => {}} />
    </MemoryRouter>
  );
  expect(screen.getByRole('button', { name: /Nc6/ })).toHaveTextContent('Out of book');
  expect(screen.getByRole('link', { name: /exf4/ })).not.toHaveTextContent('Out of book');
});
