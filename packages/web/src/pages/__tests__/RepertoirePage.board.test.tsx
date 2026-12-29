import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';

vi.mock('../../lib/homeSwitch', () => ({ HOME_BOARD_ON: true, homeBoard: true, labSearch: '' }));

import RepertoirePage from '../RepertoirePage';

const italian = {
  fen: 'fen-a',
  name: 'Italian Game',
  eco: 'C50',
  moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4',
  savedAt: 1,
  color: 'black',
};

function visit() {
  localStorage.setItem('chess-repertoire', JSON.stringify([italian]));
  const router = createMemoryRouter(
    [
      { path: '/repertoire', element: <RepertoirePage /> },
      { path: '/opening/:fen', element: <p>An opening</p> },
    ],
    { initialEntries: ['/repertoire'] }
  );
  render(<RouterProvider router={router} />);
  return router;
}
beforeEach(() => localStorage.clear());

it('opens an opening from the side it was saved from', async () => {
  const router = visit();
  const link = screen.getByRole('link', { name: 'Italian Game' });
  expect(link).toHaveAttribute('href', '/opening/fen-a');
  fireEvent.click(link);
  await screen.findByText('An opening');
  expect(router.state.location.state).toMatchObject({ side: 'black' });
});

it('gives the side back when a removal is undone', () => {
  visit();
  fireEvent.click(screen.getByRole('button', { name: 'Remove from repertoire' }));
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(JSON.parse(localStorage.getItem('chess-repertoire')!)).toMatchObject([{ color: 'black' }]);
});
