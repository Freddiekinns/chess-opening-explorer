const { waysOn } = require('../../packages/api/src/services/practice-ways-service');

// The moves stand in for the position they reach.
const node = (moves, name = moves, gamesPlayed = 0) => ({ fen: moves, moves, name, gamesPlayed });
const tree = (map) => ({ getChildren: (fen) => (map[fen] ? { children: map[fen] } : null) });
const stats = (map) => ({
  bandsFor: (fen) => {
    if (!map[fen]) return null;
    const moves = Object.entries(map[fen]).map(([san, games]) => ({ san, games }));
    return { 1400: { totalGames: moves.reduce((sum, m) => sum + m.games, 0), moves } };
  },
});
const from = (map, games, line = 'e4') => waysOn(tree(map), stats(games), line, line, '1400');

/** A tree and stats with one named move at a time, after `line`. */
function single(line) {
  const map = {};
  const games = {};
  for (let i = 1; i < line.length; i++) {
    map[line.slice(0, i).join(' ')] = [node(line.slice(0, i + 1).join(' '))];
    games[line.slice(0, i).join(' ')] = { [line[i]]: 1000 };
  }
  return [map, games];
}
const LONG = ['a3', 'a6', 'b3', 'b6', 'c3', 'c6', 'd3', 'd6', 'e3', 'e6', 'f3', 'f6'];

describe('practice-ways-service', () => {
  const E4 = {
    e4: [node('e4 e5', 'Open Game'), node('e4 c5', 'Sicilian'), node('e4 a6', 'St George')],
    'e4 e5': [node('e4 e5 Nf3', "King's Knight Opening")],
  };

  test("offers the level's popular named moves, most played first, each carried on", () => {
    const ways = from(E4, { e4: { c5: 550, e5: 400, a6: 50 }, 'e4 e5': { Nf3: 1000 } });
    expect(ways).toEqual([
      { fen: 'e4 c5', name: 'Sicilian', moves: ['c5'], share: 0.55 },
      { fen: 'e4 e5 Nf3', name: "King's Knight Opening", moves: ['e5', 'Nf3'], share: 0.4 },
    ]);
  });

  test('offers three at most', () => {
    const sans = ['a6', 'b6', 'c6', 'd6'];
    const map = { e4: sans.map((s) => node(`e4 ${s}`)) };
    expect(from(map, { e4: Object.fromEntries(sans.map((s) => [s, 1000])) })).toHaveLength(3);
  });

  test('a short line goes on for six moves at most', () => {
    expect(from(...single(LONG), 'a3')[0].moves).toHaveLength(6);
  });

  test('stops once the whole line is long enough to practise', () => {
    expect(from(...single(LONG), LONG.slice(0, 4).join(' '))[0].moves).toHaveLength(4);
  });

  test('a long line goes on by a move each', () => {
    expect(from(...single(LONG), LONG.slice(0, 9).join(' '))[0].moves).toHaveLength(2);
  });

  test('with nothing popular, offers the most played named move and no share', () => {
    const map = { e4: [node('e4 a6', 'St George', 5), node('e4 g5', 'Borg', 9)] };
    expect(from(map, { e4: { e5: 1000, g5: 10 } })).toEqual([
      { fen: 'e4 g5', name: 'Borg', moves: ['g5'], share: null },
    ]);
    // Too few games to say what is popular.
    expect(from(map, { e4: { a6: 100 } })[0].share).toBeNull();
  });

  test('leaves out a line written in another order, or several moves on', () => {
    const map = { 'e4 e5': [node('e4 Nf3 e5'), node('e4 e5 Nf3 Nc6')] };
    expect(from(map, { 'e4 e5': { Nf3: 500, e5: 500 } }, 'e4 e5')).toEqual([]);
  });

  test('an unknown position has no way on', () => {
    expect(from({}, {})).toEqual([]);
  });
});
