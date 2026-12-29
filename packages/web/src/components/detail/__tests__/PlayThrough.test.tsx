import React from 'react';
import { beforeAll, describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup, within } from '@testing-library/react';
import { Chess } from 'chess.js';
import type { BandId } from '../../../lib/lichessExplorer';
import PlayThrough from '../PlayThrough';
import { forgetTests, prefetchTest } from '../../../lib/playThroughTest';
import { BLACK_FAMILIES } from '../blackFamilies';
import { trackEvent } from '../../../lib/analytics';
import { readFileSync } from 'fs';
import { resolve } from 'path';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));

type DropHandler = (move: { sourceSquare: string; targetSquare: string | null }) => boolean;
let onPieceDrop: DropHandler | undefined;
let position: string | undefined;
type Arrow = { startSquare: string; endSquare: string; color: string };
let arrows: Arrow[] | undefined;
let squareStyles: Record<string, { background?: string }> | undefined;
const arrowSquares = () => (arrows ?? []).map((a) => a.startSquare + a.endSquare);
vi.mock('react-chessboard', () => ({
  Chessboard: ({
    options,
  }: {
    options: {
      onPieceDrop?: DropHandler;
      position?: string;
      arrows?: Arrow[];
      squareStyles?: Record<string, { background?: string }>;
    };
  }) => {
    squareStyles = options.squareStyles;
    onPieceDrop = options.onPieceDrop;
    position = options.position;
    arrows = options.arrows;
    return <div data-testid="board" />;
  },
}));

const PUZZLES: Record<
  string,
  Record<'white' | 'black', { id: string; fen: string; moves: string[]; rating: number }[]>
> = JSON.parse(
  readFileSync(
    resolve(__dirname, '../../../../../../api/data/play-through/puzzles-1400.json'),
    'utf8'
  )
);

// The Caro-Kann Advance: a Black opening, and one with puzzles in the file.
const CARO = ['e4', 'c6', 'd4', 'd5', 'e5'];
const CARO_FEN = 'rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3';

const fensOf = (moves: string[]) => {
  const g = new Chess();
  return [g.fen(), ...moves.map((m) => (g.move(m), g.fen()))];
};

const band = (moves: [string, number][]) => ({
  totalGames: 10000,
  white: 4800,
  draws: 400,
  black: 4800,
  averageRating: 1600,
  topGames: [],
  moves: moves.map(([san, games]) => ({ san, games, whitePct: 48, drawPct: 4, blackPct: 48 })),
});

// White splits before 2.d4 (index 2); every other step has a clear favourite.
function bandsFor(moves: string[]) {
  return fensOf(moves).map((fen, i) => ({
    fen,
    bands: {
      1400:
        i === 2
          ? band([
              ['d4', 4000],
              ['Nf3', 3500],
              ['Nc3', 2500],
            ])
          : band([
              [moves[i] ?? 'Bf5', 8000],
              ['a3', 2000],
            ]),
    },
  }));
}

// One opponent move off the Caro-Kann line: 2.Nf3 instead of 2.d4.
const BRANCHES = {
  [CARO_FEN]: {
    side: 'black',
    items: [
      {
        ply: 2,
        dev: 'Nf3',
        devShare: 0.35,
        reply: 'd5',
        replyShare: 0.6,
        common: [],
        top: ['d5'],
        ok: ['d5', 'g6'],
      },
    ],
  },
};

// More puzzles past the first three: the server pools the other levels' (night 1, round 2).
let extraBlack: { id: string; fen: string; moves: string[]; rating: number }[] = [];
/** Ratings to give Black's puzzles in place of the file's. */
let ratings: number[] | null = null;

// What /api/openings/play-through/:fen answers for the page in the URL.
function testFor(url: string) {
  const fen = decodeURIComponent(url.split('/play-through/')[1].split('?')[0]);
  return {
    data: {
      puzzles: PUZZLES[fen]
        ? {
            ...PUZZLES[fen],
            black: [...PUZZLES[fen].black, ...extraBlack].map((p, i) =>
              ratings ? { ...p, rating: ratings[i] } : p
            ),
          }
        : { white: [], black: [] },
      surprises: BRANCHES[fen as keyof typeof BRANCHES] ?? null,
    },
  };
}

function mockFetch(moves: string[]) {
  global.fetch = vi.fn((url: string) =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve(url.includes('line-bands') ? { data: bandsFor(moves) } : testFor(url)),
    })
  ) as unknown as typeof fetch;
}

const drop = (from: string, to: string) => {
  let ok = false;
  act(() => {
    ok = onPieceDrop!({ sourceSquare: from, targetSquare: to });
  });
  return ok;
};
// One step per act: each timer is scheduled by the effect of the render before it.
const tick = async (ms: number) => {
  for (let t = 0; t < ms; t += 300) await act(async () => void vi.advanceTimersByTime(300));
};

async function mount(
  name: string,
  fen: string,
  moves: string[],
  band: BandId | null = '1400',
  onBandChange?: (b: BandId) => void,
  extra: Partial<React.ComponentProps<typeof PlayThrough>> = {}
) {
  mockFetch(moves);
  await act(async () => {
    render(
      <PlayThrough
        name={name}
        fen={fen}
        moves={moves}
        band={band}
        onBandChange={onBandChange}
        onClose={vi.fn()}
        {...extra}
      />
    );
  });
}

async function watchToTheEnd() {
  fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
  await tick(5000);
  if (screen.queryByRole('button', { name: 'Continue' })) {
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await tick(5000);
  }
}

// Owner, #249 (2026-12-08): "The board seems to change size on scroll." dvh
// tracks a phone's collapsing address bar, so a board sized from it grows and
// shrinks as the learner scrolls (287 to 333 px at 375x667, round 2 night 1).
// svh is the small viewport, fixed while scrolling.
describe('PlayThrough board size', () => {
  const css = readFileSync(resolve(__dirname, '../PlayThrough.module.css'), 'utf8');

  // Owner, 2026-12-12, on a real phone: opening practice shrank the board. A
  // phone's visible height with the browser's bars is short (390x664), so a
  // cap of 100svh - 380px took the board from the page's 340 px to 284.
  it('fills the column below 1024 px, as the page board does', () => {
    const board = css.match(/^\.board \{[^}]*\}/m)![0];
    expect(board).not.toMatch(/vh/);
  });

  it('caps the desktop board by a viewport unit that does not change on scroll', () => {
    const desktop = css.match(/@media \(min-width: 1024px\) \{\s*\.board \{[^}]*\}/)![0];
    expect(desktop).not.toMatch(/dvh/);
    expect(desktop).toMatch(/svh/);
  });
});

describe('PlayThrough (experiment prototype)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    forgetTests();
  });

  // Code review of #263: opened with its page (the next line, a reload),
  // practice asked for the test and the page's prefetch asked again.
  it('asks once for the test when the page prefetches it after practice opens', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await act(async () => prefetchTest(CARO_FEN, '1400'));
    const calls = (global.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls.filter(([url]) => String(url).includes('/play-through/'))).toHaveLength(1);
  });

  // Owner, 2026-12-12: the board must stay where the page board was. On a phone
  // (no bar slot) the steps above it pushed it 44 px down; below it, it stays.
  // Owner, 2026-12-12, on a real phone: opening practice scrolled the title
  // away, and every scroll since read as the page jumping. Practice never
  // moves the page; the learner scrolls if they want to.
  it('never scrolls the page, whatever the step', async () => {
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect') // setup.ts stubs it here
      .mockReturnValue({ top: 300, bottom: 1200, height: 900 } as DOMRect);
    try {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
      await watchToTheEnd();
      fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
      await tick(1200);
      expect(scrollBy).not.toHaveBeenCalled();
      expect(scrollTo).not.toHaveBeenCalled();
    } finally {
      scrollBy.mockRestore();
      scrollTo.mockRestore();
      rect.mockRestore();
    }
  });

  // Owner, 2026-12-12, on a real phone: with the board at full size, about 80 px
  // is left under it (390x664). Each step's way on comes first, the detail after.
  it("puts each step's way on before its detail, so a phone sees it under the board", async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    const follows = (a: Element, b: Element) =>
      !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const play = screen.getByRole('button', { name: /Watch the line$/ });
    expect(follows(play, screen.getByRole('button', { name: /Skip to playing it/ }))).toBe(true);
    fireEvent.click(play);
    await tick(5000);
    const go = screen.getByRole('button', { name: 'Continue' });
    expect(follows(go, screen.getByText('This line carries on with 2.d4.'))).toBe(true);
    expect(follows(go, screen.getAllByText(/^\d+%$/)[0])).toBe(true);
  });

  // Review, 2026-12-13: at 375x667 the memory step's way on was cut in half and
  // a surprise's Next sat wholly below the fold, under the level and the note.
  it("puts the test's way on before the level and the note, as Watch does", async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', vi.fn());
    const follows = (a: Element, b: Element) =>
      !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    const test = screen.getByRole('button', { name: 'Test yourself →' });
    expect(follows(test, screen.getByLabelText('Your level'))).toBe(true);
    fireEvent.click(test);
    await tick(1200);
    drop('d7', 'd5');
    const next = screen.getByRole('button', { name: '3 puzzles →' });
    expect(follows(next, screen.getByText(/is the usual answer at your level/))).toBe(true);
  });

  // Owner, 2026-12-13: on a phone the Puzzles step came in late, after its own
  // request on opening. The page fetches the test as it loads; practice uses it.
  it('shows the Test step at once when the page fetched the test ahead', async () => {
    try {
      mockFetch(CARO);
      prefetchTest(CARO_FEN, '1400');
      await act(async () => {});
      const bands = bandsFor(CARO);
      global.fetch = vi.fn((url: string) =>
        url.includes('line-bands')
          ? Promise.resolve({ ok: true, json: () => Promise.resolve({ data: bands }) })
          : new Promise(() => {})
      ) as unknown as typeof fetch;
      await act(async () => {
        render(
          <PlayThrough
            name="Caro-Kann Defense: Advance Variation"
            fen={CARO_FEN}
            moves={CARO}
            band="1400"
            onClose={vi.fn()}
          />
        );
      });
      expect(screen.getByRole('button', { name: 'Test' })).toBeTruthy();
    } finally {
      forgetTests();
    }
  });

  // Owner, 2026-12-13: on desktop, a wait before Watch's button appeared. The
  // button needs nothing from the server; only the playback waits for the shares.
  it("shows Watch's button at once, and holds the playback until the shares arrive", async () => {
    global.fetch = vi.fn((url: string) =>
      url.includes('line-bands')
        ? new Promise(() => {})
        : Promise.resolve({ ok: true, json: () => Promise.resolve(testFor(url)) })
    ) as unknown as typeof fetch;
    await act(async () => {
      render(
        <PlayThrough
          name="Caro-Kann Defense: Advance Variation"
          fen={CARO_FEN}
          moves={CARO}
          band="1400"
          onClose={vi.fn()}
        />
      );
    });
    fireEvent.click(screen.getByRole('button', { name: 'Watch the line' }));
    await tick(3000);
    expect(screen.getByText('Starting…')).toBeTruthy();
  });

  // Owner, 2026-12-13: "Loading puzzles", not "the test"; and a way back to the
  // page once the line is played from memory.
  it('says puzzles are loading, and offers the way back, once the line is played', async () => {
    const bands = bandsFor(CARO);
    global.fetch = vi.fn((url: string) =>
      url.includes('line-bands')
        ? Promise.resolve({ ok: true, json: () => Promise.resolve({ data: bands }) })
        : new Promise(() => {})
    ) as unknown as typeof fetch;
    const onClose = vi.fn();
    await act(async () => {
      render(
        <PlayThrough
          name="Caro-Kann Defense: Advance Variation"
          fen={CARO_FEN}
          moves={CARO}
          band="1400"
          onClose={onClose}
        />
      );
    });
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    expect(screen.getByRole('button', { name: 'Loading puzzles…' })).toHaveProperty(
      'disabled',
      true
    );
    fireEvent.click(screen.getByRole('button', { name: 'Back to the page' }));
    expect(onClose).toHaveBeenCalled();
  });

  // Owner, 2026-12-13: "Play the line" when you only watch it, and "It stops
  // where your opponents often leave it" read as stray commentary.
  it('names the Watch button for what it does, with no aside under it', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    expect(screen.getByRole('button', { name: 'Watch the line' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Play the line/ })).toBeNull();
    expect(screen.queryByText(/often leave it/)).toBeNull();
  });

  // Owner, 2026-12-13: switching sides was only on Watch's first screen.
  it('switches sides from memory, starting the step again as the other side', async () => {
    const onSideChange = vi.fn();
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      onSideChange,
    });
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Play as White instead' }));
    await tick(600);
    expect(onSideChange).toHaveBeenCalledWith('white');
    expect(screen.getByText(/from memory/).textContent).toContain("Play White's moves");
    expect(screen.getByText(/Move 1 of/)).toBeTruthy();
  });

  // Owner, 2026-12-13: no way to change level or side once in the test, and
  // the puzzle's level went unsaid.
  it('lets the learner change level and side in the test, and rates each puzzle', async () => {
    const onBandChange = vi.fn();
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', onBandChange);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    expect(screen.getByLabelText('Your level')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play as White instead' })).toBeTruthy();
    drop('d7', 'd5');
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    await tick(300);
    const p = PUZZLES[CARO_FEN].black[0];
    expect(screen.getByText(new RegExp(`rated ${p.rating}`))).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Your level'), { target: { value: '1800' } });
    expect(onBandChange).toHaveBeenCalledWith('1800');
  });

  // Code review of #263: a puzzle won by promoting to a knight took a queen
  // as solved, then drew the knight on the board.
  it('does not take a queen for a puzzle that promotes to a knight', async () => {
    const PAGE_FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    PUZZLES[PAGE_FEN] = {
      white: [
        {
          id: 'under',
          fen: '7k/4P3/8/8/8/8/8/K7 b - - 0 50',
          moves: ['h8g7', 'e7e8n'],
          rating: 1500,
        },
      ],
      black: [],
    };
    try {
      await mount('Italian Game', PAGE_FEN, ['e4', 'e5']);
      fireEvent.click(screen.getByRole('button', { name: 'Test' }));
      await tick(1200);
      expect(drop('e7', 'e8')).toBe(false);
      expect(screen.queryByText('Solved!')).toBeNull();
      expect(screen.getByText('Not quite. Have another go.')).toBeTruthy();
      // Typed, the knight can still be played.
      const field = screen.getByLabelText('Type your move');
      fireEvent.change(field, { target: { value: 'e8=N' } });
      fireEvent.submit(field.closest('form')!);
      expect(screen.getByText('Solved!')).toBeTruthy();
    } finally {
      delete PUZZLES[PAGE_FEN];
    }
  });

  // Owner, 2026-12-13: "Black is about to go wrong" in body text, then "Your
  // move as White" bigger and bolder: one voice, one size.
  it("sets a puzzle's first two lines in the same type", async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    drop('d7', 'd5');
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    const before = screen.getByText(/about to go wrong/);
    const first = before.className;
    expect(first).toMatch(/lead/);
    // Owner, 2026-12-13: one line, then two, and the box jumped. Both prompts
    // sit in a block that keeps two lines' room, without more copy.
    expect(before.parentElement!.className).toMatch(/prompt/);
    expect(before.parentElement!.textContent).toMatch(/about to go wrong…$/);
    await tick(1200);
    const yours = screen.getByText(/^Your move as/);
    expect(yours.className).toBe(first);
    expect(yours.parentElement!.className).toBe(before.parentElement!.className);
  });

  // Owner, 2026-12-12: "Part 1 (from move 1)" was a second, muddled counter.
  it('shows no strip of parts in From memory', async () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4'];
    await mount('Italian Game: Center Attack', fensOf(moves)[10], moves);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    expect(screen.queryByLabelText('Parts')).toBeNull();
  });

  it('puts the steps under the board on a phone, so the board does not move', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    const steps = screen.getByRole('list', { name: 'Steps' });
    const board = screen.getByTestId('board');
    expect(board.compareDocumentPosition(steps) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('pauses where the opponents split, then shows what comes next at the end', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    expect(screen.getByText(/Watch the line as/).textContent).toContain('Black');
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(5000);
    expect(screen.getByText(/White's most popular moves/)).toBeTruthy();
    expect(screen.getByText('This line carries on with 2.d4.')).toBeTruthy();
    expect(screen.getByText('40%')).toBeTruthy(); // of all 10,000 games, not of the top moves
    expect(screen.getAllByText('White wins 48%')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await tick(5000);
    expect(screen.getByText(/That's the line/)).toBeTruthy();
    expect(screen.getByText('Bf5')).toBeTruthy();
    expect(position).toBe(CARO_FEN);
  });

  // Critique F1 (2026-12-12): Watch was a locked slideshow, about 12 s on a
  // 13-ply line with no way to pause or skip.
  it('skips to the next stop, then to the end, without waiting', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(100);
    fireEvent.click(screen.getByRole('button', { name: 'Skip to the next stop' }));
    await tick(100);
    expect(screen.getByText(/White's most popular moves/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await tick(100);
    fireEvent.click(screen.getByRole('button', { name: 'Skip to the end' }));
    await tick(100);
    expect(screen.getByText(/That's the line/)).toBeTruthy();
  });

  it('pauses the line, holds, and plays on', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(1000); // 1.e4 played
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText('Paused after 1.e4.')).toBeTruthy();
    await tick(5000);
    expect(screen.queryByText(/White's most popular moves/)).toBeNull();
    expect(position).not.toBe(CARO_FEN);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    await tick(5000);
    expect(screen.getByText(/White's most popular moves/)).toBeTruthy();
  });

  it('plays the line from memory, naming the move after a second miss', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600); // White's 1.e4 plays itself
    expect(drop('e7', 'e5')).toBe(false);
    expect(screen.getByText("e5 isn't this line. Try again.")).toBeTruthy();
    expect(drop('e7', 'e6')).toBe(false);
    expect(screen.getByText("It's 1...c6. Play it to continue.")).toBeTruthy();
    expect(drop('c7', 'c6')).toBe(true);
    await tick(600);
    expect(drop('d7', 'd5')).toBe(true);
    // A miss means the part again, from the start, until it is clean. The
    // right move is acknowledged first, and stays green until the rewind
    // (critique F2, 2026-12-12).
    expect(screen.getByText("Right. Once more from the start, until it's clean.")).toBeTruthy();
    await tick(600);
    expect(squareStyles?.d5?.background).toContain('--color-annotation');
    expect(squareStyles?.d7?.background).toContain('--color-annotation');
    await tick(1800);
    expect(drop('c7', 'c6')).toBe(true);
    await tick(600);
    expect(drop('d7', 'd5')).toBe(true);
    await tick(600);
    expect(screen.getByText('Done: the whole line from memory.')).toBeTruthy();
    // A one-part line never showed parts, so the count is in goes (critique F12).
    expect(screen.getByText(/It took 1 more go\./)).toBeTruthy();
  });

  it('repeats only the part with a miss, then plays the whole line once through', async () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4'];
    const white = [
      ['e2', 'e4'],
      ['g1', 'f3'],
      ['f1', 'c4'],
      ['c2', 'c3'],
      ['d2', 'd4'],
    ];
    await mount('Italian Game: Center Attack', fensOf(moves)[10], moves);
    await watchToTheEnd();
    await tick(6000); // ten plies take longer than the Caro's five
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    expect(screen.getByText(/Part 1 of 2 · Move 1 of 5/)).toBeTruthy();
    for (const [f, t] of white.slice(0, 3)) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText(/Part 2 of 2 · Move 4 of 5/)).toBeTruthy();
    expect(drop('d2', 'd3')).toBe(false); // the miss
    expect(drop('c2', 'c3')).toBe(true);
    await tick(600);
    expect(drop('d2', 'd4')).toBe(true);
    expect(screen.getByText("Right. Once more from move 3, until it's clean.")).toBeTruthy();
    await tick(1800); // back to the position before 2...Nc6, which replays
    expect(position).toBe(fensOf(moves)[4]);
    for (const [f, t] of white.slice(2)) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText('Every part is clean. Now the whole line in one go.')).toBeTruthy();
    await tick(1800);
    expect(position).toBe(fensOf(moves)[0]);
    for (const [f, t] of white) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText('Done: the whole line from memory, in one go.')).toBeTruthy();
  });

  it('sends a slip in the once-through back to its part, then once through again', async () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4'];
    const white = [
      ['e2', 'e4'],
      ['g1', 'f3'],
      ['f1', 'c4'],
      ['c2', 'c3'],
      ['d2', 'd4'],
    ];
    await mount('Italian Game: Center Attack', fensOf(moves)[10], moves);
    await watchToTheEnd();
    await tick(6000);
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    // A miss in part 1 makes the parts pass end in a once-through.
    expect(drop('d2', 'd3')).toBe(false);
    for (const [f, t] of white.slice(0, 2)) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    await tick(1800); // part 1 again
    for (const [f, t] of white) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText('Every part is clean. Now the whole line in one go.')).toBeTruthy();
    await tick(1800);
    // The once-through: a slip on 4.c3 sends you back to part 2.
    for (const [f, t] of white.slice(0, 3)) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(drop('d2', 'd3')).toBe(false);
    expect(drop('c2', 'c3')).toBe(true);
    await tick(600);
    expect(drop('d2', 'd4')).toBe(true);
    expect(screen.getByText("Right. Once more from move 3, until it's clean.")).toBeTruthy();
    await tick(1800);
    expect(position).toBe(fensOf(moves)[4]);
    for (const [f, t] of white.slice(2)) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText('Got it. Now the whole line again, from the top.')).toBeTruthy();
    await tick(1800);
    expect(position).toBe(fensOf(moves)[0]);
    for (const [f, t] of white) {
      expect(drop(f, t)).toBe(true);
      await tick(600);
    }
    expect(screen.getByText('Done: the whole line clean, after fixing 1 mistake.')).toBeTruthy();
  });

  it('says when a miss is a move many players at this level play', async () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'];
    await mount('Italian Game', fensOf(moves)[6], moves);
    await watchToTheEnd();
    await tick(3000);
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    expect(drop('a2', 'a3')).toBe(false); // 2,000 of 10,000 games in the mock
    expect(
      screen.getByText(
        "a3 is played in 20% of games at your level, but it's another line. Try again."
      )
    ).toBeTruthy();
    expect(drop('h2', 'h3')).toBe(false);
    expect(screen.getByText("It's 1.e4. Play it to continue.")).toBeTruthy();
  });

  // Owner, 2026-12-12: not asked up front, but changeable where the shares show.
  it("fetches the learner's level's test, and offers the level where the moves are shown", async () => {
    const onBandChange = vi.fn();
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', onBandChange);
    expect(screen.queryByLabelText('Your level')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(5000);
    expect(screen.getByText(/White's most popular moves/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Your level'), { target: { value: 'u1400' } });
    expect(onBandChange).toHaveBeenCalledWith('u1400');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await tick(5000);
    expect(screen.getByLabelText('Your level')).toBeTruthy(); // and at the line's end
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    const urls = (global.fetch as unknown as { mock: { calls: string[][] } }).mock.calls.map(
      (c) => c[0]
    );
    expect(urls).toContain(`/api/openings/play-through/${encodeURIComponent(CARO_FEN)}?level=1400`);
  });

  it('uses Intermediate puzzles and no surprises for All levels', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, 'all');
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    expect(screen.getByRole('button', { name: 'Test yourself →' })).toBeTruthy();
  });

  it('ends at once through when the first pass is clean', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    expect(screen.getByText('Spot on: the whole line from memory, first go.')).toBeTruthy();
  });

  it('runs the variation puzzles after memory and counts the solved ones', async () => {
    const puzzles = PUZZLES[CARO_FEN].black; // the Caro-Kann learner is Black
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Test yourself →' }));
    await tick(1200);
    expect(screen.getByText(/What if White plays 2.Nf3 instead of 2.d4\?/)).toBeTruthy();
    // Review, 2026-12-13: "Sideline" for 3.e5 in 44% of games, more than the line's own move.
    expect(screen.getByText('Surprise 1 of 1')).toBeTruthy();
    expect(position).toBe(fensOf(['e4', 'c6', 'Nf3'])[3]);
    expect(drop('g7', 'g6')).toBe(false);
    expect(
      screen.getByText(
        'g6 is fine by the engine, but rare at your level. Look for the usual answer.'
      )
    ).toBeTruthy();
    expect(drop('d7', 'd5')).toBe(true);
    expect(
      screen.getByText(
        'Yes! 2...d5 is the usual answer at your level (60% of games), and the engine likes it too.'
      )
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    for (const p of puzzles) {
      await tick(900);
      expect(screen.getByText(/That was a mistake/)).toBeTruthy();
      expect(screen.getByText(/Lichess game in the Advance Variation/)).toBeTruthy();
      for (let j = 1; j < p.moves.length; j += 2) {
        expect(drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4))).toBe(true);
        await tick(600);
      }
      expect(screen.getByText('Solved!')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
    }
    expect(screen.getByText(/answered 1 of 1 surprise, solved 3 of 3 puzzles/)).toBeTruthy();
  });

  // Owner, #249 (2026-12-08): "where we correct the player and say move is x we
  // should draw the lines on the board."
  it('draws the named move as an arrow when it gives the answer away', async () => {
    const p = PUZZLES[CARO_FEN].black[0];
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('e7', 'e5');
    expect(arrowSquares()).toEqual([]); // a first miss is only a nudge
    drop('e7', 'e6');
    expect(arrowSquares()).toEqual(['c7c6']);
    drop('c7', 'c6');
    expect(arrowSquares()).toEqual([]);
    await tick(600);
    drop('d7', 'd5');
    await tick(1800);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Test yourself →' }));
    await tick(1200);
    drop('a7', 'a6');
    drop('a7', 'a5');
    expect(screen.getByText(/The usual answer here is 2...d5/)).toBeTruthy();
    expect(arrowSquares()).toEqual(['d7d5']);
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    expect(arrowSquares()).toEqual([]);
    await tick(900);
    const want = p.moves[1];
    const wrong = new Chess(position!)
      .moves({ verbose: true })
      .filter((m) => m.from + m.to !== want.slice(0, 4))
      .slice(0, 2);
    drop(wrong[0].from, wrong[0].to);
    drop(wrong[1].from, wrong[1].to);
    expect(screen.getByText(/The best move is/)).toBeTruthy();
    expect(arrowSquares()).toEqual([want.slice(0, 4)]);
  });

  // Owner, #249 (2026-12-08): "should we stop at three or allow someone to keep
  // drilling on puzzles", and "can someone change the puzzle level".
  it('tests on three puzzles, then offers the rest to keep drilling', async () => {
    const more = JSON.parse(
      readFileSync(
        resolve(__dirname, '../../../../../../api/data/play-through/puzzles-1800.json'),
        'utf8'
      )
    )[CARO_FEN].black.slice(0, 2);
    extraBlack = more;
    try {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
      fireEvent.click(screen.getByRole('button', { name: 'Test' }));
      await tick(1200);
      drop('d7', 'd5'); // the surprise first
      fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
      for (let k = 0; k < 3; k++) {
        await tick(900);
        expect(screen.getByText(new RegExp(`Puzzle ${k + 1} of 3`))).toBeTruthy();
        const p = PUZZLES[CARO_FEN].black[k];
        for (let j = 1; j < p.moves.length; j += 2) {
          drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
          await tick(600);
        }
        fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
      }
      expect(screen.getByText(/solved 3 of 3 puzzles/)).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: '2 more puzzles →' }));
      await tick(900);
      expect(screen.getByText(/Puzzle 4 of 5/)).toBeTruthy();
      for (let j = 1; j < more[0].moves.length; j += 2) {
        drop(more[0].moves[j].slice(0, 2), more[0].moves[j].slice(2, 4));
        await tick(600);
      }
      fireEvent.click(screen.getByRole('button', { name: 'Next puzzle →' }));
      await tick(900);
      expect(screen.getByText(/Puzzle 5 of 5/)).toBeTruthy();
    } finally {
      extraBlack = [];
    }
  });

  it('lets the learner change level just before the test', async () => {
    const onBandChange = vi.fn();
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', onBandChange);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.change(screen.getByLabelText('Your level'), { target: { value: '1800' } });
    expect(onBandChange).toHaveBeenCalledWith('1800');
  });

  // Found by the learner walk (round 2, night 1): misses added up across a
  // puzzle's moves, so one miss on its second move gave the answer away.
  it("names a puzzle's move only after two misses on that move", async () => {
    const p = PUZZLES[CARO_FEN].black[0]; // two moves for the learner
    expect(p.moves.length).toBe(4);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    drop('d7', 'd5');
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    await tick(900);
    const miss = () => {
      const w = new Chess(position!)
        .moves({ verbose: true })
        .find((m) => !p.moves.some((u) => u.startsWith(m.from + m.to)))!;
      drop(w.from, w.to);
    };
    miss();
    expect(screen.getByText('Not quite. Have another go.')).toBeTruthy();
    drop(p.moves[1].slice(0, 2), p.moves[1].slice(2, 4));
    await tick(600);
    miss();
    expect(screen.getByText('Not quite. Have another go.')).toBeTruthy();
    expect(screen.queryByText(/The best move is/)).toBeNull();
  });

  // research/06: practice_abandon misses most exits (a closed tab sends
  // nothing), so each step reached is its own event; the last one a learner
  // sends is where they stopped.
  it('records each step a learner reaches, and drilling on', async () => {
    const steps = () =>
      vi
        .mocked(trackEvent)
        .mock.calls.filter(([e]) => e === 'playthrough_step' || e === 'playthrough_more')
        .map(
          ([e, p]) =>
            `${e}:${(p as { stage?: string; n?: number }).stage ?? (p as { n: number }).n}`
        );
    vi.mocked(trackEvent).mockClear();
    extraBlack = PUZZLES[CARO_FEN].black.slice(0, 1).map((p) => ({ ...p, id: 'extra' }));
    try {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
      await watchToTheEnd();
      fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
      await tick(600);
      drop('c7', 'c6');
      await tick(600);
      drop('d7', 'd5');
      await tick(600);
      fireEvent.click(screen.getByRole('button', { name: 'Test yourself →' }));
      await tick(1200);
      drop('d7', 'd5');
      fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
      for (const p of PUZZLES[CARO_FEN].black) {
        await tick(900);
        for (let j = 1; j < p.moves.length; j += 2) {
          drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
          await tick(600);
        }
        fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
      }
      fireEvent.click(screen.getByRole('button', { name: '1 more puzzle →' }));
      expect(steps()).toEqual([
        'playthrough_step:memory',
        'playthrough_step:branches',
        'playthrough_step:puzzles',
        'playthrough_step:done',
        'playthrough_more:1',
      ]);
    } finally {
      extraBlack = [];
    }
  });

  // Design pass (round 2, night 1): a right move got no acknowledgement and a
  // wrong one snapped back silently. Each now tints its square for a moment.
  it("marks the last move in the page board's green, not orange", async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(1200);
    const marked = Object.values(squareStyles ?? {});
    expect(marked).toHaveLength(2);
    marked.forEach(({ background }) => expect(background).toMatch(/^rgba\(155, 178, 40/));
  });

  it('tints the square a move lands on: green when right, red when wrong', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    drop('e7', 'e5');
    expect(squareStyles?.e5?.background).toContain('--color-perf-loss');
    await tick(600);
    expect(squareStyles?.e5).toBeUndefined();
    drop('c7', 'c6');
    expect(squareStyles?.c6?.background).toContain('--color-annotation');
  });

  // Cold tester (round 2, night 1): each step's button goes away when pressed,
  // and keyboard focus fell to the body every time.
  it('keeps keyboard focus in the steps when the button pressed goes away', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    const play = screen.getByRole('button', { name: /Watch the line$/ });
    play.focus();
    fireEvent.click(play);
    await tick(300);
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole('region').contains(document.activeElement)).toBe(true);
  });

  // Both cold testers (round 2, night 1): after a right move in a longer puzzle
  // the opponent replied and the text still said "That was a mistake".
  it('says a puzzle move was right before asking for the next one', async () => {
    const p = PUZZLES[CARO_FEN].black[0]; // two moves for the learner
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    drop('d7', 'd5');
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    await tick(900);
    expect(screen.getByText(/That was a mistake/)).toBeTruthy();
    drop(p.moves[1].slice(0, 2), p.moves[1].slice(2, 4));
    await tick(600);
    expect(screen.queryByText(/That was a mistake/)).toBeNull();
    expect(screen.getByText(/Right\. .* replied/)).toBeTruthy();
  });

  // Cold tester (round 2, night 1): a keyboard user could not make a move at
  // all. A move can be typed instead, in the notation the panel uses.
  it('takes a typed move from the keyboard', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    const box = screen.getByLabelText('Type your move');
    fireEvent.change(box, { target: { value: 'e5' } });
    fireEvent.submit(box);
    expect(screen.getByText("e5 isn't this line. Try again.")).toBeTruthy();
    fireEvent.change(box, { target: { value: 'Ke2' } });
    fireEvent.submit(box);
    // The example is a move Black can play here, not White's Nf3 (critique F17).
    expect(
      screen.getByText(/Ke2 isn't a legal move here\. Try again, for example N[acfh]6\./)
    ).toBeTruthy();
    // Cleared, so the next move typed doesn't join the rejected one (cold tester, night 13).
    expect((box as HTMLInputElement).value).toBe('');
    fireEvent.change(box, { target: { value: 'c6' } });
    fireEvent.submit(box);
    await tick(600);
    expect(screen.getByText(/Move 2 of 2/)).toBeTruthy();
    expect((screen.getByLabelText('Type your move') as HTMLInputElement).value).toBe('');
  });

  // Code review (round 2, night 1): the focus fix-up ran on every render, so a
  // learner who had clicked away (focus on the body) was pulled back each tick.
  it('leaves focus alone when the learner has moved it off the practice', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);
    await tick(1800);
    expect(document.activeElement).toBe(document.body);
  });

  it('counts a completion once, however many puzzles are drilled after', async () => {
    vi.mocked(trackEvent).mockClear();
    extraBlack = PUZZLES[CARO_FEN].black.slice(0, 1).map((p) => ({ ...p, id: 'extra' }));
    try {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
      fireEvent.click(screen.getByRole('button', { name: 'Test' }));
      await tick(1200);
      drop('d7', 'd5');
      fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
      const solve = async (p: { moves: string[] }) => {
        await tick(900);
        for (let j = 1; j < p.moves.length; j += 2) {
          drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
          await tick(600);
        }
        fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
      };
      for (const p of PUZZLES[CARO_FEN].black) await solve(p);
      fireEvent.click(screen.getByRole('button', { name: '1 more puzzle →' }));
      await solve(extraBlack[0]);
      cleanup();
      const names = vi.mocked(trackEvent).mock.calls.map(([e]) => e);
      expect(names.filter((e) => e === 'playthrough_complete')).toHaveLength(1);
      expect(names).not.toContain('playthrough_abandon');
    } finally {
      extraBlack = [];
    }
  });

  it('reads a typed move with a lowercase piece letter', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    const box = screen.getByLabelText('Type your move');
    fireEvent.change(box, { target: { value: 'nf6' } });
    fireEvent.submit(box);
    expect(screen.getByText("Nf6 isn't this line. Try again.")).toBeTruthy();
  });

  it('ends at memory when no puzzles fit the line', async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    const onClose = vi.fn();
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, { onClose });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    // Owner, 2026-12-13: a way back to the page once the line is played.
    fireEvent.click(screen.getByRole('button', { name: 'Back to the page' }));
    expect(onClose).toHaveBeenCalled();
  });

  // Cold tester, round 2 night 1: the memory step never said how to move.
  it('tells the learner how to move at the start of the memory step', async () => {
    const moves = ['e4', 'e5', 'Nf3'];
    await mount("King's Knight Opening", fensOf(moves)[3], moves);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    expect(screen.getByText(/Tap or drag a piece, or press Tab to type the move\./)).toBeTruthy();
    drop('e2', 'e4');
    await tick(600);
    expect(screen.queryByText(/Tap or drag a piece/)).toBeNull();
  });

  // Review, 2026-12-13: a phone has no Tab key to press.
  it('leaves the Tab key out of how to move on a touch screen', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(pointer: coarse)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    try {
      const moves = ['e4', 'e5', 'Nf3'];
      await mount("King's Knight Opening", fensOf(moves)[3], moves);
      await watchToTheEnd();
      fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
      expect(screen.getByText(/Tap or drag a piece\./)).toBeTruthy();
      expect(screen.queryByText(/press Tab/)).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Cold tester, round 2 night 1: "You learned the line" is a big claim after
  // three moves; what the learner did was play it from memory.
  it('says what the learner did rather than that the line is learned', async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.queryByText(/learned the line/)).toBeNull();
  });

  // Cold tester, round 2 night 1: beside Finish, with no test to change, the
  // level picker has nothing to act on.
  it('shows no level picker beside the way back when the line has no puzzles', async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', vi.fn());
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    expect(screen.getByRole('button', { name: 'Back to the page' })).toBeTruthy();
    expect(screen.queryByLabelText('Your level')).toBeNull();
  });

  it.each([
    ['Italian Game: Classical Variation, Center Attack', 'White'],
    ['Italian Game: Two Knights Defense, Traxler Counterattack', 'Black'],
    ["Queen's Gambit Declined: Modern Variation", 'Black'],
    ['Sicilian Defense: Smith-Morra Gambit', 'White'],
  ])('picks the side from the name: %s → %s', async (name, side) => {
    const moves = ['e4', 'e5', 'Nf3'];
    await mount(name, fensOf(moves)[3], moves);
    expect(screen.getByText(/Watch the line as/).textContent).toContain(side);
  });

  it('shows the line move at a pause even when it is not in the top three', async () => {
    const moves = ['e4', 'c6', 'h4'];
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: fensOf(moves).map((fen, i) => ({
              fen,
              bands: {
                1400:
                  i === 2
                    ? band([
                        ['d4', 4000],
                        ['Nf3', 3000],
                        ['Nc3', 2000],
                        ['h4', 300],
                      ])
                    : band([[moves[i] ?? 'd5', 9000]]),
              },
            })),
          }),
      })
    ) as unknown as typeof fetch;
    await act(async () => {
      render(
        <PlayThrough
          name="Caro-Kann Defense"
          fen={fensOf(moves)[3]}
          moves={moves}
          band="1400"
          onClose={vi.fn()}
        />
      );
    });
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(3000);
    expect(screen.getByText('This line carries on with 2.h4.')).toBeTruthy();
    expect(screen.getByText('h4')).toBeTruthy();
    expect(screen.getByText('3%')).toBeTruthy();
  });

  it('plays White by default for a White opening, and can switch sides', async () => {
    const moves = ['e4', 'e5', 'Nf3'];
    await mount("King's Knight Opening", fensOf(moves)[3], moves);
    expect(screen.getByText(/Watch the line as/).textContent).toContain('White');
    fireEvent.click(screen.getByRole('button', { name: /Play as Black instead/ }));
    expect(screen.getByText(/Watch the line as/).textContent).toContain('Black');
  });

  // Owner, #249 (12-09): a rough rubric for the obvious ones. A name with no
  // telling word takes its family's side, so the Sicilian opens as Black.
  it("plays Black when the name has no telling word but the family is Black's", async () => {
    const moves = ['e4', 'c5', 'Nf3'];
    await mount('Sicilian: Sozin-Najdorf', fensOf(moves)[3], moves, '1400', undefined, {
      family: 'sicilian',
    });
    expect(screen.getByText(/Watch the line as/).textContent).toContain('Black');
  });

  it("keeps the name's own word over the family's side", async () => {
    const moves = ['e4', 'c5', 'd4'];
    await mount(
      'Sicilian Defense: Smith-Morra Gambit',
      fensOf(moves)[3],
      moves,
      '1400',
      undefined,
      {
        family: 'sicilian',
      }
    );
    expect(screen.getByText(/Watch the line as/).textContent).toContain('White');
  });

  // Owner, #249 (12-09 23:06): "Alapin is clearly an opening for white." White's
  // own systems against a Black defence are White's, sublines and all.
  it.each([
    ['Sicilian: Alapin, 2...d5', 'White'],
    ['Sicilian Defense: Alapin Variation, Barmen Defense', 'White'],
    ['Sicilian Defense: Delayed Alapin Variation', 'White'],
    ['Sicilian: Closed', 'White'],
    ['Sicilian: Grand Prix, Tal Defence', 'White'],
    ['Sicilian: Rossolimo', 'White'],
    ['Sicilian Defense: Moscow Variation', 'White'],
    ['Sicilian: 3.Bb5+', 'White'],
    // Critic, night 3: sublines named with moves, the Smith-Morra, and names with no colon.
    ['Sicilian: Moscow 3...Nc6 4.O-O', 'White'],
    ['Sicilian: 3.Bb5+ Bd7 4.Bxd7+ Qxd7 5.O-O', 'White'],
    ['Sicilian Defense: Smith-Morra Gambit Accepted', 'White'],
    ['Sicilian: Smith-Morra, 3...dxc3', 'White'],
    ['Sicilian Defense, Alapin Variation', 'White'],
    ['Sicilian: Najdorf', 'Black'],
    ['Sicilian: Open', 'Black'],
  ])("plays White's systems against a Black family as White: %s → %s", async (name, side) => {
    const moves = ['e4', 'c5', 'c3'];
    await mount(name, fensOf(moves)[3], moves, '1400', undefined, { family: 'sicilian' });
    expect(screen.getByText(/Watch the line as/).textContent).toContain(side);
  });

  it("lists exactly the families that families.json marks as Black's", () => {
    const families = JSON.parse(
      readFileSync(resolve(__dirname, '../../../../../../api/data/families.json'), 'utf8')
    ) as Record<string, { colour_for: string }>;
    const black = Object.keys(families).filter((id) => families[id].colour_for === 'black');
    expect([...BLACK_FAMILIES].sort()).toEqual(black.sort());
  });

  // Cold tester, round 2 night 1: reopening after Back forgot "Play as Black",
  // so the page keeps the side the learner picked.
  it('tells the page when the learner switches sides', async () => {
    const moves = ['e4', 'e5', 'Nf3'];
    const onSideChange = vi.fn();
    await mount("King's Knight Opening", fensOf(moves)[3], moves, '1400', undefined, {
      onSideChange,
    });
    fireEvent.click(screen.getByRole('button', { name: /Play as Black instead/ }));
    expect(onSideChange).toHaveBeenLastCalledWith('black');
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      onClose,
    });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves Escape alone while the learner types in a field elsewhere on the page', async () => {
    const onClose = vi.fn();
    const search = document.body.appendChild(document.createElement('input'));
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      onClose,
    });
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    search.remove();
  });

  it('closes once from Back to the page, however fast it is tapped', async () => {
    const onClose = vi.fn();
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, { onClose });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    const back = screen.getByRole('button', { name: 'Back to the page' });
    fireEvent.click(back);
    fireEvent.click(back);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('jumps straight to the test from the step list', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    expect(screen.getByText(/What if White plays 2.Nf3 instead of 2.d4\?/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Test' }).getAttribute('aria-current')).toBe('step');
  });

  it('does not say the line was learned after a jump straight to the test', async () => {
    const puzzles = PUZZLES[CARO_FEN].black;
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: 'Test' }));
    await tick(1200);
    expect(drop('d7', 'd5')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    for (const p of puzzles) {
      await tick(900);
      for (let j = 1; j < p.moves.length; j += 2) {
        drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
        await tick(600);
      }
      fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
    }
    expect(screen.getByText(/Answered 1 of 1 surprise, solved 3 of 3 puzzles/)).toBeTruthy();
    expect(screen.getByText('Test done.')).toBeTruthy();
    expect(screen.queryByText(/played it from memory/)).toBeNull();
  });

  // Cold tester, 2026-12-23: Black played from memory, then a switch to White in
  // the test, and the finish said White's moves were played from memory too.
  it('does not say the new side was played from memory after a switch in the test', async () => {
    // The three in the file, easiest first, as the test sets them.
    const puzzles = PUZZLES[CARO_FEN].white.slice(0, 3).sort((a, b) => a.rating - b.rating);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(1200);
    fireEvent.click(screen.getByRole('button', { name: 'Test yourself →' }));
    await tick(1200);
    fireEvent.click(screen.getByRole('button', { name: 'Play as White instead' }));
    for (const p of puzzles) {
      await tick(900);
      for (let j = 1; j < p.moves.length; j += 2) {
        drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
        await tick(600);
      }
      fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
    }
    expect(screen.getByText('Test done.')).toBeTruthy();
    expect(screen.queryByText(/played it from memory/)).toBeNull();
  });

  // Pre-launch review, 2026-12-29: a Beginner's first puzzle was rated 1885.
  describe('the ratings of the test', () => {
    const toPuzzles = async (band: BandId) => {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, band);
      fireEvent.click(screen.getByRole('button', { name: 'Test' }));
      await tick(1200);
      drop('d7', 'd5'); // the surprise first
    };
    afterEach(() => void (ratings = null));

    it('starts with the easiest', async () => {
      ratings = [1750, 1500, 1600];
      await toPuzzles('1400');
      fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
      expect(screen.getByText(/Puzzle 1 of 3 · rated 1500/)).toBeTruthy();
    });

    it('leaves out one far above the level', async () => {
      ratings = [2148, 1184, 1019];
      await toPuzzles('u1400');
      fireEvent.click(screen.getByRole('button', { name: '2 puzzles →' }));
      expect(screen.getByText(/Puzzle 1 of 2 · rated 1019/)).toBeTruthy();
    });

    it('keeps the hard ones for whoever wants more', async () => {
      ratings = [1019, 2148, 2652];
      await toPuzzles('u1400');
      fireEvent.click(screen.getByRole('button', { name: '1 puzzle →' }));
      await tick(900);
      const p = PUZZLES[CARO_FEN].black[0];
      for (let j = 1; j < p.moves.length; j += 2) {
        drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
        await tick(600);
      }
      fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
      fireEvent.click(screen.getByRole('button', { name: '2 more puzzles →' }));
      expect(screen.getByText(/Puzzle 2 of 3 · rated 2148/)).toBeTruthy();
    });

    it('has none when every one is far above the level', async () => {
      ratings = [1885, 2000, 2100];
      await toPuzzles('u1400');
      expect(screen.queryByRole('button', { name: /puzzles? →/ })).toBeNull();
    });
  });

  // Owner, 2026-12-13: a greyed-out step for a line with no puzzles read as odd.
  it('leaves the Test step out for a line without puzzles', async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves);
    expect(screen.queryByRole('button', { name: 'Test' })).toBeNull();
    expect(screen.getByRole('list', { name: 'Steps' }).querySelectorAll('button')).toHaveLength(2);
  });

  it('puts the steps in the slot it is given, and hides the tab bar while open', async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    expect(slot.textContent).toContain('Watch the line');
    expect(document.body.hasAttribute('data-practising')).toBe(true);
    cleanup();
    expect(document.body.hasAttribute('data-practising')).toBe(false);
    slot.remove();
  });

  // Owner feedback (#249, 2026-12-11): practice is a mode with edges. One bar
  // names it, the side and the steps, with a single way out.
  // Owner, 2026-12-12: the bar over the style tags, with the × in its corner,
  // read as odd beside a second box. One card heads itself instead.
  it('heads its card with the mode, the side, the steps and one way out', async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    expect(slot.textContent).toContain('Practising as Black');
    expect(within(slot).getByRole('button', { name: 'From memory' })).toBeTruthy();
    expect(within(slot).getByRole('button', { name: 'Close practice' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Play as White instead/ }));
    expect(slot.textContent).toContain('Practising as White');
    cleanup();
    slot.remove();
  });

  // Owner, 2026-12-12: the box beside the board stood mostly blank while the
  // line played. The line fills it, and a stop opens under its move, as a
  // note does in a book.
  it('opens a stop under its move in the line', async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    fireEvent.click(screen.getByRole('button', { name: /Watch the line$/ }));
    await tick(5000);
    const stop = within(slot).getByText(/White's most popular moves/);
    const line = within(slot).getByRole('list', { name: 'The line' });
    expect(
      within(line)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(['1.e4', 'c6']);
    expect(line.compareDocumentPosition(stop) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(slot.textContent).toContain('2.d4');
    cleanup();
    slot.remove();
  });

  // Cold tester, 2026-12-29: beside the board the steps' panel is empty and hidden
  // at a stop, so keyboard focus fell to the page, and Tab went to the footer.
  it('keeps keyboard focus in the card through a stop', async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    const press = (name: RegExp) => {
      const button = within(slot).getByRole('button', { name });
      button.focus();
      fireEvent.click(button);
    };
    press(/Watch the line$/);
    await tick(5000);
    expect(document.activeElement?.textContent).toMatch(/White's most popular moves/);
    press(/^Continue/);
    expect(document.activeElement?.tagName).toBe('SECTION');
    expect(slot.contains(document.activeElement)).toBe(true);
    cleanup();
    slot.remove();
  });

  it("lists the line's moves beside the steps, marking how far the learner is", async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    const line = within(slot).getByRole('list', { name: 'The line' });
    const items = within(line).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual(['1.e4', 'c6', '2.d4', 'd5', '3.e5']);
    expect(items[0].getAttribute('aria-current')).toBe('true');
    await watchToTheEnd();
    const after = within(within(slot).getByRole('list', { name: 'The line' })).getAllByRole(
      'listitem'
    );
    expect(after.every((li) => li.hasAttribute('data-done'))).toBe(true);
    expect(after.some((li) => li.hasAttribute('aria-current'))).toBe(false);
    cleanup();
    slot.remove();
  });

  it("doesn't give From memory's answers away in the line's moves", async () => {
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, '1400', undefined, {
      panelSlot: slot,
    });
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    const items = within(within(slot).getByRole('list', { name: 'The line' })).getAllByRole(
      'listitem'
    );
    // A scoresheet with blank slots: "2.…" would read as Black's second move.
    expect(items.map((li) => li.textContent)).toEqual(['1.e4', '', '2.', '', '3.']);
    cleanup();
    slot.remove();
  });

  it('links back to the plans at the finish', async () => {
    const onPlans = vi.fn();
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, { onPlans });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    fireEvent.click(screen.getByRole('button', { name: 'Read the plans for this line' }));
    expect(onPlans).toHaveBeenCalled();
  });

  it('lets a learner who knows the line skip Watch', async () => {
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
    await tick(600);
    expect(screen.getByText(/from memory/).textContent).toContain("Play Black's moves");
  });

  it('offers the next line at the end, keeping the side the learner played', async () => {
    const onGo = vi.fn();
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, {
      next: { name: 'Caro-Kann Defense: Main Line, 3...dxe4', move: '3...dxe4', onGo },
    });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    fireEvent.click(screen.getByRole('button', { name: /3\.\.\.dxe4\)? →/ }));
    expect(onGo).toHaveBeenCalledWith('black');
  });

  // Owner, 2026-12-13, overruling critique F19: after the puzzles, the main
  // button took him into a new variation when he wanted the page back. Back to
  // the page leads; the next line and drilling follow.
  it('leads the finish with the way back to the page, the next line after it', async () => {
    extraBlack = JSON.parse(
      readFileSync(
        resolve(__dirname, '../../../../../../api/data/play-through/puzzles-1800.json'),
        'utf8'
      )
    )[CARO_FEN].black.slice(0, 2);
    try {
      await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO, undefined, undefined, {
        next: {
          name: 'Caro-Kann Defense: Advance Variation, Short Variation',
          move: '4.Nf3',
          onGo: vi.fn(),
        },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Test' }));
      await tick(1200);
      drop('d7', 'd5');
      fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
      for (let k = 0; k < 3; k++) {
        await tick(900);
        const p = PUZZLES[CARO_FEN].black[k];
        for (let j = 1; j < p.moves.length; j += 2) {
          drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
          await tick(600);
        }
        fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
      }
      const nextLine = screen.getByRole('button', { name: /Short Variation \(4\.Nf3\) →/ });
      const drill = screen.getByRole('button', { name: '2 more puzzles →' });
      const back = screen.getByRole('button', { name: 'Back to the page' });
      expect(back.className).toMatch(/primary/);
      expect(nextLine.className).not.toMatch(/primary/);
      expect(drill.className).not.toMatch(/primary/);
      expect(
        back.compareDocumentPosition(nextLine) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    } finally {
      extraBlack = [];
    }
  });

  it("names the next line's move once when the name already ends with it", async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, {
      next: { name: 'Caro-Kann Defense: Main Line, 3...dxe4', move: '3...dxe4', onGo: vi.fn() },
    });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(
      screen.getByRole('button', { name: 'Caro-Kann Defense: Main Line, 3...dxe4 →' })
    ).toBeTruthy();
  });

  // Review, 2026-12-13: "French: Exchange, 4.Nf3 Nf6 (4...Nf6) →". A name ending
  // in a move pair has the move without its number.
  it("names the next line's move once when the name ends with its move pair", async () => {
    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const g = new Chess();
    moves.forEach((m) => g.move(m));
    await mount('Caro-Kann Defense: Main Line', g.fen(), moves, '1400', undefined, {
      next: { name: 'French: Exchange, 4.Nf3 Nf6', move: '4...Nf6', onGo: vi.fn() },
    });
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByRole('button', { name: 'French: Exchange, 4.Nf3 Nf6 →' })).toBeTruthy();
  });

  // Review, 2026-12-13: "Nice work." over "solved 0 of 3 puzzles".
  it('praises the finish only when most of the test went right', async () => {
    const puzzles = PUZZLES[CARO_FEN].black;
    await mount('Caro-Kann Defense: Advance Variation', CARO_FEN, CARO);
    await watchToTheEnd();
    fireEvent.click(screen.getByRole('button', { name: /Now you play it/ }));
    await tick(600);
    drop('c7', 'c6');
    await tick(600);
    drop('d7', 'd5');
    await tick(600);
    fireEvent.click(screen.getByRole('button', { name: 'Test yourself →' }));
    await tick(1200);
    drop('g7', 'g6');
    drop('a7', 'a6'); // two misses: the surprise is answered for the learner
    fireEvent.click(screen.getByRole('button', { name: '3 puzzles →' }));
    for (const p of puzzles) {
      await tick(900);
      // Two misses on the first move: solved with the hint, so not counted.
      const g = new Chess(p.fen);
      g.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4) });
      const wrong = g
        .moves({ verbose: true })
        .find((m) => m.from + m.to !== p.moves[1].slice(0, 4) && !m.san.includes('#'))!;
      drop(wrong.from, wrong.to);
      drop(wrong.from, wrong.to);
      for (let j = 1; j < p.moves.length; j += 2) {
        drop(p.moves[j].slice(0, 2), p.moves[j].slice(2, 4));
        await tick(600);
      }
      fireEvent.click(screen.getByRole('button', { name: /Next puzzle|Finish/ }));
    }
    expect(
      screen.getByText(/answered 0 of 1 surprise, solved 0 of 3 puzzles without the hint/)
    ).toBeTruthy();
    expect(screen.queryByText('Nice work.')).toBeNull();
    expect(screen.getByText('Done.')).toBeTruthy();
  });

  it('starts on the side carried over from the previous line', async () => {
    const moves = ['e4', 'e5', 'Nf3'];
    await mount('French: Exchange, 4.Nf3 Nf6', fensOf(moves)[3], moves, '1400', undefined, {
      initialSide: 'black',
    });
    expect(screen.getByText(/Watch the line as/).textContent).toContain('Black');
  });

  it('does not refetch or restart Watch when the page re-renders with the same line', async () => {
    mockFetch(CARO);
    const props = {
      name: 'Caro-Kann Defense: Advance Variation',
      fen: CARO_FEN,
      band: '1400' as BandId,
      onClose: vi.fn(),
    };
    let view: ReturnType<typeof render> | undefined;
    await act(async () => {
      view = render(<PlayThrough {...props} moves={[...CARO]} />);
    });
    await act(async () => {
      view!.rerender(<PlayThrough {...props} moves={[...CARO]} />);
    });
    const bandCalls = (
      global.fetch as unknown as { mock: { calls: string[][] } }
    ).mock.calls.filter((c) => c[0].includes('line-bands'));
    expect(bandCalls).toHaveLength(1);
  });

  // Owner's phone test of #309 and #306 (2026-12-24): a line that carried on by
  // itself read as one line, and a way on behind the puzzles was never seen.
  describe('the end of the line (?lab=lineend)', () => {
    // Loaded on demand, in real time: in hand first, or fake timers outrun them.
    beforeAll(async () => {
      await import('../WaysOn');
      await import('../../../lib/finishBranch');
    });

    const moves = ['e4', 'c6', 'd4', 'd5', 'Nc3'];
    const OFF = ['e4', 'c6', 'Nf3', 'g6', 'd4', 'Bg7'];
    const WAYS = [
      {
        fen: 'way-1',
        name: 'Caro-Kann: Classical',
        moves: ['dxe4', 'Nxe4', 'Bf5'],
        share: 0.62,
        sameOrder: true,
      },
      { fen: 'way-2', name: 'Caro-Kann: Gurgenidze', moves: ['g6'], share: 0.2, sameOrder: false },
    ];

    async function toTheEnd({
      ways = WAYS as unknown[],
      off = false,
      next = null as { san: string; name: string; fen: string } | null,
      line = moves,
      extra = {} as Partial<React.ComponentProps<typeof PlayThrough>>,
    } = {}) {
      const onGo = vi.fn();
      mockFetch(line);
      const plain = global.fetch;
      const answer = (data: unknown) =>
        Promise.resolve({ ok: true, json: () => Promise.resolve({ data }) });
      global.fetch = vi.fn((url: string) => {
        if (url.includes('/practice-ways/')) return answer(ways);
        if (url.includes('/lines-from'))
          return answer(
            new URL(url, 'http://x').searchParams
              .get('moves')!
              .split('|')
              .map((p) =>
                off && p === 'e4 c6 Nf3'
                  ? [{ fen: fensOf(OFF)[6], name: 'Caro-Kann: 2.Nf3 g6', moves: OFF }]
                  : []
              )
          );
        if (url.includes('/line-bands') && !url.includes(encodeURIComponent(fensOf(line)[0])))
          return answer([
            { fen: fensOf(OFF)[3], bands: { 1400: band([['g6', 6000]]) } },
            { fen: fensOf(OFF)[5], bands: { 1400: band([['Bg7', 6000]]) } },
          ]);
        return plain(url);
      }) as unknown as typeof fetch;
      let view: ReturnType<typeof render> | undefined;
      await act(async () => {
        view = render(
          <PlayThrough
            name="Caro-Kann Defense: Main Line"
            fen={fensOf(line)[line.length]}
            moves={line}
            band="1400"
            onClose={vi.fn()}
            onward={{ practised: [line], end: fensOf(line)[line.length], next, onGo }}
            {...extra}
          />
        );
      });
      fireEvent.click(screen.getByRole('button', { name: /Skip to playing it from memory/ }));
      await tick(600);
      if ((extra.initialSide ?? 'black') === 'black') {
        drop('c7', 'c6');
        await tick(600);
        if (line.length > 3) drop('d7', 'd5');
        await tick(600);
      }
      return { onGo, view: view! };
    }

    it('stops, says the line is over and offers where it goes, by the move', async () => {
      const { onGo } = await toTheEnd();
      expect(screen.getByText(/That's the end of the line/)).toBeTruthy();
      const way = screen.getByRole('button', { name: /Caro-Kann: Classical/ });
      expect(way.textContent).toContain('You play 3...dxe4 · 62% at your level');
      fireEvent.click(way);
      fireEvent.click(way);
      expect(onGo).toHaveBeenCalledTimes(1);
      expect(onGo).toHaveBeenCalledWith({
        fen: 'way-1',
        line: [...moves, 'dxe4', 'Nxe4', 'Bf5'],
        from: 5,
        kind: 'on',
        rank: 1,
        side: 'black',
      });
    });

    it('shows the moves each way goes through, and goes on in the order just played', async () => {
      const { onGo } = await toTheEnd();
      expect(screen.getByRole('button', { name: /Classical/ }).textContent).toContain(
        'then 4.Nxe4 Bf5'
      );
      // Its page writes the line in another order, which the board needn't follow.
      const other = screen.getByRole('button', { name: /Gurgenidze/ });
      expect(other.textContent).not.toContain('another order');
      fireEvent.click(other);
      expect(onGo).toHaveBeenCalledWith(
        expect.objectContaining({ fen: 'way-2', line: [...moves, 'g6'], from: 5 })
      );
    });

    it('offers the named reply the page knows when the server finds no way on', async () => {
      const { onGo } = await toTheEnd({
        ways: [],
        next: { san: 'Bf5', name: 'Caro-Kann: 3...Bf5', fen: 'next' },
      });
      const way = screen.getByRole('button', { name: /Caro-Kann: 3\.\.\.Bf5/ });
      expect(way.textContent).toContain('You play 3...Bf5 · 80% at your level');
      fireEvent.click(way);
      expect(onGo).toHaveBeenCalledWith(
        expect.objectContaining({ fen: 'next', line: [...moves, 'Bf5'], from: 5, kind: 'on' })
      );
    });

    it('asks for nothing when the line ends at a position with no name', async () => {
      await toTheEnd({
        extra: { onward: { practised: [moves], end: null, next: null, onGo: vi.fn() } },
      });
      const urls = vi.mocked(global.fetch).mock.calls.map(([url]) => String(url));
      expect(urls.some((u) => u.includes('/practice-ways/'))).toBe(false);
      expect(screen.getByText(/That's the end of the line/)).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Back to the page' })).toBeTruthy();
    });

    it("asks for the learner's side, and says when the usual reply has no line", async () => {
      await toTheEnd({ extra: { initialSide: 'white' } });
      drop('e2', 'e4');
      await tick(600);
      drop('d2', 'd4');
      await tick(600);
      drop('b1', 'c3');
      await tick(600);
      const urls = vi.mocked(global.fetch).mock.calls.map(([url]) => String(url));
      expect(urls.some((u) => /practice-ways.*side=white/.test(u))).toBe(true);
      expect(screen.getByRole('button', { name: /Classical/ }).textContent).toContain(
        'If Black plays 3...dxe4'
      );
      // The stats here have 3...Bf5 as the usual move.
      expect(
        screen.getByText(/Black's most common move here is 3\.\.\.Bf5 \(80% at your level\)/)
      ).toBeTruthy();
      // Code review, 2026-12-26: a way can be missing because it is short or rare,
      // so the note must not say that no named line exists.
      expect(screen.queryByText(/no named line/i)).toBeNull();
    });

    it("offers a common move the line doesn't answer, without the puzzles first", async () => {
      const { onGo } = await toTheEnd({ ways: [], off: true });
      const way = screen.getByRole('button', { name: /Caro-Kann: 2\.Nf3 g6/ });
      expect(way.textContent).toContain('What if White plays 2.Nf3, not 2.d4? · 35% at your level');
      fireEvent.click(way);
      expect(onGo).toHaveBeenCalledWith(
        expect.objectContaining({
          fen: fensOf(OFF)[6],
          line: OFF,
          from: 2,
          kind: 'branch',
          rank: 1,
        })
      );
    });

    it('leads back to the page when there is nowhere to go on to', async () => {
      await toTheEnd({ ways: [] });
      expect(screen.queryByText(/Where next/)).toBeNull();
      expect(screen.getByText("That's as far as practice goes from here.")).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Back to the page' })).toBeTruthy();
    });

    // Cold tester, 2026-12-25: focus stayed in the move field below the choices,
    // five Shift+Tabs away from them.
    it('puts the keyboard at the choices when the last move was typed', async () => {
      await toTheEnd({ line: ['e4', 'c6'], extra: { initialSide: 'black' } });
      fireEvent.click(screen.getByRole('button', { name: 'Play it again' }));
      await tick(600);
      const box = screen.getByLabelText('Type your move');
      act(() => box.focus());
      fireEvent.change(box, { target: { value: 'c6' } });
      fireEvent.submit(box);
      expect(screen.getByText(/That's the end of the line/)).toBeTruthy();
      expect(screen.queryByLabelText('Type your move')).toBeNull();
      expect(document.activeElement?.tagName).toBe('SECTION');
    });

    it('counts the line as played, and leaving from its end as no abandon', async () => {
      vi.mocked(trackEvent).mockClear();
      const { view } = await toTheEnd();
      expect(trackEvent).toHaveBeenCalledWith('playthrough_played', { moves: 5 });
      view.unmount();
      expect(vi.mocked(trackEvent).mock.calls.map(([e]) => e)).not.toContain('playthrough_abandon');
    });

    it('goes on from the move the learner left, saying into what', async () => {
      mockFetch(moves);
      await act(async () => {
        render(
          <PlayThrough
            name="Caro-Kann: Classical"
            fen={fensOf(moves)[5]}
            moves={moves}
            band="1400"
            onClose={vi.fn()}
            from={3}
          />
        );
      });
      expect(position).toBe(fensOf(moves)[3]);
      expect(screen.getByText(/Going on into the/).textContent).toContain('Caro-Kann: Classical');
      await tick(1200);
      expect(position).toBe(fensOf(moves)[4]);
    });

    // Code review, 2026-12-26: the move left at was often a stop itself, so the
    // learner who had just picked a reply was shown the replies again.
    it('says where it is going before any stop, even from a move where Watch stops', async () => {
      mockFetch(moves);
      await act(async () => {
        render(
          <PlayThrough
            name="Caro-Kann: Classical"
            fen={fensOf(moves)[5]}
            moves={moves}
            band="1400"
            initialSide="black"
            onClose={vi.fn()}
            from={2}
          />
        );
      });
      expect(screen.getByText(/Going on into the/)).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
      await tick(1200);
      expect(position).toBe(fensOf(moves)[3]);
    });

    it('asks for no ways on without the flag', async () => {
      await mount('Caro-Kann Defense: Main Line', fensOf(moves)[5], moves);
      const urls = vi.mocked(global.fetch).mock.calls.map(([url]) => String(url));
      expect(urls.some((u) => u.includes('/practice-ways/'))).toBe(false);
    });
  });
});
