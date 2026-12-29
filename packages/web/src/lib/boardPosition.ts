import { useEffect, useState } from 'react';
import homeBoard from 'virtual:home-board';
import type { BandId, ExplorerMove, ExplorerResult } from './lichessExplorer';
import { MIN_LIVE_SAMPLE } from './explorerStats';
import { answerCache } from './answerCache';
import { positionKey, replayLine, sansFromMoves } from './boardLine';
import { hasStaticData, mayPrefetch, readStatic, staticUrl } from './staticData';
import {
  BOOK_FILE,
  hashKey,
  positionFile,
  shardOf,
  unpackPosition,
  type PackedPosition,
} from './staticFiles';
import type { StyleProfile } from './styleProfile';

export interface BoardOpening {
  fen: string;
  name: string;
  eco: string;
  moves: string;
  family_id: string | null;
  description: string;
  common_plans: string[];
  style_profile: StyleProfile | null;
  /** The openings its moves pass through: the first, and the nearest two. */
  trail: { fen: string; name: string }[];
  /** There are more between the first and the others. */
  trail_cut?: boolean;
  /** Another page has this name too (see buildOpeningTitle). */
  shares_name?: boolean;
}

/** /api/openings/position/:key. */
export interface BoardPosition {
  key: string;
  /** Null when the position has no name. */
  opening: BoardOpening | null;
  bands: Partial<Record<BandId, ExplorerResult | null>> | null;
  /** Replies that lead to a named opening, by move. */
  named: Record<string, { fen: string; name: string }>;
}

/** Pages seen on the way to a position, so its address and heading needn't wait
 *  for it. */
const pages = new Map<string, { fen: string; name: string }>(
  homeBoard.picks.map(({ fen, name }) => [positionKey(fen), { fen, name }])
);

function noteNames(position: BoardPosition): BoardPosition {
  Object.values(position.named).forEach((page) => pages.set(positionKey(page.fen), page));
  return position;
}

// --- From the build's files (lib/staticData.ts), a few positions to each.
const shards = new Map<number, Promise<Record<string, PackedPosition>>>();

function loadShard(key: string) {
  const id = shardOf(key);
  let shard = shards.get(id);
  if (!shard) {
    shard = readStatic<Record<string, PackedPosition>>(positionFile(id));
    shard.catch(() => shards.delete(id));
    shards.set(id, shard);
  }
  return shard;
}

let book: Promise<Set<number>> | null = null;

/** Every named position, as a hash: what a move leads back to. */
function loadBook() {
  if (!book) {
    book = fetch(staticUrl(BOOK_FILE)).then(async (response) => {
      const bytes = await response.arrayBuffer();
      if (!response.ok || bytes.byteLength % 4) throw new Error('No book');
      return new Set(new Uint32Array(bytes));
    });
    book.catch(() => (book = null));
  }
  return book;
}

/** A position with no name has no file. What the API would say about it is
 *  which moves lead back to one that has, and that can be worked out here. */
async function outOfBook(key: string): Promise<BoardPosition> {
  const [{ Chess }, known] = await Promise.all([import('chess.js'), loadBook()]);
  const back = await Promise.all(
    new Chess(`${key} 0 1`).moves({ verbose: true }).map(async (move) => {
      const next = positionKey(move.after);
      const opening = known.has(hashKey(next)) && (await loadShard(next))[next]?.opening;
      return opening ? [[move.san, { fen: opening.fen, name: opening.name }] as const] : [];
    })
  );
  return { key, opening: null, bands: null, named: Object.fromEntries(back.flat()) };
}

async function fromFiles(key: string): Promise<BoardPosition> {
  const packed = (await loadShard(key))[key];
  return packed ? unpackPosition(packed) : outOfBook(key);
}

async function fromApi(key: string): Promise<BoardPosition> {
  const response = await fetch(`/api/openings/position/${encodeURIComponent(key)}`);
  // Its answer to an address that isn't a chess position, and so to nothing else.
  if (response.status === 400) return { key, opening: null, bands: null, named: {} };
  const body = await response.json();
  if (!response.ok || !body?.success || !body.data?.named) throw new Error('No position');
  return body.data as BoardPosition;
}

const positions = answerCache((key) =>
  (hasStaticData ? fromFiles(key).catch(() => fromApi(key)) : fromApi(key)).then(noteNames)
);
positions.set(homeBoard.start.key, noteNames(homeBoard.start));

export const fetchPosition = positions.fetch;

/** Fetches a position the visitor looks likely to ask for next. */
export function prefetchPosition(key: string): void {
  if (mayPrefetch()) fetchPosition(key).catch(() => {});
}

/** Replies fetched ahead: the rows on show, which are also the arrows. */
const REPLIES_AHEAD = 5;

/** The positions one move on, so that playing it shows the next at once. */
export function prefetchReplies(position: BoardPosition, view: MovesView | null): void {
  if (!mayPrefetch()) return;
  const replies = view ? view.result.moves.map(({ san }) => san) : Object.keys(position.named);
  for (const san of replies.slice(0, REPLIES_AHEAD)) {
    const named = position.named[san];
    if (named) prefetchPosition(positionKey(named.fen));
    else loadBook().catch(() => {}); // It leaves the book, and that needs this.
  }
}

/** The page that owns a position: null when it has none, undefined when nothing
 *  here has said yet. */
export function pageAt(key: string): { fen: string; name: string } | null | undefined {
  const known = positions.get(key);
  return known ? known.opening : pages.get(key);
}

/** The position on the board. `position` is only ever the one asked for. */
export function usePosition(key: string | null) {
  const { answer, failed, retry } = positions.useAnswer(key);
  return { position: answer ?? null, failed, retry };
}

/**
 * The last named opening on the way to a position that has no name, and how many
 * moves in it was. Asks for one position at a time, newest first: the ones the
 * visitor played through are already here.
 */
export function useLastNamed(keys: string[], wanted: boolean) {
  const [found, setFound] = useState<{ path: string; ply: number; position: BoardPosition } | null>(
    null
  );
  const path = keys.join('|');
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    (async () => {
      const line = path.split('|');
      for (let ply = line.length - 2; ply >= 0 && live; ply--) {
        const position = await fetchPosition(line[ply]);
        if (position.opening || ply === 0) {
          if (live) setFound({ path, ply, position });
          return;
        }
      }
    })().catch(() => {});
    return () => {
      live = false;
    };
  }, [path, wanted]);
  return wanted && found?.path === path ? found : null;
}

/** Every opening the moves pass through, first to last: the ones a trail that was
 *  cut leaves out. A run of one name is its deepest, as in the trail. */
export async function everyParent(moves: string): Promise<{ fen: string; name: string }[]> {
  const { Chess } = await import('chess.js');
  const { fens } = replayLine(Chess, sansFromMoves(moves));
  const on = await Promise.all(fens.slice(1, -1).map((fen) => fetchPosition(positionKey(fen))));
  const parents: { fen: string; name: string }[] = [];
  for (const { opening } of on) {
    if (!opening) continue;
    if (parents[parents.length - 1]?.name === opening.name) parents.pop();
    parents.push({ fen: opening.fen, name: opening.name });
  }
  return parents;
}

export interface MovesView {
  result: ExplorerResult;
  /** The level the numbers are for: every rating when the asked one is too thin. */
  band: BandId;
  /** The asked level has under 100 games here, so `band` isn't it. */
  thin: boolean;
}

export function movesView(position: BoardPosition | null, asked: BandId): MovesView | null {
  const at = (band: BandId) => {
    const result = position?.bands?.[band];
    return result && result.totalGames >= MIN_LIVE_SAMPLE ? result : null;
  };
  const mine = at(asked);
  if (mine) return { result: mine, band: asked, thin: false };
  const all = at('all');
  return all && { result: all, band: 'all', thin: asked !== 'all' };
}

/** A share as text: a move that was played is never "0%". */
export function shareText(games: number, total: number): string {
  const pct = (games / total) * 100;
  return pct < 1 ? '<1%' : `${Math.round(pct)}%`;
}

/** The mover's win rate for a reply, or null under 100 games. */
export function winRate(move: ExplorerMove, mover: 'white' | 'black'): number | null {
  if (move.games < MIN_LIVE_SAMPLE) return null;
  return Math.round(mover === 'white' ? move.whitePct : move.blackPct);
}
