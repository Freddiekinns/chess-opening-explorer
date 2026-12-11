import { describe, it, expect } from 'vitest';
import { lineReach, moveLabel } from '../lineReach';

// A band at one position: the moves played there and how often.
const at = (moves: Record<string, number>) => {
  const totalGames = Object.values(moves).reduce((s, g) => s + g, 0);
  return {
    u1400: {
      totalGames,
      moves: Object.entries(moves).map(([san, games]) => ({ san, games })),
    },
  };
};

// 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6, learned as White.
const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6'];
const fens = moves.map((_, i) => `fen${i}`).concat('fen8');

describe('lineReach', () => {
  it("multiplies the opponent's shares after the first four plies", () => {
    const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
    bands[5] = at({ a6: 20, Nf6: 30, Bc5: 50 }); // 3…a6: 20%
    bands[7] = at({ Nf6: 50, d6: 50 }); // 4…Nf6: 50%
    const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
    expect(r).not.toBeNull();
    expect(r!.reach).toBeCloseTo(0.1);
    // Where most leave: the first opponent ply under half, and its top move.
    expect(r!.leave).toEqual({ ply: 5, played: 'Bc5', share: 0.5, lineShare: 0.2 });
    expect(r!.enterPly).toBe(4);
  });

  it('ignores the learner’s own moves, which are chosen', () => {
    const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
    bands[4] = at({ Bb5: 1, Bc4: 99 }); // White's own move: not a factor
    bands[5] = at({ a6: 80, Nf6: 20 });
    bands[7] = at({ Nf6: 90, d6: 10 });
    const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
    expect(r!.reach).toBeCloseTo(0.72);
    expect(r!.leave).toBeNull();
    expect(r!.thin).toBeNull();
  });

  it('counts a ply with no stats as followed, so the reach is an upper bound', () => {
    const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
    bands[7] = at({ Nf6: 25, d6: 75 });
    const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
    expect(r!.reach).toBeCloseTo(0.25);
    expect(r!.measured).toBe(1);
  });

  it('bounds a line move outside the top moves by the smallest listed share', () => {
    const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
    bands[5] = {
      u1400: {
        totalGames: 100,
        moves: [60, 10, 9, 8, 7, 6].map((games, k) => ({
          san: ['Nf6', 'Bc5', 'd6', 'g6', 'f5', 'Nge7'][k],
          games,
        })),
      },
    }; // six listed, a6 not among them
    const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
    expect(r!.reach).toBeCloseTo(0.06);
  });

  it('says nothing for a short line or one with no stats after the opening', () => {
    const bands = fens.map(() => null);
    expect(lineReach({ moves: moves.slice(0, 6), bands, side: 'white', band: 'u1400' })).toBeNull();
    expect(lineReach({ moves, bands, side: 'white', band: 'u1400' })).toBeNull();
  });
});

it('finds where the line thins out when its move is the most common but under half', () => {
  const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
  bands[5] = at({ a6: 40, Nf6: 30, Bc5: 30 });
  bands[7] = at({ Nf6: 45, d6: 35, b5: 20 });
  const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
  expect(r!.leave).toBeNull();
  expect(r!.thin).toEqual({ ply: 5, lineShare: 0.4 });
});

it('counts a line move missing from a short move list as unplayed', () => {
  const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
  bands[5] = at({ Nf6: 60, Bc5: 40 }); // fewer than six listed: a6 wasn't played
  const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
  expect(r!.reach).toBe(0);
});

it('does not call a near tie "most leave"', () => {
  const bands = fens.map(() => null) as (ReturnType<typeof at> | null)[];
  bands[5] = at({ Nf6: 33, a6: 32, Bc5: 35 }); // top 35% vs the line's 32%
  const r = lineReach({ moves, bands, side: 'white', band: 'u1400' });
  expect(r!.leave).toBeNull();
  expect(r!.thin).toEqual({ ply: 5, lineShare: 0.32 });
});

describe('moveLabel', () => {
  it('numbers White and Black moves', () => {
    expect(moveLabel(4, 'Bb5')).toBe('3.Bb5');
    expect(moveLabel(5, 'a6')).toBe('3…a6');
  });
});
