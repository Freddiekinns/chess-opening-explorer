import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { analyseGames } from '../../../../../shared/src/utils/personal-analysis';
import { buildOpeningsMap } from '../../../../../shared/src/utils/pgn-utils';
import type { DashboardData } from '../personalStatsLib';

const replay = vi.hoisted(() => ({
  replayMoves: vi.fn(() => Promise.reject(new Error('chunk failed to load'))),
  warmReplay: vi.fn(),
}));
vi.mock('../replayMoves', () => replay);
vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('../../../hooks/useMediaQuery', async (orig) => ({
  ...(await orig<typeof import('../../../hooks/useMediaQuery')>()),
  useIsMobile: () => true,
}));

import { AnalyseBoard } from '../AnalyseBoard';

const E4_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

describe('AnalyseBoard, replaying a row', () => {
  it('starts loading chess.js when the board appears, and a failed load leaves the board as it was', async () => {
    const map = buildOpeningsMap([
      {
        fen: E4_FEN,
        name: "King's Pawn Game",
        eco: 'B00',
        moves: '1. e4',
        family_id: 'kings-pawn',
      },
    ]);
    const game = (result: string) =>
      `[White "alice"]\n[Black "bob"]\n[Result "${result}"]\n\n1. e4 e5 ${result}`;
    const dashboard = (await analyseGames(
      [game('1-0'), game('0-1')],
      'alice',
      map
    )) as DashboardData;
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
    expect(replay.warmReplay).toHaveBeenCalledTimes(1);

    const list = screen.getByRole('list', { name: 'Your openings' });
    fireEvent.click(within(list).getByRole('button', { name: /^Kings Pawn: 2 games/ }));
    fireEvent.click(within(list).getByRole('button', { name: /^King's Pawn Game: 2 games/ }));
    await new Promise((r) => setTimeout(r, 50));
    expect(replay.replayMoves).toHaveBeenCalledWith('1. e4');
    expect(screen.getByText('Starting position')).toBeInTheDocument();
  });
});
