/**
 * The openings the board home page suggests, by the kind of game they lead to.
 * The build replays each line and stops if one has no page, or its name would be
 * missing from the site (vite-plugins/homeBoard.ts).
 */
export type PickColumn = 'white' | 'e4' | 'd4';

/** `label`: what players call it, where the site's own name would not say so. Its
 *  page has to answer to it, or the tile seems to have opened something else. */
type PickLine = [line: string, label?: string];

export interface PickKind {
  id: string;
  title: string;
  /** One line beside the board, at every width. */
  blurb: string;
  /** The Style filter that lists every opening of this kind, where there is one. */
  style?: string;
  /** Two lines a column: the first is the tile, both can be a surprise. */
  lines: Record<PickColumn, [PickLine, PickLine]>;
}

export const PICK_COLUMNS: { id: PickColumn; label: string }[] = [
  { id: 'white', label: 'Playing White' },
  { id: 'e4', label: 'Black against e4' },
  { id: 'd4', label: 'Black against d4' },
];

export const PICK_KINDS: PickKind[] = [
  {
    id: 'classical',
    title: 'Classical',
    blurb: 'Take the centre, get your pieces out. Start here.',
    lines: {
      white: [['e4 e5 Nf3 Nc6 Bc4'], ['d4 d5 c4']],
      e4: [['e4 e5'], ['e4 e5 Nf3 Nf6']],
      d4: [['d4 d5 c4 e6'], ['d4 Nf6 c4 e6 Nc3 Bb4']],
    },
  },
  {
    id: 'solid',
    title: 'Solid',
    blurb: 'Hard to break down. Learn plans, not long lines.',
    style: 'solid',
    lines: {
      white: [['d4 d5 Bf4', 'London System'], ['e4 e5 Nf3 Nc6 Nc3 Nf6']],
      e4: [['e4 c6'], ['e4 e6']],
      d4: [['d4 d5 c4 c6'], ['d4 d6 c4']],
    },
  },
  {
    id: 'sharp',
    title: 'Sharp',
    blurb: 'Both kings come under attack. Learn some moves by heart.',
    style: 'sharp',
    lines: {
      white: [['d4 d5 Nc3 Nf6 Bf4'], ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', 'Two Knights, 4.Ng5']],
      e4: [['e4 c5'], ['e4 d6']],
      d4: [['d4 f5'], ['d4 Nf6 c4 c5']],
    },
  },
  {
    id: 'counter',
    title: 'Counter-attacking',
    blurb: 'Let the other side take the centre, then attack it.',
    lines: {
      white: [['Nf3 d5 c4'], ['Nf3 d5 g3']],
      e4: [['e4 g6'], ['e4 Nf6']],
      d4: [['d4 Nf6 c4 g6 Nc3 Bg7', "King's Indian Defense"], ['d4 Nf6 c4 g6 Nc3 d5']],
    },
  },
  {
    id: 'gambit',
    title: 'Gambits',
    blurb: 'Give up a pawn to attack sooner. Some are risky.',
    style: 'gambit',
    lines: {
      white: [['e4 e5 Nc3 Nf6 f4'], ['e4 e5 Nf3 Nc6 d4 exd4 Bc4']],
      e4: [['e4 e5 Nf3 Nf6 Nxe5 Nc6', 'Stafford Gambit'], ['e4 e5 Nf3 d5']],
      d4: [['d4 Nf6 c4 c5 d5 b5'], ['d4 e5']],
    },
  },
];

/** The way up to show a pick: its column says who plays it. */
export const sideOf = (pick: Pick) => (pick.column === 'white' ? 'white' : 'black');

/** A pick with what the build looked up. */
export interface Pick {
  kind: string;
  column: PickColumn;
  sans: string[];
  fen: string;
  name: string;
  eco: string;
  label?: string;
}
