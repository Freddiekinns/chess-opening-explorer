import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Records whether the board view's module was loaded at all.
const board = vi.hoisted(() => ({ loaded: false }));
vi.mock('../AnalyseBoard', async (orig) => {
  board.loaded = true;
  return orig();
});

describe('PersonalOpeningStats, before a result', () => {
  it('the landing screen does not load the board view', async () => {
    sessionStorage.clear();
    const { PersonalOpeningStats } = await import('../PersonalOpeningStats');
    render(
      <MemoryRouter>
        <PersonalOpeningStats getOpeningsData={async () => []} />
      </MemoryRouter>
    );
    expect(await screen.findByRole('button', { name: /Hikaru/ })).toBeInTheDocument();
    expect(board.loaded).toBe(false);
  });
});
