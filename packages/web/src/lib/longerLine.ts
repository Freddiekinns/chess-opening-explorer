import { useEffect, useRef, useState } from 'react';
import { testLevel } from './playThroughTest';

/**
 * Practice on a short named line goes on past the name, with the moves the
 * learner's level plays most (`/api/openings/practice-line`). "King's Pawn Game"
 * is one move, and practice was over once it was played. Off, it needs
 * `?lab=longer` or a `*.vercel.app` preview; switching it on is a one-line PR the owner merges.
 */
export const LONGER_LINES_ON = false;

/** Named lines this long are practice enough as they are. */
export const SHORT_LINE_PLIES = 8;

/** Practice waits this long for the line, then opens on the named one. */
const WAIT_MS = 4000;

export interface LongerLine {
  /** The moves after the page's own. */
  moves: string[];
  /** The named position they reach. */
  end: { fen: string; name: string };
  /** For the finish: a named move on from there, or (`branch`) one off the line before it. */
  next: { fen: string; name: string; move: string; branch: boolean } | null;
  /** The position whose test fits: the end's, or the page's when the end has none. */
  testFen: string;
  /** The level whose moves these are. */
  level: string;
}

/**
 * The longer line for a page, fetched with it so Practice opens at once.
 * `undefined` while it is on its way; null when there is none, the request
 * failed, or the line is long enough. `hold` keeps the line in hand while
 * practice is open: a level picked there must not change the moves under it.
 */
export function useLongerLine(
  on: boolean,
  fen: string | undefined,
  plies: number,
  band: string | null,
  hold: boolean
): LongerLine | null | undefined {
  const [got, setGot] = useState<{ fen: string; line: LongerLine | null } | null>(null);
  const wanted = on && !!fen && plies > 0 && plies < SHORT_LINE_PLIES;
  const level = testLevel(band);
  // The request in flight or answered, so pressing Practice while one runs
  // neither drops it nor sends another.
  const asked = useRef<string | null>(null);
  const held = useRef(false);
  held.current = hold && got?.fen === fen;
  useEffect(() => {
    if (!wanted || !fen) return;
    const key = `${level} ${fen}`;
    if (asked.current === key || held.current) return;
    asked.current = key;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), WAIT_MS);
    fetch(`/api/openings/practice-line/${encodeURIComponent(fen)}?level=${level}`, {
      signal: abort.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: Omit<LongerLine, 'level'> | null } | null) => body?.data ?? null)
      .catch(() => null)
      .then((data) => {
        clearTimeout(timer);
        if (asked.current !== key) return;
        // Practice opened on the line in hand while this one was on its way: its
        // moves must not change now. Asked for again once practice closes.
        if (held.current) {
          asked.current = null;
          return;
        }
        setGot({ fen, line: data?.moves?.length ? { ...data, level } : null });
      });
  }, [wanted, fen, level, hold]);
  if (!wanted) return null;
  return got?.fen === fen ? got.line : undefined;
}
