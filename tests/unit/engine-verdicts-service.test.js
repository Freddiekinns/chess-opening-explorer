const fs = require('fs');
const verdicts = require('../../packages/api/src/services/engine-verdicts-service');

const SCOTCH = 'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4';
const FIXTURE = {
  engine: 'Stockfish 16',
  depth: 16,
  positions: {
    'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': {
      best: 'Nf6',
      moves: { Nf6: 0, Nxd4: 56 },
    },
  },
};

afterEach(() => verdicts.reset(undefined));

describe('engine-verdicts-service', () => {
  beforeEach(() => verdicts.reset(FIXTURE));

  test('gives the engine, depth and each move’s loss for a position', () => {
    expect(verdicts.verdictFor(SCOTCH)).toEqual({
      engine: 'Stockfish 16',
      depth: 16,
      best: 'Nf6',
      moves: { Nf6: 0, Nxd4: 56 },
    });
  });

  test('matches on the position, whatever the move counters say', () => {
    expect(verdicts.verdictFor(SCOTCH.replace(/ 0 4$/, ' 2 6'))).not.toBeNull();
  });

  test('a position the engine did not see has no verdict, never a guess', () => {
    expect(verdicts.verdictFor('8/8/8/8/8/8/8/K6k w - - 0 1')).toBeNull();
  });

  test('a missing file means no verdicts, not a broken page', () => {
    verdicts.reset(undefined);
    const exists = jest.spyOn(fs, 'existsSync').mockReturnValue(false);
    try {
      expect(verdicts.verdictFor(SCOTCH)).toBeNull();
    } finally {
      exists.mockRestore();
    }
  });
});

describe('the committed file', () => {
  test('every move’s loss is a whole number of centipawns, never negative', () => {
    verdicts.reset(undefined);
    const positions = Object.values(verdicts.load().positions);
    expect(positions.length).toBeGreaterThan(100);
    for (const p of positions) {
      expect(typeof p.best).toBe('string');
      for (const loss of Object.values(p.moves)) {
        expect(Number.isInteger(loss) && loss >= 0).toBe(true);
      }
    }
  });
});
