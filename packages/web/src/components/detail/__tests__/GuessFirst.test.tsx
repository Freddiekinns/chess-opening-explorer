import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GuessFirst, type EngineVerdict } from '../GuessFirst';
import type { PageBands } from '../../../hooks/useExplorerResult';
import type { ExplorerResult } from '../../../lib/lichessExplorer';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));
import { trackEvent } from '../../../lib/analytics';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';

function result(moves: [string, number, number][]): ExplorerResult {
  const total = moves.reduce((a, m) => a + m[1], 0);
  return {
    totalGames: total,
    white: 0,
    draws: 0,
    black: 0,
    averageRating: null,
    topGames: [],
    moves: moves.map(([san, games, whitePct]) => ({
      san,
      games,
      whitePct,
      drawPct: 10,
      blackPct: 90 - whitePct,
    })),
  } as ExplorerResult;
}

const bands = {
  all: null,
  u1400: null,
  '1400': result([
    ['Bc4', 4800, 50],
    ['Bb5', 3000, 48],
    ['d4', 1500, 52],
    ['Nc3', 600, 45],
    ['h3', 100, 40],
  ]),
  '1800': null,
  '2200': result([
    ['Bb5', 6000, 50],
    ['Bc4', 2000, 49],
  ]),
} as PageBands;

describe('GuessFirst (experiment, idea 9)', () => {
  it('asks for a guess among the moves played at the level, in no telling order', () => {
    render(
      <GuessFirst bands={bands} level="1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    expect(screen.getByText('What would you play here, as White?')).toBeTruthy();
    const names = screen
      .getAllByRole('button')
      .map((b) => b.textContent)
      .filter((t) => t !== 'Skip');
    expect(names).toEqual(['Bb5', 'Bc4', 'd4', 'Nc3']);
  });

  it('reveals shares and scores at the level and the Expert share, never "better"', () => {
    render(
      <GuessFirst bands={bands} level="1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'd4' }));
    expect(screen.getByRole('status').textContent).toBe(
      'The most played move at Intermediate is Bc4.'
    );
    const bb5 = screen.getByRole('row', { name: /Bb5/ });
    expect(bb5.textContent).toContain('30%'); // played at 1400
    expect(bb5.textContent).toContain('53%'); // 48 + 10/2
    expect(bb5.textContent).toContain('75%'); // played at 2200
    expect(screen.getByRole('row', { name: /Nc3/ }).textContent).toContain('<5%');
    expect(document.body.textContent).not.toMatch(/better/i);
    expect(trackEvent).toHaveBeenCalledWith('guess_pick', { match: 0, level: '1400' });
  });

  it('says so when the guess is the level’s most played move', () => {
    render(
      <GuessFirst bands={bands} level="1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Bc4' }));
    expect(screen.getByRole('status').textContent).toBe(
      'Yes: Bc4 is the most played move at Intermediate.'
    );
  });

  it('opens practice from the reveal', () => {
    const onPractise = vi.fn();
    render(
      <GuessFirst
        bands={bands}
        level={null}
        fen={FEN}
        name="Italian Game"
        onPractise={onPractise}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Bb5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Practise this line' }));
    expect(onPractise).toHaveBeenCalledWith('white');
    expect(trackEvent).toHaveBeenCalledWith('guess_practise', { level: '1400' });
  });

  it('focuses the answer after a guess, for keyboard and screen-reader users', () => {
    render(
      <GuessFirst bands={bands} level="1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Bb5' }));
    expect(document.activeElement).toBe(screen.getByRole('status'));
  });

  it('drops the Expert column when the level is Expert', () => {
    const expertOnly = { ...bands, '2200': bands['1400'] } as PageBands;
    render(
      <GuessFirst
        bands={expertOnly}
        level="2200"
        fen={FEN}
        name="Italian Game"
        onPractise={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Bb5' }));
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Move',
      'Played at Expert',
      'Scores at Expert',
    ]);
  });

  it("frames the guess as the opponent's move when the page's side is not to move", () => {
    const onPractise = vi.fn();
    render(
      <GuessFirst
        bands={bands}
        level="1400"
        fen={FEN}
        name="Sicilian Defense: Najdorf Variation"
        family="sicilian"
        onPractise={onPractise}
      />
    );
    expect(screen.getByText('Your opponent, White, is to move. What do they play?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bb5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Practise this line' }));
    expect(onPractise).toHaveBeenCalledWith('black');
  });

  it('can be skipped', () => {
    render(
      <GuessFirst bands={bands} level="1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.queryByLabelText('Guess the move')).toBeNull();
  });

  it('shows nothing when the level has too few games to guess from', () => {
    const { container } = render(
      <GuessFirst bands={bands} level="u1400" fen={FEN} name="Italian Game" onPractise={vi.fn()} />
    );
    expect(container.textContent).toBe('');
  });

  describe('with the engine’s verdict', () => {
    // The card shows Bb5, Bc4, d4 and Nc3 at Intermediate.
    const engine: EngineVerdict = {
      engine: 'Stockfish 16',
      depth: 18,
      best: 'Bb5',
      moves: { Bb5: 0, Bc4: 12, d4: 64, Nc3: 140 },
    };
    const reveal = (verdict: EngineVerdict | null) => {
      render(
        <GuessFirst
          bands={bands}
          level="1400"
          fen={FEN}
          name="Italian Game"
          engine={verdict}
          onPractise={vi.fn()}
        />
      );
      fireEvent.click(screen.getByRole('button', { name: 'd4' }));
    };

    it('ranks every shown move, calling close ones equal and the rest worse by half pawns', () => {
      reveal(engine);
      expect(
        screen.getByText(
          'Stockfish 16 (depth 18) on these moves: Bb5 and Bc4 are about equal; d4 is about half a pawn worse; Nc3 is about 1.5 pawns worse.'
        )
      ).toBeTruthy();
    });

    it('says a move that allows mate does', () => {
      reveal({ ...engine, moves: { ...engine.moves, Nc3: 2990 } });
      expect(screen.getByText(/Nc3 allows a forced mate\.$/)).toBeTruthy();
    });

    it('makes no engine claim where the engine did not look', () => {
      reveal(null);
      expect(screen.queryByText(/Stockfish/)).toBeNull();
    });

    it('says nothing when any shown move is unjudged, so no pick is left out', () => {
      const three = Object.fromEntries(
        Object.entries(engine.moves).filter(([san]) => san !== 'Nc3')
      );
      reveal({ ...engine, moves: three });
      expect(screen.queryByText(/Stockfish/)).toBeNull();
    });
  });
});
