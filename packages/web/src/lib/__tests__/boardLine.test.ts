import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import {
  decodeLine,
  encodeLine,
  numbered,
  openingPath,
  replayLine,
  replyName,
  sharedHash,
  sansFromMoves,
  sideFor,
  sideIn,
} from '../boardLine';

describe('the line in the address', () => {
  it('round-trips a line with castling, a check, a mate and a promotion', () => {
    const sans = ['e4', 'O-O', 'O-O-O', 'Bb5', 'Qxf7', 'e8=Q'];
    const hash = encodeLine({
      sans: ['e4', 'O-O', 'O-O-O', 'Bb5+', 'Qxf7#', 'e8=Q+'],
      side: 'black',
    });
    expect(hash).toBe('#e4-OO-OOO-Bb5-Qxf7-e8=Q-black');
    expect(decodeLine(hash)).toEqual({ sans, side: 'black' });
  });

  it('is empty on the home page, unless the board is turned round', () => {
    expect(encodeLine({ sans: [], side: 'white' })).toBe('');
    expect(encodeLine({ sans: [], side: 'black' })).toBe('#black');
    expect(decodeLine('')).toEqual({ sans: [], side: 'white' });
    expect(decodeLine('#black')).toEqual({ sans: [], side: 'black' });
  });

  it('carries the open tab, and leaves out the one that opens anyway', () => {
    const line = { sans: ['e4', 'c5'], side: 'black' as const };
    expect(encodeLine({ ...line, tab: 'videos' })).toBe('#e4-c5-black-videos');
    expect(decodeLine('#e4-c5-black-videos')).toEqual({ ...line, tab: 'videos' });
    expect(encodeLine({ ...line, tab: 'moves' })).toBe('#e4-c5-black');
  });

  it('has no moves when the first is not one that can be', () => {
    for (const hash of ['#foo', '#_=_', '#main-content', '#e5-e4-white']) {
      expect(decodeLine(hash).sans).toEqual([]);
    }
  });

  it('survives a broken address', () => {
    expect(decodeLine('#%E0%A4%A').side).toBe('white');
    expect(replayLine(Chess, decodeLine('#e4-nonsense-e5-white').sans).sans).toEqual(['e4']);
  });
});

describe('what a shared opening adds to its address', () => {
  const own = { sans: ['e4', 'c5'], side: 'black' as const };
  it.each([
    ['nothing, as it usually is', own, ''],
    ['the tab', { ...own, tab: 'videos' as const }, '#videos'],
    ['the side', { ...own, side: 'white' as const }, '#white'],
    ['both', { ...own, side: 'white' as const, tab: 'plans' as const }, '#white-plans'],
    ['another order of moves', { ...own, sans: ['c4', 'c5', 'e4'] }, '#c4-c5-e4-black'],
  ])('is %s', (_what, shown, hash) => {
    expect(sharedHash(shown, own)).toBe(hash);
  });

  it('is read back', () => {
    expect(sideIn('#white-plans')).toBe('white');
    expect(sideIn('#plans')).toBeUndefined();
    expect(decodeLine('#white-plans')).toMatchObject({ sans: [], tab: 'plans' });
  });

  it('is an address the server reads as one FEN', () => {
    const path = openingPath('8/8/8/8/8/8/8/K1k5 w - - 0 1');
    expect(decodeURIComponent(path.split('/')[2])).toBe('8/8/8/8/8/8/8/K1k5 w - - 0 1');
  });
});

it('leaves out of a reply what its row already says', () => {
  expect(replyName('Sicilian Defense', 'Sicilian Defense: Najdorf Variation')).toBe(
    'Najdorf Variation'
  );
  expect(replyName('Elephant Gambit', 'Elephant Gambit: 3.exd5', 4, 'exd5')).toBeNull();
  expect(replyName('Sicilian Defense', 'Sicilian Defense')).toBeNull();
});

it('replays a line to its positions and squares', () => {
  const { sans, fens, squares } = replayLine(Chess, ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'O-O']);
  expect(sans[6]).toBe('O-O');
  expect(fens).toHaveLength(8);
  expect(squares[6]).toEqual({ from: 'e1', to: 'g1' });
});

it.each([
  ['1. e4 c5 2. Nf3', ['e4', 'c5', 'Nf3']],
  ['1.e4 c5 2.Nf3 ', ['e4', 'c5', 'Nf3']],
  ['e4 c5', ['e4', 'c5']],
  ['', []],
])('reads the moves of %j', (moves, sans) => {
  expect(sansFromMoves(moves)).toEqual(sans);
});

it('numbers a move for its side', () => {
  expect(numbered(0, 'e4')).toBe('1.e4');
  expect(numbered(3, 'Nc6')).toBe('2...Nc6');
});

it.each([
  ['Sicilian Defense', undefined, 'black'],
  ['Sicilian Defense: Alapin Variation', undefined, 'white'],
  ["King's Indian Attack", undefined, 'white'],
  ["King's Indian: 3.Nc3 Bg7", undefined, 'black'],
  ['Italian Game', undefined, 'white'],
  ['Najdorf', 'sicilian', 'black'],
])('shows %s from the side that plays it', (name, family, side) => {
  expect(sideFor(name, family)).toBe(side);
});

it.each([
  ['French Defense', 'French Defense: Normal Variation', 'Normal Variation'],
  ['Italian Game: Classical', 'Italian Game: Evans Gambit', 'Evans Gambit'],
  ['Italian Game: Classical', 'Italian Game: Classical, Center Holding', 'Center Holding'],
  ["King's Pawn Game", 'Sicilian Defense', 'Sicilian Defense'],
  ['Sicilian Defense', 'Sicilian Defense', null],
  [undefined, 'Sicilian Defense', 'Sicilian Defense'],
])('beside %s, calls %s %s', (parent, name, label) => {
  expect(replyName(parent, name)).toBe(label);
});
