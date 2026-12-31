import { afterEach, describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { branchCandidates, findFinishBranch } from '../finishBranch';

type Row = [san: string, games: number, whitePct?: number];
const stats = (rows: Row[]) => ({
  totalGames: 10000,
  white: 0,
  draws: 0,
  black: 0,
  averageRating: 1600,
  topGames: [],
  moves: rows.map(([san, games, whitePct = 50]) => ({
    san,
    games,
    whitePct,
    drawPct: 0,
    blackPct: 100 - whitePct,
  })),
});
const at = (moves: string[]) => {
  const g = new Chess();
  moves.forEach((m) => g.move(m));
  return g.fen();
};

// The French for Black: White can leave at move 2 (Nf3) and at move 3 (e5).
const LINE = ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6'];
const bands = LINE.map((san, i) => ({
  bands: {
    1400: stats(
      i === 2
        ? [
            ['d4', 6000],
            ['Nf3', 3000],
          ]
        : i === 4
          ? [
              ['Nc3', 3000],
              ['e5', 4000],
              ['f3', 500],
            ]
          : [[san, 9000]]
    ),
  },
}));
const ask = { moves: LINE, bands, side: 'black' as const, level: '1400' };

const E5 = ['e4', 'e6', 'd4', 'd5', 'e5'];
const named = (moves: string[]) => ({ fen: at(moves), name: moves.join(' '), moves });
const FULL = [...E5, 'c5', 'c3', 'Nc6'];

/** The server: named lines by prefix, and the stats at each position asked for. */
function serve(lines: Record<string, string[][]>, known: Record<string, Row[]>) {
  global.fetch = vi.fn((url: string) => {
    const q = new URL(url, 'http://x').searchParams;
    const data = url.includes('lines-from')
      ? q
          .get('moves')!
          .split('|')
          .map((p) => (lines[p] ?? []).map(named))
      : q
          .get('fens')!
          .split('|')
          .map((fen) => ({ fen, bands: { 1400: known[fen] ? stats(known[fen]) : null } }));
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ data }) });
  }) as unknown as typeof fetch;
}
const SOUND = {
  [at(E5)]: [['c5', 7000]] as Row[],
  [at(FULL.slice(0, 7))]: [['Nc6', 7000]] as Row[],
};

describe('branchCandidates', () => {
  it("takes the opponent's moves with a tenth of games or more, latest first", () => {
    expect(branchCandidates(LINE, bands, 'black', '1400').map((c) => [c.ply, c.san])).toEqual([
      [4, 'e5'],
      [2, 'Nf3'],
    ]);
  });

  // Cold tester, night 12: three doors in a row led back to the first line.
  it('leaves out a branch a line already practised went through', () => {
    const left = branchCandidates(LINE, bands, 'black', '1400', [[...E5, 'c5']]);
    expect(left.map((c) => c.san)).toEqual(['Nf3']);
  });
});

describe('findFinishBranch', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens the latest branch with a line that answers it', async () => {
    serve({ [E5.join(' ')]: [FULL] }, SOUND);
    expect(await findFinishBranch(ask)).toMatchObject({
      ply: 4,
      san: 'e5',
      share: 0.4,
      reply: 'c5',
      line: { moves: FULL },
    });
  });

  // Critic, night 12: "Be ready for it" opened lines whose only new move the
  // learner had just played (French: 2.Nf3 d5).
  it('skips a line with fewer than two moves the learner has not just played', async () => {
    const stale = ['e4', 'e6', 'Nf3', 'd5', 'e5', 'c5'];
    serve(
      { 'e4 e6 Nf3': [stale] },
      { [at(stale.slice(0, 3))]: [['d5', 8000]], [at(stale.slice(0, 5))]: [['c5', 8000]] }
    );
    expect(await findFinishBranch(ask)).toBeNull();
  });

  // Critic, night 12: 3...Bc5 in the Four Knights was met with 4.Bb5, 10 points
  // worse than 4.Nxe5.
  it('skips an answer that scores well below another popular one', async () => {
    serve(
      { [E5.join(' ')]: [FULL] },
      {
        ...SOUND,
        [at(E5)]: [
          ['c5', 4000, 60],
          ['Be7', 3000, 50],
        ],
      }
    );
    expect(await findFinishBranch(ask)).toBeNull();
  });

  // Critic, night 12: a London player was sent to the Colle against 2...d5.
  it("keeps the learner's own next move when it holds up against the branch", async () => {
    serve(
      { [E5.join(' ')]: [FULL] },
      {
        ...SOUND,
        [at(E5)]: [
          ['c5', 7000],
          ['Nf6', 2000],
        ],
      }
    );
    expect(await findFinishBranch(ask)).toBeNull();
  });

  it('skips an answer too few games can vouch for', async () => {
    serve({ [E5.join(' ')]: [FULL] }, {});
    expect(await findFinishBranch(ask)).toBeNull();
  });
});
