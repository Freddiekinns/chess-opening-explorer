/**
 * @fileoverview The test fetched ahead (lib/playThroughTest).
 *
 * A failed request must not be kept: kept, it read as "this page has no test"
 * for the rest of the visit, so the Test step never came back (code review of
 * #263).
 */

import { vi, describe, it, expect, afterEach } from 'vitest';
import { forgetTests, peekTest, prefetchTest } from '../playThroughTest';

const FEN = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const TEST = { puzzles: { white: [], black: [] }, surprises: null };

describe('prefetchTest', () => {
  afterEach(() => forgetTests());

  it('forgets a failed request, so the next one tries again', async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
    prefetchTest(FEN, '1400');
    await new Promise((r) => setTimeout(r, 0));
    expect(peekTest(FEN, '1400')).toBeNull();

    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ data: TEST }) })
    ) as unknown as typeof fetch;
    prefetchTest(FEN, '1400');
    await new Promise((r) => setTimeout(r, 0));
    expect(peekTest(FEN, '1400')).toEqual({ data: TEST });
  });
});
