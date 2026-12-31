import { useEffect, useState } from 'react';

/**
 * The end of a practice line stops, says so and offers the ways on. Off, it
 * needs `?lab=lineend` or a `*.vercel.app` preview; switching it on is a
 * one-line PR the owner merges.
 */
export const LINE_END_ON = false;

/** Read as the page arrives: moving on drops the query. */
const asked = new URLSearchParams(window.location.search).get('lab') === 'lineend';
export const isLineEndOn = () =>
  LINE_END_ON || asked || window.location.hostname.endsWith('.vercel.app');

/** A named line that practice can go on into (`/api/openings/practice-ways`). */
export interface WayOn {
  fen: string;
  name: string;
  /** The moves after the line just practised. */
  moves: string[];
  /** The first move's share of the level's games, 0–1; null when it isn't a popular one. */
  share: number | null;
}

const NONE: WayOn[] = [];

/**
 * The ways on from the end of a line, asked for as practice opens so they are
 * there when the line ends. Undefined until they arrive; empty when there are
 * none or the request failed. A new level keeps the last ones up until its own
 * arrive, so the choices don't blink out under the learner.
 */
export function useWaysOn(
  on: boolean,
  /** Null when the line ends at a position with no name, which has none. */
  fen: string | null,
  side: 'white' | 'black',
  level: string
): WayOn[] | undefined {
  const line = `${side} ${fen}`;
  const [got, setGot] = useState<{ line: string; ways: WayOn[] } | null>(null);
  useEffect(() => {
    if (!on || fen === null) return;
    let alive = true;
    fetch(`/api/openings/practice-ways/${encodeURIComponent(fen)}?side=${side}&level=${level}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: WayOn[] } | null) => (Array.isArray(body?.data) ? body.data : []))
      .catch(() => [])
      .then((ways) => alive && setGot({ line, ways }));
    return () => {
      alive = false;
    };
  }, [on, fen, side, level, line]);
  if (on && fen === null) return NONE;
  return on && got?.line === line ? got.ways : undefined;
}
