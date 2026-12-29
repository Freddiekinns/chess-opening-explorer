import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router-dom';

import { ScrollToTop } from '../App';
import { EXPLORER_STEP } from '../lib/openingBook';

/* Every step on the board can be a route change, which ScrollToTop answered by
   jumping to the top of the page, away from the move rows. The board's own steps
   keep the offset; every other navigation still starts at the top. */
describe('who keeps the scroll position', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    render(
      <MemoryRouter initialEntries={['/opening/one']}>
        <ScrollToTop />
        <Link to="/opening/two" state={EXPLORER_STEP}>
          A step
        </Link>
        <Link to="/analyse">Analyse</Link>
      </MemoryRouter>
    );
    scrollTo.mockClear();
  });

  test('a step on the board does', async () => {
    await userEvent.click(screen.getByRole('link', { name: 'A step' }));
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test('any other navigation starts at the top', async () => {
    await userEvent.click(screen.getByRole('link', { name: 'Analyse' }));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
