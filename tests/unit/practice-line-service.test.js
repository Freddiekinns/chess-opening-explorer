const { playOn } = require('../../packages/api/src/services/practice-line-service');

// A position after these moves: the last one, the side to move and the move number.
const at = (moves) => {
  const sans = moves.split(' ');
  return `${sans.at(-1)} ${sans.length % 2 ? 'b' : 'w'} - - 0 ${Math.floor(sans.length / 2) + 1}`;
};
const node = (moves, name = moves) => ({ fen: at(moves), moves, name, move: moves });
const tree = (map) => {
  const byFen = Object.fromEntries(Object.entries(map).map(([m, kids]) => [at(m), kids]));
  return { getChildren: (fen) => (byFen[fen] ? { children: byFen[fen] } : null) };
};
const stats = (map) => {
  const byFen = Object.fromEntries(Object.entries(map).map(([m, games]) => [at(m), games]));
  return {
    bandsFor: (fen) => {
      const games = byFen[fen];
      if (!games) return null;
      const moves = Object.entries(games).map(([san, n]) => ({ san, games: n }));
      return { 1400: { totalGames: moves.reduce((sum, m) => sum + m.games, 0), moves } };
    },
  };
};
const from = (map, games, moves = 'e4') => playOn(tree(map), stats(games), at(moves), '1400');

describe('practice-line-service', () => {
  const E4 = {
    e4: [node('e4 e5', 'Open Game'), node('e4 c5', 'Sicilian Defense')],
    'e4 e5': [node('e4 e5 Nf3', "King's Knight Opening")],
  };

  test("plays on with the level's most played named moves, and names where it ends", () => {
    const line = from(E4, { e4: { e5: 600, c5: 400 }, 'e4 e5': { Nf3: 1000 } });
    expect(line.moves).toEqual(['e5', 'Nf3']);
    expect(line.end).toEqual({ fen: at('e4 e5 Nf3'), name: "King's Knight Opening" });
  });

  test('one move more is no longer a line: only one side would have it to play', () => {
    expect(from(E4, { e4: { e5: 1000 } })).toBeNull();
  });

  test('the finish goes back to the last fork before one move further', () => {
    const map = { ...E4, 'e4 e5 Nf3': [node('e4 e5 Nf3 h5', 'Rare')] };
    const line = from(map, { e4: { e5: 600, c5: 400 }, 'e4 e5': { Nf3: 1000 } });
    expect(line.next).toMatchObject({ name: 'Sicilian Defense', branch: true });
  });

  test('with no fork on the way, it goes one named move further', () => {
    const map = { ...E4, 'e4 e5 Nf3': [node('e4 e5 Nf3 h5', 'Rare')] };
    const line = from(map, { e4: { e5: 1000 }, 'e4 e5': { Nf3: 1000 } });
    expect(line.next).toMatchObject({ name: 'Rare', branch: false });
  });

  test('goes by the level, not by the order of the tree', () => {
    const map = { ...E4, 'e4 c5': [node('e4 c5 Nf3', 'Open Sicilian')] };
    const line = from(map, { e4: { e5: 400, c5: 600 }, 'e4 c5': { Nf3: 1000 } });
    expect(line.moves).toEqual(['c5', 'Nf3']);
    expect(line.end.name).toBe('Open Sicilian');
  });

  test('stops where the named moves are rare, or there are too few games to say', () => {
    const map = { ...E4, 'e4 e5 Nf3': [node('e4 e5 Nf3 h5')] };
    const rare = { e4: { e5: 1000 }, 'e4 e5': { Nf3: 1000 }, 'e4 e5 Nf3': { Nc6: 900, h5: 100 } };
    expect(from(map, rare).moves).toEqual(['e5', 'Nf3']);
    expect(from(E4, { e4: { e5: 300, c5: 100 } })).toBeNull();
  });

  test('stops after six moves, and offers the next named one from there', () => {
    const sans = ['a3', 'a6', 'b3', 'b6', 'c3', 'c6', 'd3', 'd6', 'e3'];
    const map = {};
    const games = {};
    for (let i = 1; i < sans.length; i++) {
      map[sans.slice(0, i).join(' ')] = [node(sans.slice(0, i + 1).join(' '))];
      games[sans.slice(0, i).join(' ')] = { [sans[i]]: 1000 };
    }
    const line = from(map, games, 'a3');
    expect(line.moves).toEqual(['a6', 'b3', 'b6', 'c3', 'c6', 'd3']);
    expect(line.next).toMatchObject({ fen: at(sans.slice(0, 8).join(' ')), branch: false });
  });

  test('a name several moves on is not a next move, even when its last move is legal now', () => {
    const far = { e4: [node('e4 e5 Nf3 a6')] };
    expect(from(far, { e4: { e5: 800, a6: 200 } })).toBeNull();
  });

  test('an unknown position has no line', () => {
    expect(from({}, {})).toBeNull();
  });
});
