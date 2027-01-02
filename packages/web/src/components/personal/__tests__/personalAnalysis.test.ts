import { describe, it, expect, vi } from 'vitest';
import {
  analyseGames,
  sortAgg,
  TREE_MAX_PLIES,
} from '../../../../../shared/src/utils/personal-analysis';
import { buildOpeningsMap } from '../../../../../shared/src/utils/pgn-utils';

// En-passant field is "-", not "e3": chess.js follows the strict FEN rule and
// only names the square when a capture is actually available, and the lookup
// normalises on the first four fields. A fixture written with "e3" silently
// matches nothing.
const openingsMap = buildOpeningsMap([
  {
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    name: "King's Pawn Game",
    eco: 'B00',
    moves: '1. e4',
    family_id: 'kings-pawn',
  },
  {
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    name: "Queen's Pawn Game",
    eco: 'D00',
    moves: '1. d4 d5',
    family_id: 'queens-pawn',
  },
]);

const game = (white: string, black: string, result: string, moves: string) =>
  `[Event "Rated blitz game"]\n[White "${white}"]\n[Black "${black}"]\n[Result "${result}"]\n\n${moves} ${result}`;

describe('analyseGames', () => {
  it('splits a run by the side the user played and tallies their result', async () => {
    const data = await analyseGames(
      [game('alice', 'bob', '1-0', '1. e4 e5'), game('bob', 'alice', '1-0', '1. e4 e5')],
      'alice',
      openingsMap
    );

    expect(data).not.toBeNull();
    expect(data!.whiteGames).toBe(1);
    expect(data!.whiteWin).toBe(1);
    expect(data!.blackGames).toBe(1);
    expect(data!.blackLoss).toBe(1);
    expect(data!.classifiedGames).toBe(2);
  });

  it('counts a game it cannot attribute to the user as unrecognised, not as a loss', async () => {
    const data = await analyseGames(
      [game('carol', 'dave', '1-0', '1. e4 e5')],
      'alice',
      openingsMap
    );

    expect(data!.unclassifiedGames).toBe(1);
    expect(data!.classifiedGames).toBe(0);
    expect(data!.whiteGames + data!.blackGames).toBe(0);
  });

  it('keeps a result the user actually got when it cannot recognise the opening', async () => {
    // 1. h4 matches nothing in the fixture map, so the game is unclassified —
    // but alice still won it, and "Your record" is hers, not ours. Tallied
    // inside the classified branch (as it was), real results vanished from the
    // record while the header went on counting the game as analysed.
    const data = await analyseGames(
      [game('alice', 'bob', '1-0', '1. h4 h5'), game('alice', 'bob', '1-0', '1. e4 e5')],
      'alice',
      openingsMap
    );

    expect(data!.totalGames).toBe(2);
    expect(data!.unclassifiedGames).toBe(1);
    // The record covers both wins...
    expect(data!.whiteWin).toBe(2);
    // ...while the opening list, and the badge that labels it, cover the one
    // opening we could name.
    expect(data!.whiteGames).toBe(1);
    expect(data!.asWhite).toHaveLength(1);
  });

  it('reports progress for every game, including the ones it cannot classify', async () => {
    const onProgress = vi.fn();
    await analyseGames(
      [game('alice', 'bob', '1-0', '1. e4 e5'), game('carol', 'dave', '0-1', '1. e4 e5')],
      'alice',
      openingsMap,
      { onProgress }
    );

    expect(onProgress).toHaveBeenCalledTimes(2);
    expect(onProgress).toHaveBeenLastCalledWith(2, 2);
  });

  it('resolves null when the caller aborts, rather than returning a partial run', async () => {
    const data = await analyseGames(
      [game('alice', 'bob', '1-0', '1. e4 e5')],
      'alice',
      openingsMap,
      {
        shouldAbort: () => true,
      }
    );

    expect(data).toBeNull();
  });

  it('returns the full opening list, untruncated, ordered by games played', async () => {
    const games = [
      ...Array.from({ length: 3 }, () => game('alice', 'bob', '1-0', '1. e4 e5')),
      game('alice', 'bob', '0-1', '1. d4 d5'),
    ];
    const data = await analyseGames(games, 'alice', openingsMap);

    expect(data!.asWhite).toHaveLength(2);
    expect(data!.asWhite[0].games).toBe(3);
    expect(data!.asWhite[0].name).toBe("King's Pawn Game");
  });
});

describe('sortAgg', () => {
  const agg = (name: string, games: number, win: number) => ({
    fen: name,
    name,
    eco: 'A00',
    moves: '',
    games,
    win,
    draw: 0,
    loss: games - win,
  });

  it('orders by win rate, not volume, when asked for the best', () => {
    expect(sortAgg([agg('a', 10, 5), agg('b', 4, 4)], 'best')[0].name).toBe('b');
  });
});

describe('position tree', () => {
  const START4 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
  const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -';
  const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -';

  const twoWhiteGames = () =>
    analyseGames(
      [game('alice', 'bob', '1-0', '1. e4 e5 2. Nf3'), game('alice', 'bob', '0-1', '1. e4 c5')],
      'alice',
      openingsMap
    );

  it('counts every game at the start position, with its results', async () => {
    const data = await twoWhiteGames();
    const start = data!.whiteTree[START4];
    expect(start.games).toBe(2);
    expect(start.win).toBe(1);
    expect(start.loss).toBe(1);
    expect(start.moves[0]).toMatchObject({ san: 'e4', from: 'e2', to: 'e4', games: 2 });
  });

  it('splits a position into the moves played from it', async () => {
    const data = await twoWhiteGames();
    const node = data!.whiteTree[AFTER_E4];
    expect(node.moves.map((m) => m.san).sort()).toEqual(['c5', 'e5']);
    expect(node.moves.every((m) => m.games === 1)).toBe(true);
  });

  it('drops a position only one game reached, but keeps the move into it', async () => {
    const data = await twoWhiteGames();
    expect(data!.whiteTree[AFTER_E4_E5]).toBeUndefined();
    const e5 = data!.whiteTree[AFTER_E4].moves.find((m) => m.san === 'e5');
    expect(e5).toMatchObject({ games: 1, next: AFTER_E4_E5 });
  });

  it('names a position that is an opening, and the move that leads to it', async () => {
    const data = await twoWhiteGames();
    expect(data!.whiteTree[AFTER_E4]).toMatchObject({
      name: "King's Pawn Game",
      eco: 'B00',
      family_id: 'kings-pawn',
    });
    expect(data!.whiteTree[START4].moves[0].name).toBe("King's Pawn Game");
    // The opening page's address is the full FEN the openings data gives.
    expect(data!.whiteTree[AFTER_E4].fen).toBe(`${AFTER_E4} 0 1`);
    expect(data!.whiteTree[START4].moves[0].fen).toBe(`${AFTER_E4} 0 1`);
  });

  it('keeps games played as Black in the Black tree only', async () => {
    const data = await analyseGames(
      [game('bob', 'alice', '1-0', '1. e4 e5'), game('bob', 'alice', '0-1', '1. e4 e5')],
      'alice',
      openingsMap
    );
    expect(data!.blackTree[START4].games).toBe(2);
    expect(data!.blackTree[START4].win).toBe(1);
    expect(data!.whiteTree[START4]).toBeUndefined();
  });

  it(`stops counting after ${TREE_MAX_PLIES} plies`, async () => {
    // A Ruy Lopez main line of 30 plies, every position different.
    const moves =
      '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O ' +
      '9. h3 Nb8 10. d4 Nbd7 11. c4 c6 12. cxb5 axb5 13. Nc3 Bb7 14. Bg5 b4 15. Nb1 h6';
    const data = await analyseGames(
      [game('alice', 'bob', '1-0', moves), game('alice', 'bob', '1-0', moves)],
      'alice',
      openingsMap
    );
    let fen = START4;
    let depth = 0;
    while (data!.whiteTree[fen]?.moves.length && depth < 100) {
      fen = data!.whiteTree[fen].moves[0].next;
      depth += 1;
    }
    expect(depth).toBe(TREE_MAX_PLIES);
  });
});
