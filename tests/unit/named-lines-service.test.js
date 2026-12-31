jest.mock('../../packages/api/src/services/popularity-stats-service', () => ({
  getStatsForFen: jest.fn(
    (fen) => ({ long: { games_analyzed: 50 }, liked: { games_analyzed: 900 } })[fen]
  ),
}));
const { linesFrom } = require('../../packages/api/src/services/named-lines-service');

const ECO = {
  short: { name: 'Two plies past', moves: '1. e4 e6 2. d4 d5 3. e5 c5 4. c3' },
  long: { name: 'Three plies past', moves: '1. e4  e6 2. d4 d5 3. e5 c5 4. c3 Nc6 ' },
  liked: { name: 'Five plies past', moves: '1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6' },
  far: { name: 'Seven past', moves: '1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 c4' },
  other: { name: 'Another move that starts the same', moves: '1.e4 e6 2.d4 d5 3.e5+ c5 4.c3 Nc6' },
};

describe('linesFrom', () => {
  test('named lines 3 to 6 plies past the moves, most played first', () => {
    expect(linesFrom(ECO, 'e4 e6 d4 d5 e5').map((l) => l.fen)).toEqual(['liked', 'long']);
  });

  test('gives the moves as a list, whatever their spacing in the data', () => {
    expect(linesFrom(ECO, 'e4 e6 d4 d5 e5')[1].moves).toEqual([
      'e4',
      'e6',
      'd4',
      'd5',
      'e5',
      'c5',
      'c3',
      'Nc6',
    ]);
  });

  test('no lines is an empty list', () => {
    expect(linesFrom(ECO, 'h4')).toEqual([]);
  });
});
