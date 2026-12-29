import type { BandId } from './lichessExplorer';

/**
 * What a search query looks like, and what it becomes before it is sent.
 *
 * Kept out of the search components so every surface reads the same definition
 * of "this is a move", "this is an ECO code" and "this is what QGD means" —
 * they used to disagree, and the hero was the only one that knew.
 */

/** Two characters before anything is fetched, on every surface. */
export const MIN_QUERY_LENGTH = 2;

/** What the board's search box and the full-screen search ask for. The top bar's
 *  field is too narrow for it. */
export const SEARCH_HINT = 'Search by name or moves';

/**
 * How long typing has to pause before the query goes to the server.
 *
 * One number, because three surfaces searching the same corpus at 250ms, 250ms
 * and 300ms is a difference no user asked for and no reader can justify.
 */
export const SEARCH_DEBOUNCE_MS = 250;

const MOVE_PATTERNS = [
  /^[a-h][1-8]$/, // pawn moves: e4, d4
  /^[nbrqk][a-h][1-8]$/, // piece moves: nf3, bb5
  /^o-o-o$/, // long castling
  /^o-o$/, // short castling
  /^[a-h]x[a-h][1-8]$/, // pawn captures: exd5
  /^[nbrqk]x[a-h][1-8]$/, // piece captures: nxe5
  /^[nbrqk][a-h1-8]x?[a-h][1-8]$/, // which of two pieces: nbd2, r1xe2
  /^[a-h](x[a-h])?[18]=[nbrq]$/, // promotions: fxg1=n
];

/** The start of any of those, for the last move of a query still being typed. */
const PARTIAL_MOVE_PATTERN = /^([nbrqk][a-h1-8]?x?[a-h]?|[a-h]x?[a-h]?|o|o-|o-o-)$/;

export function isChessMove(query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  return MOVE_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/**
 * The moves a query is made of, or null if any of it is not a move:
 * "1. e4 c5 2.Nf3+" is ['e4', 'c5', 'nf3']. The last one may be half typed.
 * `QueryUtils.movesInQuery` on the server is the same rule.
 */
export function movesInQuery(query: string): string[] | null {
  const moves = query
    .toLowerCase()
    .replace(/[+#!?]/g, '')
    .replace(/0-0/g, 'o-o')
    .replace(/o-0/g, 'o-o')
    .split(/[\s,]+/)
    .map((word) => word.replace(/^\d+\.*/, ''))
    .filter(Boolean);
  const isMove = (move: string, i: number) =>
    isChessMove(move) || (i > 0 && i === moves.length - 1 && PARTIAL_MOVE_PATTERN.test(move));
  return moves.length > 0 && moves.every(isMove) ? moves : null;
}

/** An ECO code as typed: family letter plus two digits. Codes are exactly
    three characters, so this is a whole code and never a prefix. */
const ECO_CODE_PATTERN = /^[a-e]\d{2}$/;

export function isEcoCode(query: string): boolean {
  return ECO_CODE_PATTERN.test(query.trim().toLowerCase());
}

/**
 * How people actually type opening names.
 *
 * Expanded before the query leaves the client, on every surface. The server's
 * fuzzy index matches on the literal string, so "kid" unexpanded returns 12,093
 * results led by the Kiddie Countergambit and Reti: KIA — the hero expanded it
 * and got the King's Indian, the top bar did not and got that. Same two
 * characters, two different products.
 */
const ABBREVIATION_MAP: Record<string, string> = {
  qgd: "Queen's Gambit Declined",
  qga: "Queen's Gambit Accepted",
  kid: "King's Indian Defense",
  qid: "Queen's Indian Defense",
  ck: 'Caro-Kann Defense',
  caro: 'Caro-Kann Defense',
  ruy: 'Ruy Lopez',
  rl: 'Ruy Lopez',
  nimzo: 'Nimzo-Indian Defense',
  grunfeld: 'Grunfeld Defense',
  grünfeld: 'Grunfeld Defense',
  benoni: 'Benoni Defense',
  slav: 'Slav Defense',
  catalan: 'Catalan Opening',
  dutch: 'Dutch Defense',
  london: 'London System',
  trompowsky: 'Trompowsky Attack',
  tromp: 'Trompowsky Attack',
  pirc: 'Pirc Defense',
  alekhine: "Alekhine's Defense",
  scandi: 'Scandinavian Defense',
  petroff: "Petrov's Defense",
  petrov: "Petrov's Defense",
  vienna: 'Vienna Game',
  scotch: 'Scotch Game',
  italian: 'Italian Game',
  giuoco: 'Italian Game',
  evans: 'Evans Gambit',
  marshall: 'Marshall Attack',
  berlin: 'Berlin Defense',
  sveshnikov: 'Sveshnikov Sicilian',
  dragon: 'Sicilian Dragon',
  najdorf: 'Sicilian Najdorf',
  scheveningen: 'Sicilian Scheveningen',
  bogo: 'Bogo-Indian Defense',
};

export function expandAbbreviations(query: string): string {
  return ABBREVIATION_MAP[query.toLowerCase().trim()] || query;
}

/**
 * What kind of search a query was, for analytics only — never for routing.
 *
 * The search text itself is never sent anywhere, so this small enum is how we
 * learn whether anyone searches by style. Style words exclude anything that is
 * also part of an opening name ("Classical Variation", "Grand Prix Attack",
 * "Queen's Gambit", "London System"), so a name search is not counted as one.
 */
export type QueryShape = 'move' | 'eco' | 'style' | 'name';

const STYLE_WORDS = new Set([
  'aggressive',
  'attacking',
  'solid',
  'defensive',
  'positional',
  'tactical',
  'dynamic',
  'sharp',
  'quiet',
  'safe',
  'risky',
  'tricky',
  'trappy',
  'beginner',
  'beginners',
  'easy',
  'simple',
  'advanced',
  'offbeat',
  'dubious',
  'unsound',
]);

export function queryShape(query: string): QueryShape {
  if (isEcoCode(query)) return 'eco';
  if (movesInQuery(query)) return 'move';
  const words = query.toLowerCase().split(/[^a-z]+/);
  if (words.some((word) => STYLE_WORDS.has(word))) return 'style';
  return 'name';
}

/**
 * Player levels by the words the site names them with (#206). The server's
 * `LEVEL_WORDS` (`search/SearchConstants.js`) is the same table: it ranks a
 * query that names a level by that band, and this lets the scope line say so
 * on the keystroke. `searchQuery.test.ts` checks the two agree.
 */
const LEVEL_WORDS: Record<string, BandId> = {
  beginner: 'u1400',
  beginners: 'u1400',
  intermediate: '1400',
  intermediates: '1400',
  advanced: '1800',
  expert: '2200',
  experts: '2200',
};

/** The level a query names ("openings for beginners" → u1400), or null. */
export function levelInQuery(query: string): BandId | null {
  const word = query
    .toLowerCase()
    .split(/\s+/)
    .find((w) => Object.prototype.hasOwnProperty.call(LEVEL_WORDS, w));
  return word ? LEVEL_WORDS[word] : null;
}

/**
 * The moves line on a search row.
 *
 * Similar variations share their opening moves, so a preview taken from the
 * front makes every Sicilian read "1. e4 c5" — which is exactly the part that
 * does not tell them apart. When the line is too long, keep the tail and start
 * it at a move number so we never show half a move pair.
 *
 * Lives here rather than in a component because all three search surfaces draw
 * the same row, and a preview that differed between them would be a difference
 * with no meaning behind it.
 */
const MOVES_PREVIEW_MAX_LENGTH = 60;

export function formatMovesPreview(moves: string): string {
  if (!moves) return '';
  const trimmed = moves.trim();
  if (trimmed.length <= MOVES_PREVIEW_MAX_LENGTH) return trimmed;

  const tail = trimmed.slice(-MOVES_PREVIEW_MAX_LENGTH);
  const moveNumberMatch = tail.match(/\d+\.\s/);
  if (moveNumberMatch && moveNumberMatch.index !== undefined) {
    return '… ' + tail.slice(moveNumberMatch.index);
  }
  const firstSpace = tail.indexOf(' ');
  return '… ' + (firstSpace > -1 ? tail.slice(firstSpace + 1) : tail);
}
