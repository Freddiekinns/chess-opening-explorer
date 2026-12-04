/**
 * Reads the moves, routes, squares and pieces a Common plan names, and checks
 * each against the position (#228). A reference is drawn on the plans diagram
 * only if it passes: a move some piece can make now, or once the plan's
 * earlier moves are made; a square; a piece that is really there. Anything
 * else stays plain text, so the board never shows a move that can't happen.
 *
 * Kept to `chess.js` and erasable TypeScript so that
 * `tools/content-review/plan-check.js` can import it under Node and report the
 * references that fail across every opening.
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

export type PlanSide = 'white' | 'black' | 'general';

const WHITE_PREFIX =
  /^(?:(?:for\s+)?white[\s:,]|white's\s+(?:plan|primary|main|goal|key|long)|as\s+white[\s:,]|white\s+(?:aims|seeks|focuses|should|tries|typically|can|will|plays|often|may|must|needs?|plans|solidifies|completes|accepts|looks|develops|prepares))/i;

const BLACK_PREFIX =
  /^(?:(?:for\s+)?black[\s:,]|black's\s+(?:plan|primary|main|goal|key|long)|as\s+black[\s:,]|black\s+(?:aims|seeks|focuses|should|tries|typically|can|will|plays|often|may|must|needs?|plans|works|challenges|develops|looks|frequently|sacrifices))/i;

// Matches the label portion to strip from the display text
const STRIP_PREFIX =
  /^(?:(?:for\s+)?(?:white|black)[\s:,]+(?:the\s+plan\s+is\s+to\s+)?|(?:white|black)'s\s+plan(?:\s+is)?\s*[:.]?\s*|as\s+(?:white|black)[\s:,]+)/i;

function capitaliseFirst(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Which side a plan is for, and its text with the side label taken off. */
export function classifyPlan(plan: string): { side: PlanSide; text: string } {
  const trimmed = plan.trim();
  const strip = (s: string) => capitaliseFirst(s.replace(STRIP_PREFIX, '').replace(/^[,:\s]+/, ''));
  if (WHITE_PREFIX.test(trimmed)) return { side: 'white', text: strip(trimmed) };
  if (BLACK_PREFIX.test(trimmed)) return { side: 'black', text: strip(trimmed) };
  return { side: 'general', text: capitaliseFirst(trimmed) };
}

export type ReferenceStatus = 'now' | 'later' | 'on-board' | 'invalid';

export interface PlanArrow {
  from: string;
  to: string;
  /** Only possible once the plan's earlier moves are made. */
  later: boolean;
}

export interface PlanReference {
  /** Exactly as it appears in the plan text. */
  text: string;
  kind: 'move' | 'route' | 'square' | 'piece';
  status: ReferenceStatus;
  arrows: PlanArrow[];
  /**
   * The plan's earlier moves this one follows: ones it needs ("g3" before
   * "Bg2"), the capture it answers, or ones the text puts first ("...Nc6
   * followed by ...d6"). Drawn fainter, before the reference's own arrows.
   */
  before: PlanArrow[];
  highlight: string[];
  rings: string[];
  /** Plain English, for the caption under the diagram. */
  description: string;
  /** Why an invalid reference failed, for the content review. */
  reason?: string;
}

export type PlanSegment = string | PlanReference;

export interface ParsedPlan {
  side: PlanSide;
  text: string;
  segments: PlanSegment[];
}

const SQ = '[a-h][1-8]';
/** A later leg of a route: a square, or a move written out ("Nxe4"). */
const ROUTE_STEP = `(?:[KQRBN][a-h]?[1-8]?x?)?${SQ}`;
const TOKEN = new RegExp(
  '(?<![A-Za-z0-9])(?:' +
    [
      `(?<fianchetto>[Ff]ianchetto(?:e[sd]|ing|s)?)`,
      `(?<castleWord>(?:(?:[Kk]ing|[Qq]ueen)-?side\\s+|(?:[Ll]ong|[Ss]hort)\\s+)?[Cc]astl(?:es|e|ing)(?:\\s+(?:on\\s+the\\s+)?(?:king|queen)-?side|\\s+(?:short|long))?)`,
      `(?<fileRook>[a-h])-rook`,
      // "the knight from f6 to d7 and then to b6 or c5": a route in words.
      `(?<=\\b(?:[Kk]night|[Bb]ishop|[Rr]ook|[Qq]ueen|[Kk]ing|[Pp]awn)\\s+from\\s+)(?<prose>${SQ}\\s+to\\s+${SQ}(?:,?\\s+(?:and\\s+)?then\\s+to\\s+${SQ})*(?:\\s+or\\s+${SQ})?)`,
      `(?<breakSq>${SQ})[- ]pawn[- ](?:break|push|advance|lever|thrust|storm)s?(?![A-Za-z])`,
      `(?<pieceSq>${SQ})[- ](?<pieceName>bishop|knight|rook|queen|king|pawn)(?![A-Za-z])`,
      `(?<square>${SQ})[- ](?:squares?|outposts?)(?![A-Za-z])`,
      `(?<route>(?:\\.\\.\\.)?[KQRBN]?[a-h]?[1-8]?${SQ}(?:-${ROUTE_STEP})+)`,
      `(?<castle>(?:\\.\\.\\.)?(?:O-O-O|O-O|0-0-0|0-0))`,
      `(?<move>(?:\\.\\.\\.)?(?:[KQRBN][a-h]?[1-8]?x?${SQ}|[a-h]x${SQ}|${SQ})(?:=[QRBN])?[+#]?)`,
    ].join('|') +
    ')(?![A-Za-z0-9])',
  'g'
);

/** Words before a bare square that make it a place, not a pawn move. */
const SQUARE_CONTEXT =
  /(?:\be\.g\.,?|\b(?:on|onto|at|of|the|to|from|into|towards?|via|against|control(?:s|ling)?|occup(?:y|ies|ying)|attack(?:s|ing)?|target(?:s|ing)?|pressur(?:e|es|ing)|undermin(?:e|es|ing)|blockad(?:e|es|ing)|support(?:s|ing)?|weaken(?:s|ing)?|exploit(?:s|ing)?))\s+\(?$/i;

/**
 * A square a piece is sent to, in the same clause: "move it to a safe square
 * such as the d6-square". What already controls it says nothing about that.
 */
const NOT_SENT = String.raw`(?:(?!\b(?:control|pressur|attack|target|undermin|blockad|weaken|exploit|support))[^,;.:])*`;
const SENT_TO = new RegExp(
  String.raw`\b(?:move[sd]?|moving|retreat(?:s|ed|ing)?|bring(?:s|ing)?|brought|put(?:s|ting)?|place[sd]?|placing|reroute[sd]?|rerouting|redeploy(?:s|ed|ing)?|transfer(?:s|red|ring)?|head(?:s|ed|ing)?|go(?:es|ing)?|jump(?:s|ed|ing)?|drop(?:s|ped|ping)?)\b` +
    `${NOT_SENT}?\\bto\\b${NOT_SENT}$`,
  'i'
);

/** A side named just before a move, in the same clause: "after White plays c4". */
const NAMED_SIDE =
  /\b(white|black)\s+(?:(?:often|usually|typically|can|may|might|will|then|later)\s+)?(?:plays?|playing|push(?:es)?|castles?|answers?|repl(?:y|ies)|responds?|captures?|takes?|recaptures?)\s+(?:with\s+)?$/i;

/** "Black castles", "White can castle": the side just before a castling word. */
const CASTLING_SIDE =
  /\b(white|black)\s+(?:(?:often|usually|typically|can|may|might|will|then|later|must|should)\s+)?$/i;

/** Castling a plan stops, rather than makes: "can't castle", "from castling". */
const CASTLING_DENIED =
  /\b(?:can(?:not|'t|’t)|unable\s+to|from|prevent(?:s|ing)?|stop(?:s|ping)?|before\s+(?:white|black|the\s+opponent)\s+can|without)\s+$/i;

/** What separates items of a list: ", ", " and ", " or ", ", and ". */
const LIST_GAP = /^\s*(?:,|\/|and|or|,\s*(?:and|or))\s*$/;

/** What puts one move after another in the text: "...Nc6 followed by ...d6". */
const FOLLOWS = /^\s*,?\s*(?:(?:and\s+)?then|followed\s+by|before)\s+$/i;

/** A move number just before a token: "6.", "12...". */
const MOVE_NUMBER = /\b\d+\.(?:\.\.)?\s*$/;

const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};
const PIECE_BY_NAME: Record<string, PieceSymbol> = {
  pawn: 'p',
  knight: 'n',
  bishop: 'b',
  rook: 'r',
  queen: 'q',
  king: 'k',
};
const COLOUR_NAME: Record<Color, string> = { w: 'White', b: 'Black' };

type Step = string | { from: string; to: string };

/** An accepted move of the plan, as a later one may need to show it. */
interface LeadIn {
  text: string;
  arrows: PlanArrow[];
}

/** "g3", "g3 and Bg2", "c4, g3 and Bg2". */
function listOf(items: string[]): string {
  return items.length < 2
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Gives a reference the moves it follows, and says so in its caption. */
function withLeadIn<T extends PlanReference>(ref: T, leads: LeadIn[]): T {
  if (!leads.length) return ref;
  const description = ref.description.replace(/, once the earlier moves are made$/, '');
  return {
    ...ref,
    before: leads.flatMap((l) => l.arrows),
    description: `${description}, after ${listOf(leads.map((l) => l.text))}`,
  };
}

/** Which wing a fianchetto is on, from the words around it, or null if unsaid. */
function fianchettoWing(colour: Color, before: string, after: string): 'g' | 'b' | null {
  const near = after.split(/[,.;:]|\s(?:and|then|while|but)\s/)[0].slice(0, 40);
  const lead =
    before
      .split(/[,.;:]/)
      .pop()
      ?.slice(-24) ?? '';
  for (const text of [near, lead]) {
    const wings = new Set<'g' | 'b'>();
    if (/\bking(?:'s|side|-side)/i.test(text)) wings.add('g');
    if (/\bqueen(?:'s|side|-side)/i.test(text)) wings.add('b');
    const shade = /\b(light|dark)-squared/i.exec(text)?.[1]?.toLowerCase();
    // White's king's bishop is light-squared, Black's is dark-squared.
    if (shade) wings.add((shade === 'light') === (colour === 'w') ? 'g' : 'b');
    for (const m of text.matchAll(/(?:\bB|\bto\s+)([bg])([27])\b/g)) {
      if (m[2] === (colour === 'w' ? '2' : '7')) wings.add(m[1] as 'g' | 'b');
    }
    if (wings.size > 1) return null;
    if (wings.size === 1) return [...wings][0];
  }
  return null;
}

/** A board with `colour` to move, or null if the position won't allow it. */
function boardFor(fen: string, colour: Color): Chess | null {
  try {
    const board = new Chess(fen);
    if (board.turn() === colour) return board;
    try {
      board.setTurn(colour);
      return board;
    } catch {
      // The side to move is in check, so a null move is refused. Hand the move
      // over in the FEN instead: the other side's plans still need checking.
      const fields = fen.split(' ');
      fields[1] = colour;
      fields[3] = '-';
      return new Chess(fields.join(' '), { skipValidation: true });
    }
  } catch {
    return null;
  }
}

function tryMove(board: Chess | null, move: string | { from: string; to: string }): Move | null {
  if (!board) return null;
  try {
    return board.move(move as string);
  } catch {
    return null;
  }
}

/** Hands the move back to `colour`, so the plan's next step is theirs too. */
function keepTurn(board: Chess, colour: Color): void {
  try {
    if (board.turn() !== colour) board.setTurn(colour);
  } catch {
    // Left as is: the plan's next step will fail its check.
  }
}

function invalid(text: string, kind: PlanReference['kind'], reason: string): PlanReference {
  return {
    text,
    kind,
    status: 'invalid',
    arrows: [],
    before: [],
    highlight: [],
    rings: [],
    description: '',
    reason,
  };
}

/** SAN without check marks, with 0-0 written as O-O. */
function normaliseSan(san: string): string {
  return san
    .replace(/^\.\.\./, '')
    .replace(/0/g, 'O')
    .replace(/[+#]$/, '');
}

/** The square and piece a SAN move names, for "is it already there?". */
function sanTarget(san: string): { square: Square; piece: PieceSymbol } | null {
  const m = /([KQRBN])?[a-h]?[1-8]?x?([a-h][1-8])(?:=[QRBN])?$/.exec(san);
  if (!m) return null;
  return { square: m[2] as Square, piece: (m[1]?.toLowerCase() ?? 'p') as PieceSymbol };
}

class PlanReader {
  private sims = new Map<Color, Chess | null>();
  private readonly fen: string;
  private readonly side: PlanSide;
  private readonly base: Chess;

  constructor(fen: string, side: PlanSide) {
    this.fen = fen;
    this.side = side;
    this.base = new Chess(fen);
  }

  /** The board just after the last accepted move, before the turn was handed back. */
  private lastMove: { board: Chess; colour: Color } | null = null;

  /** Each side's accepted moves so far, in the plan's order. */
  private played = new Map<Color, (LeadIn & { steps: Step[] })[]>();

  /** Who makes each accepted reference, and what it already follows. */
  private made = new Map<PlanReference, { colour: Color; leads: LeadIn[] }>();

  colourOf(ref: PlanReference): Color | null {
    return this.made.get(ref)?.colour ?? null;
  }

  leadsOf(ref: PlanReference): LeadIn[] {
    return this.made.get(ref)?.leads ?? [];
  }

  /** Records an accepted reference, so later ones can show it as a lead-in. */
  private remember(
    ref: PlanReference,
    colour: Color,
    leads: LeadIn[] = [],
    label = ref.text
  ): PlanReference {
    const result = withLeadIn(ref, leads);
    this.made.set(result, { colour, leads });
    const list = this.played.get(colour) ?? [];
    list.push({
      text: label,
      arrows: ref.arrows,
      steps: ref.arrows.map(({ from, to }) => ({ from, to })),
    });
    this.played.set(colour, list);
    return result;
  }

  /** The same reference, following other moves: "...d6" after "...Nc6 followed by". */
  follow(ref: PlanReference, leads: LeadIn[]): PlanReference {
    const colour = this.colourOf(ref);
    if (!colour || !leads.length) return ref;
    const result = withLeadIn(ref, leads);
    this.made.set(result, { colour, leads });
    return result;
  }

  /** The position once the given earlier moves are played, `colour` to move. */
  private boardAfter(colour: Color, earlier: { steps: Step[] }[]): Chess | null {
    const board = boardFor(this.fen, colour);
    if (!board) return null;
    for (const entry of earlier) {
      for (const step of entry.steps) {
        if (!tryMove(board, step)) break;
        keepTurn(board, colour);
        if (board.turn() !== colour) board.undo();
      }
    }
    return board;
  }

  /** Whether `move` can be played once the given earlier moves are. */
  private playableAfter(colour: Color, earlier: { steps: Step[] }[], move: Step): boolean {
    return tryMove(this.boardAfter(colour, earlier), move) !== null;
  }

  /** Whether one side could make `san`, now or after the plan's moves so far. */
  private couldPlay(colour: Color, san: string): boolean {
    const sim = this.sim(colour);
    return Boolean(
      tryMove(boardFor(this.fen, colour), san) ||
      (sim && tryMove(new Chess(sim.fen()), san)) ||
      (sim && this.afterOneQuietMove(new Chess(sim.fen()), colour, san))
    );
  }

  /** The side a word-only reference is for: the side named, then the plan's. */
  private wordColour(named: Color | null): Color | null {
    return named ?? (this.side === 'white' ? 'w' : this.side === 'black' ? 'b' : null);
  }

  /**
   * "Castle", "castle kingside", "queenside castling": the castling move. With
   * no wing said, the one castling that can happen; null when both can, or
   * neither, or when the word isn't a move ("castling rights"), so the text
   * stays plain rather than counting as a failed reference.
   */
  castling(
    text: string,
    before: string,
    after: string,
    named: Color | null,
    sequence: Color | null = null
  ): PlanReference | null {
    const side = CASTLING_SIDE.exec(before)?.[1]?.toLowerCase();
    const colour = this.wordColour(side === 'white' ? 'w' : side === 'black' ? 'b' : named);
    if (
      !colour ||
      CASTLING_DENIED.test(before) ||
      /^\s+rights?\b/i.test(after) ||
      /\bopposite(?:-side)?\s+$/i.test(before) ||
      // "castle early with 0-0": the notation is the link.
      /^[^.;]*?(?:O-O|0-0)/.test(after)
    ) {
      return null;
    }
    let san: 'O-O' | 'O-O-O' | null = /king|short/i.test(text)
      ? 'O-O'
      : /queen|long/i.test(text)
        ? 'O-O-O'
        : null;
    if (!san) {
      const open = (['O-O', 'O-O-O'] as const).filter((m) => this.couldPlay(colour, m));
      if (open.length !== 1) return null;
      san = open[0];
    }
    // Remembered for "the f-rook", but kept off the running board: prose that
    // says "castle, then f4" skips the move that unpins f2 ("...Qb6" pins it
    // to a king on g1), and would fail a move it means.
    const sim = this.sim(colour);
    const kept = { sim: sim && new Chess(sim.fen()), lastMove: this.lastMove };
    const ref = this.move(san, { named: colour, label: san, sequence });
    this.sims.set(colour, kept.sim);
    this.lastMove = kept.lastMove;
    if (ref.status === 'invalid') return null;
    const result = { ...ref, text };
    const made = this.made.get(ref);
    if (made) this.made.set(result, made);
    return result;
  }

  /**
   * "The f-rook": the side's rook on that file, or the one the plan's earlier
   * moves put there (castling puts the h-rook on f1). Null when there is none,
   * so the text stays plain.
   */
  fileRook(text: string, file: string, named: Color | null): PlanReference | null {
    const colour = this.wordColour(named);
    if (!colour) return null;
    const rooksOn = (board: Chess | null) =>
      board
        ? ['1', '2', '3', '4', '5', '6', '7', '8']
            .map((rank) => `${file}${rank}` as Square)
            .filter((sq) => {
              const p = board.get(sq);
              return p?.type === 'r' && p.color === colour;
            })
        : [];
    const now = rooksOn(this.base);
    if (now.length === 1) {
      return {
        text,
        kind: 'piece',
        status: 'on-board',
        arrows: [],
        before: [],
        highlight: [],
        rings: now,
        description: `The ${COLOUR_NAME[colour]} rook on ${now[0]}`,
      };
    }
    if (now.length) return null;
    const earlier = this.played.get(colour) ?? [];
    const after = this.boardAfter(colour, earlier);
    const later = rooksOn(after);
    if (later.length !== 1) return null;
    // The rook that moved there, so the diagram shows it going, not an empty square.
    const from = this.base
      .board()
      .flat()
      .find(
        (p) => p?.type === 'r' && p.color === colour && after?.get(p.square)?.type !== 'r'
      )?.square;
    const leads = earlier
      .filter(
        (_, i) =>
          !rooksOn(
            this.boardAfter(
              colour,
              earlier.filter((__, j) => j !== i)
            )
          ).length
      )
      // Castling's king arrow would lie on top of the rook's: the caption names it instead.
      .map(({ text: t, arrows }) => ({
        text: t,
        arrows: arrows.filter((a) => !from || a.from[1] !== from[1] || a.to[1] !== from[1]),
      }));
    return withLeadIn(
      {
        text,
        kind: 'piece',
        status: 'later',
        arrows: from ? [{ from, to: later[0], later: true }] : [],
        before: [],
        highlight: [],
        rings: from ? [] : later,
        description: `The ${COLOUR_NAME[colour]} rook on ${later[0]}`,
      },
      leads
    );
  }

  /**
   * The earlier moves a move only possible later depends on: each one that,
   * left out, leaves it unplayable. When none is needed on its own (either of
   * two would do), none: naming them all would claim a sequence the plan
   * never set out.
   */
  private leadIn(colour: Color, move: Step): LeadIn[] {
    const earlier = this.played.get(colour) ?? [];
    if (!earlier.length || !this.playableAfter(colour, earlier, move)) return [];
    const needed = earlier.filter(
      (_, i) =>
        !this.playableAfter(
          colour,
          earlier.filter((__, j) => j !== i),
          move
        )
    );
    return needed.map(({ text, arrows }) => ({ text, arrows }));
  }

  /**
   * "Fianchetto the king's bishop": the knight's-pawn up one and the bishop
   * onto the long diagonal, or the bishop already there. Null when the wing
   * isn't said or the fianchetto can't happen, so the word stays plain text
   * rather than counting as a failed reference.
   */
  fianchetto(text: string, before: string, after: string): PlanReference | null {
    const colour: Color | null = this.side === 'white' ? 'w' : this.side === 'black' ? 'b' : null;
    if (!colour) return null;
    const home = colour === 'w' ? '1' : '8';
    const [pawnRank, upRank] = colour === 'w' ? ['2', '3'] : ['7', '6'];
    const board = this.sim(colour);
    if (!board) return null;
    const ownBishop = (sq: string) => {
      const p = board.get(sq as Square);
      return p?.type === 'b' && p.color === colour;
    };

    let wing = fianchettoWing(colour, before, after);
    if (!wing && /ed$/i.test(text)) {
      // "the fianchettoed bishop": the one already there, if only one is.
      const there = (['g', 'b'] as const).filter((f) => ownBishop(`${f}${pawnRank}`));
      if (there.length === 1) wing = there[0];
    } else if (!wing) {
      // "complete the fianchetto": the one whose pawn has gone up and whose
      // bishop is still at home, if only one has.
      const begun = (['g', 'b'] as const).filter((f) => {
        const pawn = board.get(`${f}${upRank}` as Square);
        return (
          pawn?.type === 'p' &&
          pawn.color === colour &&
          !board.get(`${f}${pawnRank}` as Square) &&
          ownBishop(`${f === 'g' ? 'f' : 'c'}${home}`)
        );
      });
      if (begun.length === 1) wing = begun[0];
    }
    if (!wing) return null;

    const target = `${wing}${pawnRank}`;
    if (ownBishop(target)) {
      return {
        text,
        kind: 'piece',
        status: 'on-board',
        arrows: [],
        before: [],
        highlight: [],
        rings: [target],
        description: `The ${COLOUR_NAME[colour]} bishop fianchettoed on ${target}`,
      };
    }
    const bishopFrom = `${wing === 'g' ? 'f' : 'c'}${home}`;
    if (!ownBishop(bishopFrom)) return null;

    const trial = new Chess(board.fen());
    const steps: { from: string; to: string }[] = [];
    const pawn = trial.get(target as Square);
    if (pawn?.type === 'p' && pawn.color === colour)
      steps.push({ from: target, to: `${wing}${upRank}` });
    steps.push({ from: bishopFrom, to: target });
    for (const step of steps) {
      if (!tryMove(trial, step)) return null;
      keepTurn(trial, colour);
      if (trial.turn() !== colour) return null;
    }

    const arrows = steps.map((step, i) => ({
      ...step,
      later: i > 0 || tryMove(boardFor(this.fen, colour), step) === null,
    }));
    for (const step of steps) this.advance(colour, step);
    const legs = arrows.map((a, i) =>
      i === arrows.length - 1
        ? `bishop from ${a.from} to ${a.to}`
        : `pawn from ${a.from} to ${a.to}`
    );
    return this.remember(
      {
        text,
        kind: 'route',
        status: arrows[0].later ? 'later' : 'now',
        arrows,
        before: [],
        highlight: [],
        rings: [],
        description: `${COLOUR_NAME[colour]} ${legs.join(', then ')}`,
      },
      colour
    );
  }

  /**
   * Who could be making this move: the dots say Black, then a side named just
   * before it ("after White plays c4"), then the plan's label.
   */
  colours(dots: boolean, named: Color | null = null): Color[] {
    if (dots) return ['b'];
    if (named) return [named];
    if (this.side === 'black') return ['b'];
    if (this.side === 'white') return ['w'];
    const turn = this.base.turn();
    return [turn, turn === 'w' ? 'b' : 'w'];
  }

  private sim(colour: Color): Chess | null {
    if (!this.sims.has(colour)) this.sims.set(colour, boardFor(this.fen, colour));
    return this.sims.get(colour) ?? null;
  }

  /** Plays an accepted step on the plan's running board for that side. */
  private advance(colour: Color, move: string | { from: string; to: string }): void {
    const sim = this.sim(colour);
    if (!sim || !tryMove(sim, move)) return;
    this.lastMove = { board: new Chess(sim.fen()), colour };
    keepTurn(sim, colour);
    // The move gave check, so the turn can't come back: drop it rather than
    // leave the running board with the wrong side to move.
    if (sim.turn() !== colour) sim.undo();
  }

  /**
   * Now, later, or null: one step for one side. `running` reads it on the
   * plan's board first, for a move the text puts after earlier ones ("Be3
   * followed by Qd2 and Bh6": the bishop goes to h6 from e3, not c1).
   * `exact` skips the guess at an unsaid move first: a numbered line lists
   * every move, and the search for one is most of the parse time.
   */
  private step(
    colour: Color,
    move: string | { from: string; to: string },
    running = false,
    exact = false
  ): { move: Move; later: boolean } | null {
    const sim = running ? this.sim(colour) : null;
    const onRunning = sim ? tryMove(new Chess(sim.fen()), move) : null;
    if (onRunning) {
      const atStart = tryMove(boardFor(this.fen, colour), move);
      this.advance(colour, move);
      const same = atStart?.from === onRunning.from && atStart?.to === onRunning.to;
      return { move: onRunning, later: !same };
    }
    const now = tryMove(boardFor(this.fen, colour), move);
    if (now) {
      this.advance(colour, move);
      return { move: now, later: false };
    }
    const simCopy = this.sim(colour);
    const later = simCopy ? tryMove(new Chess(simCopy.fen()), move) : null;
    if (later) {
      this.advance(colour, move);
      return { move: later, later: true };
    }
    if (exact) return null;
    const fresh = boardFor(this.fen, colour);
    // Until the plan has moved its board, the two searches are the same one.
    const same = simCopy && fresh && simCopy.fen() === fresh.fen();
    const prepared =
      (simCopy && this.afterOneQuietMove(simCopy, colour, move)) ||
      (fresh && !same && this.afterOneQuietMove(fresh, colour, move));
    if (prepared) {
      this.advance(colour, move);
      return { move: prepared, later: true };
    }
    return null;
  }

  /**
   * Plans often leave a preparatory move unsaid ("Bg2" before g3). Accepts a
   * move that becomes possible after any one move by the same side, as long
   * as that move wasn't by the piece itself, so the arrow starts where the
   * piece really stands. Castling is tried first: "Re1" with the king still on
   * e1 means O-O then the f1-rook, not a king step and the h1-rook.
   */
  private afterOneQuietMove(
    from: Chess,
    colour: Color,
    move: string | { from: string; to: string }
  ): Move | null {
    const preps = from.moves({ verbose: true });
    preps.sort((a, b) => Number(b.san.startsWith('O-O')) - Number(a.san.startsWith('O-O')));
    for (const prep of preps) {
      const board = new Chess(from.fen());
      board.move(prep);
      keepTurn(board, colour);
      if (board.turn() !== colour) continue;
      const result = tryMove(board, move);
      if (result && result.from !== prep.to) return result;
    }
    return null;
  }

  /**
   * The other side's answer straight after an accepted move, as in an exchange
   * written out ("Bxc3 bxc3", "4.Bxf6 Qxf6").
   */
  private reply(san: string): { move: Move; colour: Color } | null {
    if (!this.lastMove) return null;
    const board = new Chess(this.lastMove.board.fen());
    const move = tryMove(board, san);
    if (!move) return null;
    this.lastMove = { board, colour: move.color };
    return { move, colour: move.color };
  }

  move(
    text: string,
    opts: {
      named?: Color | null;
      reply?: boolean;
      sequence?: Color | null;
      /** How a later lead-in names this move: "O-O" for "castle". */
      label?: string;
      /** Part of a numbered line: no unsaid move is guessed in between. */
      exact?: boolean;
    } = {}
  ): PlanReference {
    const san = normaliseSan(text);
    const answer = opts.reply ? this.reply(san) : null;
    const colours = answer ? [answer.colour] : this.colours(text.startsWith('...'), opts.named);
    for (const colour of colours) {
      const result = answer
        ? { move: answer.move, later: true }
        : this.step(colour, san, colour === opts.sequence, opts.exact);
      if (!result) continue;
      const { move, later } = result;
      const description = move.san.startsWith('O-O')
        ? `${COLOUR_NAME[colour]} castles ${move.san === 'O-O-O' ? 'queenside' : 'kingside'}`
        : `${COLOUR_NAME[colour]} ${PIECE_NAMES[move.piece]} from ${move.from} to ${move.to}`;
      const leads = later && !answer ? this.leadIn(colour, san) : [];
      return this.remember(
        {
          text,
          kind: 'move',
          status: later ? 'later' : 'now',
          arrows: [{ from: move.from, to: move.to, later }],
          before: [],
          highlight: [],
          rings: [],
          description: later ? `${description}, once the earlier moves are made` : description,
        },
        colour,
        leads,
        opts.label
      );
    }
    const target = sanTarget(san);
    const there = target && this.base.get(target.square);
    if (target && there && there.type === target.piece) {
      return {
        text,
        kind: 'piece',
        status: 'on-board',
        arrows: [],
        before: [],
        highlight: [],
        rings: [target.square],
        description: `The ${COLOUR_NAME[there.color]} ${PIECE_NAMES[there.type]} on ${target.square}`,
      };
    }
    const ambiguous = this.ambiguity(colours, san);
    if (ambiguous) return invalid(text, 'move', ambiguous);
    return invalid(
      text,
      'move',
      `No piece can play ${san} here, now or after the plan's earlier moves`
    );
  }

  /** "Ne7" when two knights can reach e7: a notation slip, not a bad plan. */
  ambiguity(colours: Color[], san: string): string | null {
    const target = sanTarget(san);
    if (!target || /^[KQRBN][a-h1-8]x?[a-h][1-8]/.test(san)) return null;
    for (const colour of colours) {
      const board = boardFor(this.fen, colour);
      if (!board) continue;
      const from = board
        .moves({ verbose: true })
        .filter((m) => m.to === target.square && m.piece === target.piece)
        .map((m) => m.from);
      if (from.length > 1) {
        return `${san} is ambiguous: the ${PIECE_NAMES[target.piece]}s on ${from.join(' and ')} can both go there`;
      }
    }
    return null;
  }

  route(text: string, named: Color | null = null): PlanReference {
    const dots = text.startsWith('...');
    const [first, ...rest] = text.replace(/^\.\.\./, '').split('-');
    for (const colour of this.colours(dots, named)) {
      const arrows = this.routeFor(colour, first, rest);
      if (!arrows) continue;
      const leads = arrows[0].later
        ? this.leadIn(colour, { from: arrows[0].from, to: arrows[0].to })
        : [];
      const chained = arrows.every((a, i) => i === 0 || a.from === arrows[i - 1].to);
      const piece = this.pieceName(arrows[0].from, colour, first);
      const description = chained
        ? `${capitaliseFirst(piece)} from ${arrows[0].from} to ${arrows.map((a) => a.to).join(', then ')}`
        : capitaliseFirst(arrows.map((a) => `${piece} from ${a.from} to ${a.to}`).join(', then '));
      return this.remember(
        {
          text,
          kind: 'route',
          status: arrows[0].later ? 'later' : 'now',
          arrows,
          before: [],
          highlight: [],
          rings: [],
          description,
        },
        colour,
        leads
      );
    }
    // "the e4-d4 centre": not a route, but pieces already standing together.
    const squares = [first, ...rest].map((leg) => leg.slice(-2)) as Square[];
    const pieces = squares.map((sq) => this.base.get(sq));
    const owner = pieces[0]?.color;
    if (owner && pieces.every((p) => p && p.color === owner)) {
      return {
        text,
        kind: 'piece',
        status: 'on-board',
        arrows: [],
        before: [],
        highlight: [],
        rings: squares,
        description: `The ${COLOUR_NAME[owner]} pieces on ${squares.join(' and ')}`,
      };
    }
    const ambiguous = /^[KQRBN]/.test(first) && this.ambiguity(this.colours(dots, named), first);
    return invalid(text, 'route', ambiguous || `One step of ${text} can't be played here`);
  }

  /**
   * "the knight from f6 to d7 and then to b6 or c5": checked as the route
   * Nf6-d7-b6 is, for a piece of the named kind on the first square. A
   * closing "or" is a second last step, from the same square as the first.
   */
  prose(text: string, name: string, named: Color | null): PlanReference | null {
    const squares = text.match(/[a-h][1-8]/g) as Square[];
    const branch = /\sor\s+[a-h][1-8]$/.test(text) ? squares.pop()! : null;
    const there = this.base.get(squares[0]);
    const colour = this.wordColour(named) ?? there?.color;
    if (!there || there.color !== colour || there.type !== PIECE_BY_NAME[name.toLowerCase()])
      return null;
    const first = `${there.type === 'p' ? '' : there.type.toUpperCase()}${squares[0]}`;
    let alternative: PlanArrow | null = null;
    if (branch) {
      // Checked first and then forgotten, so the main route plays on the plan's board.
      const sims = new Map([...this.sims].map(([c, b]) => [c, b && new Chess(b.fen())]));
      const lastMove = this.lastMove;
      alternative =
        this.routeFor(colour, first, [...squares.slice(1, -1), branch])?.slice(-1)[0] ?? null;
      this.sims = sims;
      this.lastMove = lastMove;
      if (!alternative) return null;
    }
    const arrows = this.routeFor(colour, first, squares.slice(1));
    if (!arrows) return null;
    if (alternative) arrows.push(alternative);
    const leads = arrows[0].later
      ? this.leadIn(colour, { from: arrows[0].from, to: arrows[0].to })
      : [];
    const ends = squares.slice(1).join(', then ') + (branch ? ` or ${branch}` : '');
    return this.remember(
      {
        text,
        kind: 'route',
        status: arrows[0].later ? 'later' : 'now',
        arrows,
        before: [],
        highlight: [],
        rings: [],
        description: `${capitaliseFirst(PIECE_NAMES[there.type])} from ${squares[0]} to ${ends}`,
      },
      colour,
      leads
    );
  }

  private pieceName(from: string, colour: Color, first: string): string {
    const letter = /^[KQRBN]/.exec(first)?.[0];
    if (letter) return PIECE_NAMES[letter.toLowerCase() as PieceSymbol];
    const there = this.base.get(from as Square);
    return there && there.color === colour ? PIECE_NAMES[there.type] : 'pawn';
  }

  private routeFor(colour: Color, first: string, rest: string[]): PlanArrow[] | null {
    const arrows: PlanArrow[] = [];
    const startSquare = first.slice(-2) as Square;
    const there = this.base.get(startSquare);
    const letter = /^[KQRBN]/.exec(first)?.[0]?.toLowerCase();
    const startsOnPiece = there && there.color === colour && (!letter || there.type === letter);

    if (startsOnPiece) {
      // "d3-d4", "Nf3-d2-f1": the piece is already on the first square.
      let from: string = startSquare;
      for (const leg of rest) {
        const to = leg.slice(-2);
        const step = this.step(colour, leg.length > 2 ? leg : { from, to });
        if (!step) return null;
        arrows.push({ from: leg.length > 2 ? step.move.from : from, to, later: step.later });
        from = to;
      }
      return arrows;
    }

    if (letter) {
      // "Nbd2-f1-g3": the first leg is a move, the rest follow the piece.
      const step = this.step(colour, first);
      if (!step) return null;
      arrows.push({ from: step.move.from, to: step.move.to, later: step.later });
      let from: string = step.move.to;
      for (const leg of rest) {
        const to = leg.slice(-2);
        const next = this.step(colour, leg.length > 2 ? leg : { from, to });
        if (!next) return null;
        arrows.push({ from: leg.length > 2 ? next.move.from : from, to, later: true });
        from = to;
      }
      return arrows;
    }

    // "a3-b4", "b4-b5": nothing of ours on the first square, so each square is
    // a move of its own.
    for (const square of [first, ...rest]) {
      const step = this.step(colour, square);
      if (!step) return null;
      arrows.push({ from: step.move.from, to: step.move.to, later: step.later });
    }
    return arrows;
  }

  square(text: string, square: Square, sent = false): PlanReference {
    const colour: Color | null = this.side === 'white' ? 'w' : this.side === 'black' ? 'b' : null;
    const rings = colour && !sent ? this.base.attackers(square, colour) : [];
    return {
      text,
      kind: 'square',
      status: 'now',
      arrows: [],
      before: [],
      highlight: [square],
      rings,
      description: rings.length
        ? `The ${square} square, and the ${COLOUR_NAME[colour as Color]} pieces that already control it`
        : `The ${square} square`,
    };
  }

  piece(text: string, square: Square, name: string): PlanReference {
    const there = this.base.get(square);
    const type = PIECE_BY_NAME[name.toLowerCase()];
    if (!there || there.type !== type) {
      // "the g2-bishop" before the bishop gets there: show where it is going.
      const san = type === 'p' ? square : `${type.toUpperCase()}${square}`;
      const turn = this.base.turn();
      const colours = this.colours(false);
      if (colours.length === 1) colours.push(colours[0] === 'w' ? 'b' : 'w');
      for (const colour of colours.length ? colours : [turn]) {
        const step = this.step(colour, san);
        if (!step) continue;
        return {
          text,
          kind: 'piece',
          status: 'later',
          arrows: [{ from: step.move.from, to: step.move.to, later: true }],
          before: [],
          highlight: [square],
          rings: [],
          description: `The ${COLOUR_NAME[colour]} ${PIECE_NAMES[type]}, once it reaches ${square}`,
        };
      }
      return invalid(
        text,
        'piece',
        `There is no ${name.toLowerCase()} on ${square}, or on its way`
      );
    }
    return {
      text,
      kind: 'piece',
      status: 'on-board',
      arrows: [],
      before: [],
      highlight: [],
      rings: [square],
      description: `The ${COLOUR_NAME[there.color]} ${PIECE_NAMES[there.type]} on ${square}`,
    };
  }
}

/** Splits a plan into plain text and the references it names, each checked. */
export function parsePlan(fen: string, plan: string): ParsedPlan {
  const { side, text } = classifyPlan(plan);
  let reader: PlanReader;
  try {
    reader = new PlanReader(fen, side);
  } catch {
    return { side, text, segments: [text] };
  }

  const segments: PlanSegment[] = [];
  let last = 0;
  let previous: PlanReference | null = null;
  let previousEnd = 0;
  let previousInLine = false;
  let previousSequenced = false;
  for (const match of text.matchAll(TOKEN)) {
    const groups = match.groups ?? {};
    const at = match.index ?? 0;
    const before = text.slice(0, at);
    const gap = text.slice(previousEnd, at);
    const after = text.slice(at + match[0].length);
    const named = NAMED_SIDE.exec(before)?.[1]?.toLowerCase();
    const namedColour: Color | null = named === 'white' ? 'w' : named === 'black' ? 'b' : null;
    // "the d4 and d5 squares", "to f4 or g5": a list carries on what it started.
    const inSquareList = previous?.kind === 'square' && LIST_GAP.test(gap);
    const answersPrevious =
      previous !== null &&
      (previous.status === 'now' || previous.status === 'later') &&
      previous.kind === 'move' &&
      /^\s+$/.test(gap);
    // "...Nc6 followed by ...d6", and a list straight after it ("Be3 followed
    // by Qd2 and Bh6"): the text puts these moves one after the other.
    const sequenced: boolean =
      previous !== null &&
      reader.colourOf(previous) !== null &&
      (FOLLOWS.test(gap) || (previousSequenced && LIST_GAP.test(gap)));
    const sequence = sequenced && previous ? reader.colourOf(previous) : null;
    // "6.Rf1 Qxe4+": a move straight after a numbered one carries on its line.
    const inLine: boolean = MOVE_NUMBER.test(before) || (previousInLine && /^\s+$/.test(gap));
    let ref: PlanReference;

    if (groups.fianchetto) {
      const found = reader.fianchetto(match[0], before, after);
      if (!found) continue;
      ref = found;
    } else if (groups.castleWord) {
      const found = reader.castling(match[0], before, after, namedColour, sequence);
      if (!found) continue;
      ref = found;
    } else if (groups.fileRook) {
      const found = reader.fileRook(match[0], groups.fileRook, namedColour);
      if (!found) continue;
      ref = found;
    } else if (groups.prose) {
      // "from f3 to g3 via f1": the route goes somewhere it doesn't name.
      if (/^\s*\(?via\b/i.test(after)) continue;
      const name = /(\w+)\s+from\s+$/.exec(before)![1];
      const found = reader.prose(match[0], name, namedColour);
      if (!found) continue;
      ref = found;
    } else if (groups.breakSq) {
      ref = { ...reader.move(groups.breakSq, { named: namedColour }), text: match[0] };
    } else if (groups.pieceSq) {
      ref = reader.piece(match[0], groups.pieceSq as Square, groups.pieceName);
    } else if (groups.square) {
      ref = reader.square(match[0], groups.square as Square, SENT_TO.test(before));
    } else if (groups.route) {
      // "the a2-g8 diagonal" names a line, which this version leaves as text.
      if (/^[- ]diagonal/i.test(after)) continue;
      ref = reader.route(match[0], namedColour);
    } else if (groups.castle) {
      ref = reader.move(match[0], { named: namedColour, sequence, exact: inLine });
    } else {
      const token = match[0];
      if (/^[a-h][1-8]$/.test(token) && (SQUARE_CONTEXT.test(before) || inSquareList)) {
        ref = reader.square(token, token as Square, SENT_TO.test(before));
      } else {
        ref = reader.move(token, { named: namedColour, sequence, exact: inLine });
        if (ref.status === 'invalid' && answersPrevious) {
          const answer = reader.move(token, { reply: true });
          if (answer.status !== 'invalid')
            ref = reader.follow(answer, [
              ...reader.leadsOf(previous as PlanReference),
              {
                text: (previous as PlanReference).text,
                arrows: (previous as PlanReference).arrows,
              },
            ]);
        }
      }
    }
    if (
      previous &&
      sequence &&
      ref.before.length === 0 &&
      (ref.kind === 'move' || ref.kind === 'route') &&
      ref.status !== 'invalid' &&
      reader.colourOf(ref) === sequence
    ) {
      ref = reader.follow(ref, [
        ...reader.leadsOf(previous),
        { text: previous.text, arrows: previous.arrows },
      ]);
    }
    previous = ref;
    previousEnd = at + match[0].length;
    previousInLine = inLine;
    previousSequenced = sequenced;

    // A numbered move that can't be played is the line's history ("after
    // 4.dxc3"), and so is the rest of its line; ledger.js already checks those
    // against the opening's moves.
    if (inLine && ref.status !== 'now' && ref.status !== 'later') continue;

    if (at > last) segments.push(text.slice(last, at));
    segments.push(ref);
    last = at + match[0].length;
  }
  if (last < text.length) segments.push(text.slice(last));
  return { side, text, segments };
}
