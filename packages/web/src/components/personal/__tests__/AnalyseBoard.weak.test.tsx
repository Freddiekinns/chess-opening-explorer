import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import hikaru from '../../../data/sample-reports/hikaru.json';
import magnus from '../../../data/sample-reports/magnus.json';
import type { DashboardData } from '../personalStatsLib';

const mobile = vi.hoisted(() => ({ value: true }));
vi.mock('../../../hooks/useMediaQuery', async (orig) => ({
  ...(await orig<typeof import('../../../hooks/useMediaQuery')>()),
  useIsMobile: () => mobile.value,
}));
const track = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/analytics', () => ({ trackEvent: track }));

import { AnalyseBoard } from '../AnalyseBoard';

const dashboardOf = (r: unknown) => (r as { dashboard: DashboardData }).dashboard;
const dashboard = dashboardOf(magnus);

beforeEach(() => {
  mobile.value = true;
  track.mockClear();
});

const renderBoard = (d: DashboardData = dashboard) =>
  render(
    <MemoryRouter>
      <AnalyseBoard
        dashboard={d}
        username="DrNykterstein"
        platform="lichess"
        familiesDict={{}}
        onAnother={() => {}}
      />
    </MemoryRouter>
  );

const asBlack = () =>
  fireEvent.click(
    within(screen.getAllByRole('group', { name: 'Side' })[0]).getByRole('button', {
      name: /As Black/,
    })
  );
const show = () => screen.getByRole('group', { name: 'Next moves or weak spots' });
const weakRow = (name: RegExp) =>
  within(screen.getByRole('list', { name: 'Weak spots' })).getByRole('button', { name });

describe('AnalyseBoard weak spots on a phone', () => {
  it('puts a Next moves / Weak spots switch above the moves, Next moves chosen', () => {
    renderBoard();
    asBlack();
    expect(within(show()).getByRole('button', { name: 'Next moves' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(within(show()).getByRole('button', { name: /Weak spots/ })).toHaveTextContent('2');
    expect(screen.getByRole('list', { name: /moves/i })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Weak spots' })).not.toBeInTheDocument();
  });

  it('lists the weak spots in place of the moves', () => {
    renderBoard();
    asBlack();
    fireEvent.click(within(show()).getByRole('button', { name: /Weak spots/ }));
    expect(screen.getByText(/As Black you score 84%/)).toBeInTheDocument();
    expect(weakRow(/^Sicilian Defence, 1\.e4 c5 2\.Nf3: 5 games/)).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /moves from here/i })).not.toBeInTheDocument();
  });

  it('a spot goes on the board and back to Next moves; the switch returns to the list', () => {
    renderBoard();
    asBlack();
    fireEvent.click(within(show()).getByRole('button', { name: /Weak spots/ }));
    fireEvent.click(weakRow(/^Sicilian Defence/));
    expect(screen.getByRole('heading', { level: 2, name: 'Sicilian Defence' })).toBeInTheDocument();
    expect(within(show()).getByRole('button', { name: 'Next moves' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: /^d6\b/ })).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith('analyse_action', { what: 'weak_spot' });

    fireEvent.click(within(show()).getByRole('button', { name: /Weak spots/ }));
    expect(screen.getByRole('list', { name: 'Weak spots' })).toBeInTheDocument();
  });

  it('shows no count when there are no weak spots, and says so', () => {
    renderBoard(dashboardOf(hikaru)); // As White: 93%, and nowhere well under it
    const weak = within(show()).getByRole('button', { name: /Weak spots/ });
    expect(weak).toHaveTextContent(/^Weak spots$/);
    fireEvent.click(weak);
    expect(screen.getByText(/No weak spots as White/)).toBeInTheDocument();
  });
});

describe('AnalyseBoard weak spots on a computer', () => {
  it('is a third tab, with its count', () => {
    mobile.value = false;
    renderBoard();
    asBlack();
    const tab = screen.getByRole('tab', { name: /Weak spots/ });
    expect(tab).toHaveTextContent('2');
    fireEvent.click(tab);
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(weakRow(/^Scandinavian Defense: Mieses-Kotroc Variation/)).toBeInTheDocument();
  });
});
