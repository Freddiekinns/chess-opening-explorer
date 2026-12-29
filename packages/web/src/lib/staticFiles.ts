/**
 * The names and shapes of the static data files, for the build that writes them
 * (vite-plugins/staticData.ts) and the page that reads them. Nothing here may
 * touch the browser or a virtual module: the build imports it under Node.
 */
import type { BandId, ExplorerResult } from './lichessExplorer';
import type { BoardOpening, BoardPosition } from './boardPosition';
import { positionKey } from './boardLine';

// --- Discover

export interface BrowseView {
  style: string | null;
  family: string | null;
  band: string | null;
  sort: string;
  page: number;
}

/** Pages kept of the unfiltered grid. A filtered one has its first. */
export const BROWSE_DEPTH = 4;

/** Null for a view with no file: two filters at once, or deep in a filtered one. */
export function browseFile({ style, family, band, sort, page }: BrowseView): string | null {
  const filter = style ?? family;
  if (style && family) return null;
  if (page > 1 && (filter || band || sort !== 'popular')) return null;
  const name = [style ? 'style' : family ? 'family' : 'all', filter, band, sort, page]
    .filter(Boolean)
    .join('.')
    .toLowerCase();
  // The values come from the address, which anyone can write.
  return /^[a-z0-9.-]+$/.test(name) ? `browse/${name}.json` : null;
}

// --- Search

/** Openings in the slice a browser searches, here and in lib/searchIndex.ts. */
export const SEARCH_SLICE = 1000;
export const searchFile = (band: string | null) => `search/${band ?? 'all'}.json`;

// --- The home page's board

/** About six positions a file, so one costs 3 kB and a deploy isn't 12,000 files. */
export const BOARD_SHARDS = 2048;
export const BOOK_FILE = 'board/book.bin';

/** FNV-1a. Also what book.bin holds, so a clash is possible: check the shard. */
export function hashKey(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash = Math.imul(hash ^ key.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

export const shardOf = (key: string) => hashKey(key) % BOARD_SHARDS;
export const positionFile = (shard: number) => `board/positions/${shard}.json`;
export const resourceFile = (shard: number) => `board/resources/${shard}.json`;
export const familyFile = (family: string) => `board/families/${family}.json`;

const BAND_IDS = ['all', 'u1400', '1400', '1800', '2200'] as const satisfies readonly BandId[];

/** [average rating, white, draws, black, ...[san, white, draws, black]]. */
type PackedBand = [number | null, number, number, number, ...[string, number, number, number][]];

/** A position with its results as counts: a third of the size of the API's. */
export interface PackedPosition {
  opening: BoardOpening;
  bands: (PackedBand | 0)[] | null;
  /** By move: the page's FEN and name. */
  named: Record<string, [string, string]>;
}

function packBand(result: ExplorerResult | null | undefined): PackedBand | 0 {
  if (!result) return 0;
  const count = (pct: number, games: number) => Math.round((pct * games) / 100);
  return [
    result.averageRating,
    result.white,
    result.draws,
    result.black,
    ...result.moves.map(
      (m) =>
        [
          m.san,
          count(m.whitePct, m.games),
          count(m.drawPct, m.games),
          count(m.blackPct, m.games),
        ] as [string, number, number, number]
    ),
  ];
}

function unpackBand(packed: PackedBand | 0): ExplorerResult | null {
  if (!packed) return null;
  const [averageRating, white, draws, black, ...moves] = packed;
  return {
    totalGames: white + draws + black,
    white,
    draws,
    black,
    averageRating,
    topGames: [],
    moves: moves.map(([san, w, d, b]) => {
      const games = w + d + b;
      return {
        san,
        games,
        whitePct: (w / games) * 100,
        drawPct: (d / games) * 100,
        blackPct: (b / games) * 100,
      };
    }),
  };
}

export function packPosition({ opening, bands, named }: BoardPosition): PackedPosition {
  if (!opening) throw new Error('Only a named position has a file');
  return {
    opening,
    bands: bands && BAND_IDS.map((band) => packBand(bands[band])),
    named: Object.fromEntries(Object.entries(named).map(([san, n]) => [san, [n.fen, n.name]])),
  };
}

export function unpackPosition({ opening, bands, named }: PackedPosition): BoardPosition {
  return {
    key: positionKey(opening.fen),
    opening,
    bands:
      bands && Object.fromEntries(BAND_IDS.map((band, i) => [band, unpackBand(bands[i] ?? 0)])),
    named: Object.fromEntries(
      Object.entries(named).map(([san, [fen, name]]) => [san, { fen, name }])
    ),
  };
}
