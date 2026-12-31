const { waysOn } = require('../../packages/api/src/services/practice-ways-service');

// The moves stand in for the position they reach.
const node = (moves, name = moves, gamesPlayed = 0) => ({ fen: moves, moves, name, gamesPlayed });
const tree = (map) => ({ getChildren: (fen) => (map[fen] ? { children: map[fen] } : null) });
// Games per move, or [games, White's score].
const stats = (map) => ({
  bandsFor: (fen) => {
    if (!map[fen]) return null;
    const moves = Object.entries(map[fen]).map(([san, m]) => {
      const [games, whitePct] = Array.isArray(m) ? m : [m, 50];
      return { san, games, whitePct, drawPct: 0, blackPct: 100 - whitePct };
    });
    return { 1400: { totalGames: moves.reduce((sum, m) => sum + m.games, 0), moves } };
  },
});
const from = (map, games, line = 'e4', side = 'black') => {
  const nodes = [node(line), ...Object.values(map).flat()];
  const ecoData = Object.fromEntries(nodes.map((n) => [n.fen, n]));
  return waysOn({ tree: tree(map), stats: stats(games), ecoData }, line, side, '1400');
};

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
      { fen: 'e4 c5', name: 'Sicilian', moves: ['c5'], share: 0.55, sameOrder: true },
      {
        fen: 'e4 e5 Nf3',
        name: "King's Knight Opening",
        moves: ['e5', 'Nf3'],
        share: 0.4,
        sameOrder: true,
      },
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
      { fen: 'e4 g5', name: 'Borg', moves: ['g5'], share: null, sameOrder: true },
    ]);
    // Too few games to say what is popular.
    expect(from(map, { e4: { a6: 100 } })[0].share).toBeNull();
  });

  test("leaves out a way on that is only the opponent's move", () => {
    const ways = from(E4, { e4: { c5: 550, e5: 450 }, 'e4 e5': { Nf3: 1000 } }, 'e4', 'white');
    expect(ways.map((w) => w.moves)).toEqual([['e5', 'Nf3']]);
  });

  // Critic, 2026-12-25: 22% of the level takes the pawn in the Blackburne-Kostić,
  // and practice offered it to the learner as the way on.
  test("never offers the learner a popular move that loses, but does meet the opponent's", () => {
    const line = 'e4 e5 Nf3 Nc6 Bc4 Nd4';
    const map = {
      [line]: [node(`${line} Nxe5`, 'Trap'), node(`${line} Nxd4`, 'Good')],
      [`${line} Nxe5`]: [node(`${line} Nxe5 Qg5`, 'Punished')],
      [`${line} Nxd4`]: [node(`${line} Nxd4 exd4`, 'Recaptured')],
    };
    const games = {
      [line]: { Nxe5: [300, 23], Nxd4: [700, 55] },
      [`${line} Nxe5`]: { Qg5: 1000 },
      [`${line} Nxd4`]: { exd4: 1000 },
    };
    expect(from(map, games, line, 'white').map((w) => w.moves[0])).toEqual(['Nxd4']);
    expect(from(map, games, line, 'black').map((w) => w.moves[0])).toEqual(['Nxd4', 'Nxe5']);
  });

  // Critic, 2026-12-26: the Stafford scores well at club level and loses a pawn.
  test('never asks the learner for a move the engine puts a pawn down, however well it scores', () => {
    const line = 'e4 e5 Nf3 Nf6 Nxe5';
    const map = { [line]: [node(`${line} Nc6`, 'Stafford'), node(`${line} d6`, 'Classical')] };
    const games = { [line]: { Nc6: [600, 45], d6: [400, 50] } };
    expect(from(map, games, line, 'black').map((w) => w.name)).toEqual(['Classical']);
    // Nor by the way that shows no share, when too few games say what is popular.
    expect(from(map, {}, line, 'black').map((w) => w.name)).toEqual(['Classical']);
  });

  test('carries on past no losing move of the learner’s either', () => {
    const map = { e4: [node('e4 e5')], 'e4 e5': [node('e4 e5 Qh5')] };
    const games = { e4: { e5: 1000 }, 'e4 e5': { Qh5: [300, 30], Nf3: [700, 55] } };
    expect(from(map, games, 'e4', 'white')).toEqual([]);
  });

  // Critic, 2026-12-25: 1.d4 d5 2.Bf4 Nf6 is named only as 1.d4 Nf6 2.Bf4 d5, so
  // the London's own page ended with nowhere to go.
  test('goes on to a position named by another order of moves, and says so', () => {
    const map = { 'd4 Nf6 Bf4 d5': [node('d4 Nf6 Bf4 d5 e3', 'London')] };
    map.other = [node('d4 Nf6 Bf4 d5')];
    const games = { 'd4 d5 Bf4': { Nf6: 1000 }, 'd4 Nf6 Bf4 d5': { e3: 1000 } };
    expect(from(map, games, 'd4 d5 Bf4', 'white')).toEqual([
      { fen: 'd4 Nf6 Bf4 d5 e3', name: 'London', moves: ['Nf6', 'e3'], share: 1, sameOrder: false },
    ]);
  });

  test('leaves out a named line several moves on', () => {
    const map = { 'e4 e5': [node('e4 e5 Nf3 Nc6')] };
    expect(from(map, { 'e4 e5': { Nf3: 1000 } }, 'e4 e5')).toEqual([]);
  });

  test('an unknown position has no way on', () => {
    expect(from({}, {})).toEqual([]);
  });
});
