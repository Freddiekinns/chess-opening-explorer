import type { Chess as ChessClass } from 'chess.js';
import { defaultSide } from '../components/detail/blackFamilies';

/**
 * The home page's board, as an address: `/#e4-c5-black` is 1.e4 c5 seen from
 * Black's side. The line is the whole state, so Back, a refresh and a shared
 * link all work. A shared link adds the open tab: `/#e4-c5-black-videos`. Castling has no hyphen ("OO"), because the hyphen is the joiner.
 */
export type Side = 'white' | 'black';

export type PanelTab = 'moves' | 'plans' | 'videos' | 'studies';

export interface BoardLine {
  sans: string[];
  side: Side;
  /** Only in a shared link, and only when it isn't Next moves. */
  tab?: PanelTab;
}

const isSide = (token: string): token is Side => token === 'white' || token === 'black';
const isTab = (token: string): token is PanelTab =>
  token === 'plans' || token === 'videos' || token === 'studies';

export function encodeLine({ sans, side, tab }: BoardLine): string {
  if (sans.length === 0) return side === 'black' ? '#black' : '';
  const moves = sans.map((san) => san.replace(/[+#]/g, '').replace(/-/g, ''));
  return `#${[...moves, side, ...(tab && isTab(tab) ? [tab] : [])].join('-')}`;
}

/**
 * A phone's home page has no board on it, so the board at the start is an
 * address of its own there: a side with no moves. A computer shows home.
 */
export const isBoardAtStart = (hash: string) => /^#(white|black)$/.test(hash);

/** The twenty moves a game can begin with. */
const FIRST_MOVE = /^([a-h][34]|N[acfh]3)$/;

/** A hash that doesn't start with a move is another site's (`#_=_`), not a line. */
export function decodeLine(hash: string): BoardLine {
  let text = hash.replace(/^#/, '');
  try {
    text = decodeURIComponent(text);
  } catch {
    // Not ours, or broken: an unreadable move is dropped by replayLine.
  }
  const all = text.split('-').filter(Boolean);
  const tab = all.find(isTab);
  const tokens = all.filter((token) => !isTab(token));
  const last = tokens[tokens.length - 1];
  const side = last && isSide(last) ? last : 'white';
  const sans = tokens
    .filter((token) => !isSide(token))
    .map((token) => (token === 'OO' ? 'O-O' : token === 'OOO' ? 'O-O-O' : token));
  return { sans: FIRST_MOVE.test(sans[0] ?? '') ? sans : [], side, ...(tab && { tab }) };
}

/** "1. e4 c5 2. Nf3" → ["e4", "c5", "Nf3"]. */
export function sansFromMoves(moves: string): string[] {
  return moves
    .split(/\s+/)
    .map((token) => token.replace(/^\d+\.+/, ''))
    .filter(Boolean);
}

export interface Replayed {
  sans: string[];
  /** One more than the moves: `fens[n]` is the position after n of them. */
  fens: string[];
  squares: { from: string; to: string }[];
}

/** Plays the moves, stopping at the first that isn't legal. */
export function replayLine(Chess: typeof ChessClass, sans: string[]): Replayed {
  const chess = new Chess();
  const out: Replayed = { sans: [], fens: [chess.fen()], squares: [] };
  for (const san of sans) {
    try {
      const move = chess.move(san);
      out.sans.push(move.san);
      out.squares.push({ from: move.from, to: move.to });
      out.fens.push(chess.fen());
    } catch {
      break;
    }
  }
  return out;
}

/** The four FEN fields that say which position it is; the rest are counters. */
export function positionKey(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}

/** "3…Bb4": three dots for Black, as the opening pages write it. */
export function numbered(ply: number, san: string): string {
  return `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? '.' : '...'}${san}`;
}

// A search result carries no family. These are the starts of the names in
// Black's families; the Sicilian's id also settles White's systems against it.
const BLACK_NAMES: [RegExp, string][] = [
  [/^Sicilian/, 'sicilian'],
  [/^French/, 'french'],
  [/^Caro-Kann/, 'caro-kann'],
  [/^(Pirc|Modern Defen[cs]e)/, 'pirc-modern'],
  [/^Scandinavian/, 'scandinavian'],
  [/^Alekhine/, 'alekhine'],
  [/^(Petrov|Petroff|Russian Game)/, 'petroff'],
  [/^Philidor/, 'philidor'],
  [/^(Slav|Semi-Slav)/, 'slav'],
  [/^King's Indian(?! Attack)/, 'kings-indian'],
  [/^Nimzo-Indian/, 'nimzo-indian'],
  [/^Queen's Indian/, 'queens-indian'],
  [/^Gr(ü|u|ue)nfeld/, 'grunfeld'],
  [/^Dutch/, 'dutch'],
  [/^(Benoni|Benko)/, 'benoni-benko'],
];

/** Which way up to show an opening: from the side that plays it. */
export function sideFor(name: string, family?: string | null): Side {
  return defaultSide(name, family ?? BLACK_NAMES.find(([start]) => start.test(name))?.[1]);
}

/**
 * A reply's name beside its parent: "French Defense: Normal Variation" is
 * "Normal Variation" on the French Defense's own list. Null when it adds
 * nothing to the name already on screen.
 */
export function replyName(parent: string | undefined, name: string): string | null {
  if (!parent) return name;
  if (name === parent) return null;
  if (name.startsWith(`${parent}, `) || name.startsWith(`${parent}: `)) {
    return name.slice(parent.length + 2);
  }
  const family = parent.split(': ')[0];
  return name.startsWith(`${family}: `) ? name.slice(family.length + 2) : name;
}
