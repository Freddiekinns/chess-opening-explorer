import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { analyseGames } from '../../../../../shared/src/utils/personal-analysis';
import { buildOpeningsMap } from '../../../../../shared/src/utils/pgn-utils';
import type { DashboardData } from '../personalStatsLib';

const mobile = vi.hoisted(() => ({ value: true }));
vi.mock('../../../hooks/useMediaQuery', async (orig) => ({
  ...(await orig<typeof import('../../../hooks/useMediaQuery')>()),
  useIsMobile: () => mobile.value,
}));
const track = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/analytics', () => ({ trackEvent: track }));

import { AnalyseBoard } from '../AnalyseBoard';

const E4_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const openingsMap = buildOpeningsMap([
  { fen: E4_FEN, name: "King's Pawn Game", eco: 'B00', moves: '1. e4', family_id: 'kings-pawn' },
]);
const game = (result: string, moves: string) =>
  `[White "alice"]\n[Black "bob"]\n[Result "${result}"]\n\n${moves} ${result}`;

let dashboard: DashboardData;
beforeAll(async () => {
  dashboard = (await analyseGames(
    [game('1-0', '1. e4 e5 2. Nf3'), game('1/2-1/2', '1. e4 e5 2. Nc3'), game('0-1', '1. e4 c5')],
    'alice',
    openingsMap
  )) as DashboardData;
});

beforeEach(() => {
  mobile.value = true;
  track.mockClear();
});

const renderBoard = () =>
  render(
    <MemoryRouter>
      <AnalyseBoard
        dashboard={dashboard}
        username="alice"
        platform="chess.com"
        familiesDict={{}}
        onAnother={() => {}}
      />
    </MemoryRouter>
  );

/** A row of the moves table, by its move. */
const moveRow = (san: string) =>
  within(screen.getByRole('list', { name: /moves/i })).getByRole('button', {
    name: new RegExp(`^${san}\\b`),
  });

describe('AnalyseBoard', () => {
  it('shows a card per side with its games, White chosen', () => {
    renderBoard();
    const white = screen.getByRole('button', { name: /As White/ });
    const black = screen.getByRole('button', { name: /As Black/ });
    expect(white).toHaveAttribute('aria-pressed', 'true');
    expect(black).toHaveAttribute('aria-pressed', 'false');
    expect(white).toHaveTextContent('3 games');
    expect(black).toHaveTextContent('0 games');
  });

  it('lists your moves at the start, and plays one from the table', () => {
    renderBoard();
    expect(screen.getByRole('heading', { name: 'Your moves' })).toBeInTheDocument();
    fireEvent.click(moveRow('e4'));
    expect(
      within(screen.getByRole('group', { name: 'Moves' })).getByText(/e4/)
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Moves you face' })).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith('analyse_action', { what: 'move' });
  });

  it('says so when only one game reached the position', () => {
    renderBoard();
    fireEvent.click(moveRow('e4'));
    fireEvent.click(moveRow('c5'));
    expect(
      screen.getByText(
        'Only one of your games reached this position, so there is nothing to compare yet.'
      )
    ).toBeInTheDocument();
  });

  it('switching side starts again, and a side with no games says so', () => {
    renderBoard();
    fireEvent.click(moveRow('e4'));
    fireEvent.click(screen.getByRole('button', { name: /As Black/ }));
    expect(screen.getByRole('button', { name: /As Black/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByText('None of these games were played as Black.')).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith('analyse_action', { what: 'side' });
  });

  it('Study goes to the opening page, and keeps its place hidden at the start', () => {
    renderBoard();
    expect(screen.queryByRole('link', { name: /Study/ })).toBeNull();
    fireEvent.click(moveRow('e4'));
    expect(screen.getByRole('link', { name: /Study/ })).toHaveAttribute(
      'href',
      `/opening/${encodeURIComponent(E4_FEN)}?ref=personal&platform=chess.com&username=alice`
    );
  });

  it('back, forward and start again step through the line', () => {
    renderBoard();
    fireEvent.click(moveRow('e4'));
    fireEvent.click(moveRow('e5'));
    fireEvent.click(screen.getByRole('button', { name: 'Back one move' }));
    expect(screen.getByRole('heading', { name: 'Moves you face' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Forward one move' }));
    expect(screen.getByRole('heading', { name: 'Your moves' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('button', { name: 'Start again' })).toBeDisabled();
  });

  it('on a computer, Next moves is the tab that opens first', () => {
    mobile.value = false;
    renderBoard();
    expect(screen.getByRole('tab', { name: 'Next moves' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Your openings' }));
    expect(screen.getByRole('tab', { name: 'Your openings' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(track).toHaveBeenCalledWith('analyse_action', { what: 'tab' });
  });
});
