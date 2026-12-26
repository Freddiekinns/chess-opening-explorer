/**
 * The openings the board home page suggests, by the kind of game they lead to.
 * The build replays each line and stops if one has no page, or its name would be
 * missing from the site (vite-plugins/homeBoard.ts).
 */
export type PickColumn = 'white' | 'e4' | 'd4';

/** `label`: what players call it, where the site's own name would not say so. */
type PickLine = [line: string, idea: string, label?: string];

export interface PickKind {
  id: string;
  title: string;
  blurb: string;
  /** The Style filter that lists every opening of this kind, where there is one. */
  style?: string;
  /**
   * Two lines a column: the first is the tile, both can be a surprise. Each has
   * the two sentences shown first when it's on the board; the page's own
   * overview is under Read more.
   */
  lines: Record<PickColumn, [PickLine, PickLine]>;
}

export const PICK_COLUMNS: { id: PickColumn; label: string }[] = [
  { id: 'white', label: 'As White' },
  { id: 'e4', label: 'Against 1.e4' },
  { id: 'd4', label: 'Against 1.d4' },
];

export const PICK_KINDS: PickKind[] = [
  {
    id: 'classical',
    title: 'Classical',
    blurb: 'Take the centre, get your pieces out. Start here.',
    lines: {
      white: [
        [
          'e4 e5 Nf3 Nc6 Bc4',
          "White gets the pieces out quickly and points the bishop at f7, the weak square next to Black's king. It's easy to start with, and strong players still use it.",
        ],
        [
          'd4 d5 c4',
          "White offers the c-pawn to draw Black's d-pawn out of the centre. Black can take it but can't safely keep it, so it's hardly a gambit at all.",
        ],
      ],
      e4: [
        [
          'e4 e5',
          'Black takes an equal share of the centre and lets the queen and bishop out. Expect the Italian, the Ruy Lopez and the Scotch.',
          'Open Game, 1...e5',
        ],
        [
          'e4 e5 Nf3 Nf6',
          'Black attacks the pawn on e4 instead of defending the one on e5. The games are often calm and level, but after 3.Nxe5 play 3...d6 before taking on e4.',
        ],
      ],
      d4: [
        [
          'd4 d5 c4 e6',
          'Black holds d5 with a pawn and develops behind it. The bishop on c8 is shut in for a while, which is the price of a very sound position.',
        ],
        [
          'd4 Nf6 c4 e6 Nc3 Bb4',
          'Black pins the knight on c3 to stop White playing e4. Black is often happy to swap that bishop for the knight and leave White with doubled pawns.',
        ],
      ],
    },
  },
  {
    id: 'solid',
    title: 'Solid',
    blurb: 'Hard to break down. Knowing the plans matters more than memorising moves.',
    style: 'solid',
    lines: {
      white: [
        [
          'd4 d5 Bf4',
          "White brings the bishop out before shutting it in with e3, then builds the same set-up against most replies. There isn't much to memorise.",
          'London System',
        ],
        [
          'e4 e5 Nf3 Nc6 Nc3 Nf6',
          'All four knights come out and neither side is in a hurry. White usually goes on with 4.Bb5, or opens the centre with 4.d4.',
        ],
      ],
      e4: [
        [
          'e4 c6',
          'Black gets ready for ...d5 with the c-pawn, so the bishop on c8 can still get out. White often has more space, but Black has few weaknesses.',
        ],
        [
          'e4 e6',
          "Black gets ready for ...d5 and lets White have more space. The plan is to attack White's centre with ...c5. The bishop on c8 can be hard to free.",
        ],
      ],
      d4: [
        [
          'd4 d5 c4 c6',
          'Black supports d5 with the c-pawn and keeps the bishop on c8 free to come out. Taking on c4 and hanging on to the pawn is often an idea too.',
        ],
        [
          'd4 d6 c4',
          'Black holds back and usually aims for ...e5. White gets more space, and Black gets a position without many weaknesses.',
        ],
      ],
    },
  },
  {
    id: 'sharp',
    title: 'Sharp',
    blurb: "Both kings can be attacked. You'll need to know some moves by heart.",
    style: 'sharp',
    lines: {
      white: [
        [
          'd4 d5 Nc3 Nf6 Bf4',
          'White brings out the knight and bishop early, and both look at c7. Nb5 can be a real threat, and White often castles queenside and attacks.',
        ],
        [
          'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5',
          "White attacks f7 twice on move four. Black's usual answer is 4...d5, which often gives up a pawn for quick development, so both sides need to know what comes next.",
          'Two Knights, 4.Ng5',
        ],
      ],
      e4: [
        [
          'e4 c5',
          "Black fights for d4 with the c-pawn, so the two sides end up with different pawns and different plans. It's popular at every level, and there's a lot to learn.",
        ],
        [
          'e4 d6',
          'Black lets White build a centre and attacks it later, usually with ...Nf6, ...g6 and a bishop on g7. White can go straight for the king, so be ready for that.',
        ],
      ],
      d4: [
        [
          'd4 f5',
          "Black stops White playing e4 and looks for an attack on the kingside. The f-pawn's move also loosens Black's own king.",
        ],
        [
          'd4 Nf6 c4 c5',
          'Black invites White to push past with d5, then plays on the queenside with a bishop on g7. White has more space, and Black has active pieces.',
        ],
      ],
    },
  },
  {
    id: 'counter',
    title: 'Counter-attacking',
    blurb: 'Let the other side take the centre, then attack it.',
    lines: {
      white: [
        [
          'Nf3 d5 c4',
          'White attacks d5 from the side and keeps the central pawns back for now. Black can push past, hold firm or take.',
        ],
        [
          'Nf3 d5 g3',
          'White castles behind a bishop on g2 and often gets ready for e4. You can play the same first moves against almost anything.',
        ],
      ],
      e4: [
        [
          'e4 g6',
          'Black puts a bishop on g7 and lets White take the whole centre. Black then has to break it up, with ...c5, ...d5 or ...e5, before it rolls forward.',
        ],
        [
          'e4 Nf6',
          "Black invites White's pawns to chase the knight round the board. The hope is that they go too far and become targets.",
        ],
      ],
      d4: [
        [
          'd4 Nf6 c4 g6 Nc3 Bg7',
          "Black castles early and lets White take the centre. Then comes ...e5 or ...c5, often with an attack on White's king.",
          "King's Indian Defense",
        ],
        [
          'd4 Nf6 c4 g6 Nc3 d5',
          "Black lets White have a big pawn centre, then attacks it with ...c5 and the bishop on g7. It's active, but it needs some study.",
        ],
      ],
    },
  },
  {
    id: 'gambit',
    title: 'Gambits',
    blurb: "Give up a pawn to get your pieces out faster. Some don't hold up against good defence.",
    style: 'gambit',
    lines: {
      white: [
        [
          'e4 e5 f4',
          "White offers the f-pawn to pull Black's e-pawn out of the centre. White gets quick development and an open file towards f7, but a weaker king.",
        ],
        [
          'e4 e5 Nf3 Nc6 d4 exd4 Bc4',
          'White leaves the pawn on d4 for now and brings out the bishop instead. Black can try to keep it, but White gets quick play against f7.',
        ],
      ],
      e4: [
        [
          'e4 e5 Nf3 Nf6 Nxe5 Nc6',
          'Black gives up a pawn for quick development and a lot of traps. White is clearly better with careful play, so save it for fast games.',
          'Stafford Gambit',
        ],
        [
          'e4 e5 Nf3 d5',
          'Black hits the centre straight away and offers a pawn. It surprises people, but White is better if they take with 3.exd5 and keep calm.',
        ],
      ],
      d4: [
        [
          'd4 Nf6 c4 c5 d5 b5',
          'Black gives up a queenside pawn to open the a- and b-files. The pressure can last into the endgame, which is unusual for a gambit.',
        ],
        [
          'd4 e5',
          'Black gives up a pawn on move one and hopes White walks into a trap. White is much better if they know what to do, so play it for fun.',
        ],
      ],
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
  idea: string;
  label?: string;
}
