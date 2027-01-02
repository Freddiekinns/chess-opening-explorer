import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { usePersonalGames } from '../usePersonalGames';

/**
 * Cancelling is not failing.
 *
 * `handleCancel` aborts the controller, which rejects the in-flight games
 * fetch with an AbortError. The catch treated that like any other error, so
 * pressing Cancel put "signal is aborted without reason" in front of the user
 * under a red alert — for a button they pressed on purpose. The only abort
 * guard covered the classification phase, which is reached after the fetch
 * that Cancel usually interrupts.
 */

const noOpenings = async () => [];

/** A fetch that never resolves on its own and rejects the moment it is aborted. */
const abortableFetch = vi.fn(
  (_url: string, init?: { signal?: AbortSignal }) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () =>
        reject(new DOMException('signal is aborted without reason', 'AbortError'))
      );
    })
);

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal('fetch', abortableFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
  abortableFetch.mockClear();
});

describe('usePersonalGames cancellation', () => {
  it('returns to idle without reporting an error', async () => {
    const { result } = renderHook(() => usePersonalGames(noOpenings));

    act(() => result.current.setUsername('magnus'));
    act(() => {
      void result.current.handleAnalyse();
    });

    await waitFor(() => expect(result.current.step).toBe('fetching'));

    act(() => result.current.handleCancel());

    await waitFor(() => expect(result.current.step).toBe('idle'));
    // Give the rejected fetch a turn to reach the catch it used to trip.
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.step).toBe('idle');
    expect(result.current.error).toBeNull();
  });
});

/**
 * The board needs each side's position tree. A result cached before the tree
 * existed (v4) has none, and drawing the board from it would show a player with
 * no games; it must be analysed again instead.
 */
describe('usePersonalGames restore', () => {
  const key = (v: string) =>
    `personal-openings:${v}:chess.com:magnus:limit=500:rated=true:perf=rapid,blitz,classical`;
  const dashboard = {
    totalGames: 2,
    classifiedGames: 2,
    unclassifiedGames: 0,
    whiteGames: 2,
    whiteWin: 1,
    whiteDraw: 0,
    whiteLoss: 1,
    blackGames: 0,
    blackWin: 0,
    blackDraw: 0,
    blackLoss: 0,
    asWhite: [],
    asBlack: [],
  };

  beforeEach(() => {
    sessionStorage.setItem(
      'personal-openings:form-state',
      JSON.stringify({ username: 'magnus', platform: 'chess.com', limit: 500 })
    );
  });

  it('restores a v5 result that carries the position trees', async () => {
    sessionStorage.setItem(
      key('v5'),
      JSON.stringify({ dashboard: { ...dashboard, whiteTree: {}, blackTree: {} }, cachedAt: 1 })
    );
    const { result } = renderHook(() => usePersonalGames(noOpenings));
    await waitFor(() => expect(result.current.step).toBe('done'));
    expect(result.current.dashboard?.whiteGames).toBe(2);
  });

  it('ignores a result cached without the trees', async () => {
    sessionStorage.setItem(key('v5'), JSON.stringify({ dashboard, cachedAt: 1 }));
    sessionStorage.setItem(
      'personal-openings:last-analysis-snapshot',
      JSON.stringify({
        cacheKey: key('v4'),
        displayedUsername: 'magnus',
        displayedPlatform: 'chess.com',
      })
    );
    sessionStorage.setItem(key('v4'), JSON.stringify({ dashboard, cachedAt: 1 }));
    const { result } = renderHook(() => usePersonalGames(noOpenings));
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.step).toBe('idle');
    expect(result.current.dashboard).toBeNull();
  });
});
