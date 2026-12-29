import { describe, expect, test } from 'vitest';
import { parsePlan, type PlanReference } from '../planReferences';
import { classifyPlan } from '../planSide';

const GIUOCO = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5';
const QGD = 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4';
const LONDON_ALAPIN = 'rnb1kbnr/pp2pppp/1qp5/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq - 2 4';

const refs = (fen: string, plan: string): PlanReference[] =>
  parsePlan(fen, plan).segments.filter((s): s is PlanReference => typeof s !== 'string');

const only = (fen: string, plan: string): PlanReference => {
  const found = refs(fen, plan);
  expect(found).toHaveLength(1);
  return found[0];
};

describe('classifyPlan', () => {
  test('strips the side label and capitalises what is left', () => {
    expect(classifyPlan('White: control the center')).toEqual({
      side: 'white',
      text: 'Control the center',
    });
    expect(classifyPlan("Black's plan is to break with ...d5")).toEqual({
      side: 'black',
      text: 'To break with ...d5',
    });
    expect(classifyPlan('Castle early')).toEqual({ side: 'general', text: 'Castle early' });
  });
});

describe('parsePlan: moves', () => {
  test('a Black move with dots, playable now', () => {
    const ref = only(GIUOCO, 'Black: solidify the position with ...d6');
    expect(ref).toMatchObject({
      text: '...d6',
      kind: 'move',
      status: 'now',
      arrows: [{ from: 'd7', to: 'd6', later: false }],
      description: 'Black pawn from d7 to d6',
    });
  });

  test('a Black move with no dots takes its side from the label', () => {
    const ref = only(GIUOCO, 'Black: play d6 and keep the centre closed');
    expect(ref).toMatchObject({ status: 'now', arrows: [{ from: 'd7', to: 'd6' }] });
  });

  test('0-0 is read as castling', () => {
    const ref = only(GIUOCO, 'White: castle early with 0-0');
    expect(ref.status).toBe('now');
    expect(ref.arrows[0]).toMatchObject({ from: 'e1', to: 'g1' });
  });

  test('a move number is dropped', () => {
    const [castle] = refs(GIUOCO, 'White: after 6.O-O the centre opens');
    expect(castle).toMatchObject({ kind: 'move', status: 'now', arrows: [{ to: 'g1' }] });
  });

  test('a "d4-break" is a pawn move', () => {
    const ref = only(GIUOCO, 'White: prepare the central d4-break');
    expect(ref).toMatchObject({ text: 'd4', status: 'now', arrows: [{ from: 'd3', to: 'd4' }] });
  });

  test('a move no piece can make is invalid, with a reason', () => {
    const ref = only(GIUOCO, 'White: play Qh7 at once');
    expect(ref.status).toBe('invalid');
    expect(ref.arrows).toEqual([]);
    expect(ref.reason).toBeTruthy();
  });
});

describe('parsePlan: ranges and routes', () => {
  test('d3-d4 moves the pawn already on d3', () => {
    const ref = only(GIUOCO, 'White: prepare d3-d4');
    expect(ref).toMatchObject({ status: 'now', arrows: [{ from: 'd3', to: 'd4', later: false }] });
  });

  test('a knight route: first leg now, the rest later', () => {
    const ref = only(GIUOCO, 'White: the Italian maneuver (Nbd2-f1-g3)');
    expect(ref.kind).toBe('route');
    expect(ref.status).toBe('now');
    expect(ref.arrows).toEqual([
      { from: 'b1', to: 'd2', later: false },
      { from: 'd2', to: 'f1', later: true },
      { from: 'f1', to: 'g3', later: true },
    ]);
    expect(ref.description).toBe('Knight from b1 to d2, then f1, then g3');
  });

  test('a3-b4 is two moves when nothing on a3 can reach b4', () => {
    const ref = only(GIUOCO, 'White: expand with a3-b4');
    expect(ref.arrows).toEqual([
      { from: 'a2', to: 'a3', later: false },
      { from: 'b2', to: 'b4', later: false },
    ]);
    expect(ref.description).toBe('Pawn from a2 to a3, then pawn from b2 to b4');
  });

  test('b4-b5: b4 now, then b5 later', () => {
    const ref = only(QGD, 'White: execute the Minority Attack (b4-b5)');
    expect(ref.arrows).toEqual([
      { from: 'b2', to: 'b4', later: false },
      { from: 'b4', to: 'b5', later: true },
    ]);
  });

  test('a route with a leg no piece can make is invalid', () => {
    expect(only(GIUOCO, 'White: reroute with Nbd2-f1-h8').status).toBe('invalid');
  });
});

describe('parsePlan: a route is all or nothing', () => {
  const CHEN = 'rnbqkbnr/ppp2ppp/4p3/3p4/4P3/1P6/PBPP1PPP/RN1QKBNR b KQkq - 1 3';
  const PLAN =
    "White: Recapture the e4-pawn via Nc3-Nxe4, castle quickly, and use the active Bb2 to pressure Black's kingside.";

  test('a route whose second step is illegal is one invalid segment, never part linked', () => {
    const { text, segments } = parsePlan(CHEN, PLAN);
    const route = segments.filter(
      (s): s is PlanReference => typeof s !== 'string' && s.text.includes('Nc3')
    );
    expect(route).toHaveLength(1);
    expect(route[0]).toMatchObject({ text: 'Nc3-Nxe4', status: 'invalid' });
    const texts = segments.map((s) => (typeof s === 'string' ? s : s.text));
    expect(texts.join('')).toBe(text);
    expect(texts).not.toContain('Nc3');
    expect(texts).not.toContain('Nxe4');
  });

  test('a route whose every step is legal stays one valid reference', () => {
    const ref = only(GIUOCO, 'White: the Italian maneuver Nbd2-f1-g3');
    expect(ref).toMatchObject({ text: 'Nbd2-f1-g3', kind: 'route', status: 'now' });
    expect(ref.arrows).toHaveLength(3);
  });

  test('legs written as moves are read as part of the route', () => {
    const ref = only(GIUOCO, 'White: reroute with Nbd2-Nf1-Ng3');
    expect(ref).toMatchObject({ text: 'Nbd2-Nf1-Ng3', kind: 'route', status: 'now' });
    expect(ref.arrows.map((a) => [a.from, a.to])).toEqual([
      ['b1', 'd2'],
      ['d2', 'f1'],
      ['f1', 'g3'],
    ]);
  });
});

describe('parsePlan: a route in words', () => {
  const OPOCENSKY = 'rn1qk2r/1p2bppp/p2pbn2/4p3/4P3/1NN5/PPP1BPPP/R1BQ1RK1 w kq - 4 9';
  const arrowsOf = (ref: PlanReference) => ref.arrows.map((a) => [a.from, a.to, a.later]);

  test('"the knight from f6 to d7 and then to b6 or c5" is one route', () => {
    const ref = only(
      OPOCENSKY,
      "Black: Reroute the knight from f6 to d7 and then to b6 or c5 to support the queenside and challenge White's central control."
    );
    expect(ref).toMatchObject({
      kind: 'route',
      status: 'now',
      text: 'f6 to d7 and then to b6 or c5',
      rings: [],
    });
    expect(arrowsOf(ref)).toEqual([
      ['f6', 'd7', false],
      ['d7', 'b6', true],
      ['d7', 'c5', true],
    ]);
    expect(ref.description).toBe('Knight from f6 to d7, then b6 or c5');
  });

  test('a single step in words is a route of one leg', () => {
    const ref = only(GIUOCO, 'Black: bring the knight from c6 to e7');
    expect(ref).toMatchObject({ kind: 'route', status: 'now' });
    expect(arrowsOf(ref)).toEqual([['c6', 'e7', false]]);
  });

  test('with no such piece on the first square, the words stay plain text', () => {
    expect(refs(GIUOCO, 'Black: bring the bishop from c6 to e7')).toEqual([]);
  });

  test('a route that goes "via" another square draws no arrow', () => {
    // c6-e7 is a knight move, but the plan sends the knight round by b8.
    for (const plan of [
      'Black: bring the knight from c6 to e7 (via b8)',
      'Black: bring the knight from c6 to e7 via b8',
    ]) {
      expect(refs(GIUOCO, plan).flatMap((r) => r.arrows)).toEqual([]);
    }
  });

  test('a step the piece cannot make leaves the words as plain text', () => {
    expect(refs(GIUOCO, 'Black: bring the knight from c6 to c4')).toEqual([]);
  });
});

describe('parsePlan: squares and pieces', () => {
  test('the d4-square rings the Black pieces that control it', () => {
    const ref = only(GIUOCO, 'Black: control the d4-square');
    expect(ref.kind).toBe('square');
    expect(ref.highlight).toEqual(['d4']);
    expect([...ref.rings].sort()).toEqual(['c5', 'c6', 'e5']);
    expect(ref.description).toBe('The d4 square, and the Black pieces that already control it');
  });

  test('a square a piece is sent to rings nothing', () => {
    // The c7 and e7 pawns cover d6, but that says nothing about the queen going there.
    const SCANDINAVIAN = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2';
    const found = refs(
      SCANDINAVIAN,
      'Black: After White takes on d5, recapture with the queen, move it to a safe square such as the a5- or d6-square when it is attacked.'
    );
    const d6 = found.find((r) => r.text === 'd6-square')!;
    expect(d6).toMatchObject({ kind: 'square', highlight: ['d6'], rings: [] });
    expect(d6.description).toBe('The d6 square');
    expect(only(GIUOCO, 'Black: put pressure on the d4-square').rings).not.toEqual([]);
  });

  test('"the b5 square" is a square, not a move', () => {
    const ref = only(GIUOCO, 'Black: control the b5 square');
    expect(ref).toMatchObject({ kind: 'square', highlight: ['b5'] });
  });

  test('a piece named on its square is already on the board', () => {
    const ref = only(LONDON_ALAPIN, 'Black: harass the Bf4');
    expect(ref).toMatchObject({ status: 'on-board', rings: ['f4'], arrows: [] });
  });

  test('"the c4 bishop" rings the bishop', () => {
    const ref = only(GIUOCO, "Black: neutralise White's c4 bishop");
    expect(ref).toMatchObject({ kind: 'piece', status: 'on-board', rings: ['c4'] });
  });

  test('"the c4 bishop" with no bishop there is invalid', () => {
    expect(only(GIUOCO, 'Black: trade off the c3 bishop').status).toBe('invalid');
  });
});

describe('parsePlan: what real plans say', () => {
  const PIRC_BD3 = 'rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 5';

  test('a square after "to" is a place, not a pawn move', () => {
    const ref = only(GIUOCO, 'Black: bring the knight to e7');
    expect(ref).toMatchObject({ kind: 'square', highlight: ['e7'] });
  });

  test('a square after "attack" is a place', () => {
    expect(only(GIUOCO, 'White: attack f7').kind).toBe('square');
  });

  test('"the f4 pawn break" is a pawn move', () => {
    const ref = only(GIUOCO, 'Black: prepare the d5 pawn break');
    expect(ref).toMatchObject({ kind: 'move', status: 'now', arrows: [{ from: 'd7', to: 'd5' }] });
  });

  test('a move one quiet move away is drawn as later', () => {
    // In the Giuoco Black's dark bishop is already on c5, so Bg7 can't happen.
    // In the Pirc, Bg2 needs g3 first, which the plan leaves unsaid.
    const ref = only(GIUOCO, 'Black: develop with Bg7');
    expect(ref).toMatchObject({ status: 'invalid' });
    const fianchetto = refs(PIRC_BD3, 'White: fianchetto with Bg2').find((r) => r.text === 'Bg2');
    expect(fianchetto).toMatchObject({
      status: 'later',
      arrows: [{ from: 'f1', to: 'g2', later: true }],
    });
  });

  test('a rook move that needs castling first starts from the castled rook', () => {
    const PIANISSIMO = 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6';
    expect(only(PIANISSIMO, 'White: often plays Re1.').arrows).toEqual([
      { from: 'f1', to: 'e1', later: true },
    ]);
  });

  test('"the g2-bishop" before it gets there points at where it is going', () => {
    const ref = only(PIRC_BD3, "Black: neutralise White's g2-bishop");
    expect(ref).toMatchObject({
      kind: 'piece',
      status: 'later',
      highlight: ['g2'],
      arrows: [{ from: 'f1', to: 'g2', later: true }],
    });
  });

  test('a numbered move that is already history stays plain text', () => {
    const parsed = parsePlan(GIUOCO, 'White: after 2.Nf3 the centre is White');
    expect(parsed.segments.every((s) => typeof s === 'string')).toBe(true);
  });

  test('the unnumbered moves that carry on a numbered line are history too', () => {
    const SHILLING = 'r1b1kbnr/pppp1Npp/8/6q1/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5';
    const found = refs(
      SHILLING,
      'White, a move earlier: 4.Nxd4 exd4 or 4.O-O sidesteps the trap. After 6.Rf1 Qxe4+, only 7.Qe2 avoids mate.'
    );
    expect(found.map((r) => r.text)).not.toContain('exd4');
    expect(found.map((r) => r.text)).not.toContain('Qxe4+');
  });

  test('"the e4-d4 pawn centre" rings both pawns', () => {
    const ITALIAN_D4 = 'r1bqk1nr/pppp1ppp/2n5/2b5/2BPP3/5N2/PP3PPP/RNBQK2R b KQkq - 0 5';
    const ref = only(ITALIAN_D4, 'White: hold the e4-d4 pawn centre');
    expect(ref).toMatchObject({ kind: 'piece', status: 'on-board' });
    expect([...ref.rings].sort()).toEqual(['d4', 'e4']);
  });
});

describe('parsePlan: exchanges, lists and named sides', () => {
  const ENGLISH_BB4 = 'rnbqk1nr/pppp1ppp/8/4p3/1bP5/2N5/PP1PPPPP/R1BQKBNR w KQkq - 1 3';
  const CARO_EXCHANGE = 'rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4';

  test('an exchange written out: the reply is the other side', () => {
    const [take, retake] = refs(ENGLISH_BB4, 'Black: double the pawns with Bxc3 bxc3');
    expect(take).toMatchObject({ status: 'now', arrows: [{ from: 'b4', to: 'c3' }] });
    expect(retake).toMatchObject({ status: 'later', arrows: [{ from: 'b2', to: 'c3' }] });
    expect(retake.description).toMatch(/^White pawn/);
  });

  test('a list of squares stays a list of squares', () => {
    const found = refs(GIUOCO, 'White: control the d4 and d5 squares');
    expect(found.map((r) => r.kind)).toEqual(['square', 'square']);
  });

  test('"after White plays c4" in a Black plan is White\'s move', () => {
    const ref = only(CARO_EXCHANGE, 'Black: after White plays c4, aim for a minority attack');
    expect(ref).toMatchObject({ status: 'now', arrows: [{ from: 'c2', to: 'c4' }] });
  });

  test('a diagonal is left as text', () => {
    const parsed = parsePlan(GIUOCO, 'White: keep the bishop on the a2-g8 diagonal');
    expect(parsed.segments.every((s) => typeof s === 'string')).toBe(true);
  });

  test('an ambiguous move says so', () => {
    const COCHRANE = 'r1bqk1nr/pppp1ppp/2n5/b3P3/2B5/2P2N2/P4PPP/RNBQK2R b KQkq - 0 7';
    expect(only(COCHRANE, 'Black: develop with ...Ne7-g6').reason).toMatch(/ambiguous/);
  });

  test('a plan for the side not to move still checks when the other side is in check', () => {
    const NIMZO_CHECK = 'rnbqk2r/pp1p1ppp/4pn2/2pP2B1/2P5/2b5/PP2PPPP/R2QKBNR w KQkq - 0 6';
    expect(only(NIMZO_CHECK, 'Black: solidify the centre with ...d6').status).toBe('now');
  });
});

describe('parsePlan: never guess', () => {
  test('a numbered line lists every move, so no unsaid one is guessed in between', () => {
    const FRENCH = 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    // Nd2 needs d4 first; in "(3.Nd2)" that is history, not a plan to draw.
    expect(refs(FRENCH, 'White: in the Tarrasch (3.Nd2), keep a flexible centre.')).toEqual([]);
    expect(only(FRENCH, 'White: develop with Nd2 later.').status).toBe('later');
  });

  test('text with no references is one plain segment', () => {
    const parsed = parsePlan(GIUOCO, 'White: create threats against the king');
    expect(parsed.segments).toEqual(['Create threats against the king']);
  });

  test('segments rebuild the display text exactly', () => {
    const parsed = parsePlan(GIUOCO, 'White: prepare d3-d4, then play Nbd2-f1-g3.');
    const rebuilt = parsed.segments.map((s) => (typeof s === 'string' ? s : s.text)).join('');
    expect(rebuilt).toBe(parsed.text);
  });
});

describe('parsePlan: a move that follows earlier ones shows them too', () => {
  const RETI = 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1';
  const SICILIAN = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';

  test('a move only possible after an earlier one carries that one as its lead-in', () => {
    const [, bishop] = refs(RETI, 'White: play g3 followed by Bg2.');
    expect(bishop).toMatchObject({ text: 'Bg2', status: 'later' });
    expect(bishop.before).toEqual([{ from: 'g2', to: 'g3', later: false }]);
    expect(bishop.description).toBe('White bishop from f1 to g2, after g3');
  });

  test('the lead-in keeps only the earlier moves this one needs', () => {
    const found = refs(RETI, 'White: play c4, then g3 and Bg2, then O-O.');
    const castle = found.find((r) => r.text === 'O-O')!;
    expect(castle.before.map((a) => a.to)).toEqual(['g3', 'g2']);
    expect(castle.description).toBe('White castles kingside, after g3 and Bg2');
  });

  test('"followed by" links two moves that could each be played now', () => {
    const [, pawn] = refs(SICILIAN, 'Black: develop with ...Nc6 followed by ...d6.');
    expect(pawn.status).toBe('now');
    expect(pawn.before).toEqual([{ from: 'b8', to: 'c6', later: false }]);
    expect(pawn.description).toBe('Black pawn from d7 to d6, after ...Nc6');
  });

  test('a list straight after "followed by" carries on the same sequence', () => {
    const ACCELERATED_DRAGON = 'r1bqkbnr/pp1ppp1p/2n3p1/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5';
    const found = refs(ACCELERATED_DRAGON, 'White: Be3 followed by Qd2 and Bh6.');
    const bishop = found.find((r) => r.text === 'Bh6')!;
    expect(bishop.arrows).toEqual([{ from: 'e3', to: 'h6', later: true }]);
    expect(bishop.description).toMatch(/^White bishop from e3 to h6, after Be3/);
  });

  test('when either of two earlier moves would do, it names neither', () => {
    const STEINITZ = 'r1bqkbnr/1pp2ppp/p1np4/4p3/B2PP3/5N2/PPP2PPP/RNBQK2R b KQkq - 0 5';
    const found = refs(
      STEINITZ,
      'Black: play ...Bd7, ...Nf6, ...Be7 and ...O-O; ...Nxd4 is then possible.'
    );
    const take = found.find((r) => r.text === '...Nxd4')!;
    expect(take.status).toBe('later');
    expect(take.before).toEqual([]);
    expect(take.description).toBe('Black knight from c6 to d4, once the earlier moves are made');
  });

  test('moves only listed side by side stay independent', () => {
    const [, pawn] = refs(SICILIAN, 'Black: develop with ...Nc6 and ...d6.');
    expect(pawn.before).toEqual([]);
  });

  test('a recapture shows the capture it answers', () => {
    const [, retake] = refs(GIUOCO, 'Black: after ...Bxf2+ Kxf2 the king is exposed.');
    expect(retake.before.map((a) => `${a.from}-${a.to}`)).toEqual(['c5-f2']);
    expect(retake.description).toBe('White king from e1 to f2, after ...Bxf2+');
  });
});

describe('parsePlan: fianchetto', () => {
  const RETI = 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1';
  const OPEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

  test("the king's bishop: pawn up one, bishop onto the long diagonal", () => {
    const ref = only(RETI, "White: fianchetto the king's bishop.");
    expect(ref).toMatchObject({ text: 'Fianchetto', kind: 'route', status: 'now' });
    expect(ref.arrows.map((a) => `${a.from}-${a.to}`)).toEqual(['g2-g3', 'f1-g2']);
    expect(ref.description).toBe('White pawn from g2 to g3, then bishop from f1 to g2');
  });

  test('a queenside fianchetto for Black', () => {
    const ref = only(OPEN, 'Black: a queenside fianchetto puts pressure on the centre.');
    expect(ref.arrows.map((a) => `${a.from}-${a.to}`)).toEqual(['b7-b6', 'c8-b7']);
  });

  test('a bishop already fianchettoed is ringed, not moved', () => {
    const KIA = 'rnbqkbnr/ppp2ppp/8/3pp3/8/5NP1/PPPPPPBP/RNBQK2R w KQkq - 0 4';
    const ref = only(KIA, 'White: the fianchettoed bishop presses down the long diagonal.');
    expect(ref).toMatchObject({ kind: 'piece', status: 'on-board', rings: ['g2'] });
  });

  test('the wing is read from "kingside" or the bishop named, or it stays text', () => {
    expect(refs(RETI, 'White: a kingside fianchetto')[0].arrows[1].to).toBe('g2');
    expect(refs(RETI, 'White: fianchetto the light-squared bishop')[0].arrows[1].to).toBe('g2');
    expect(refs(RETI, 'White: fianchetto the dark-squared bishop')[0].arrows[1].to).toBe('b2');
    expect(refs(RETI, 'White: fianchetto a bishop')).toEqual([]);
  });

  test('with no wing said, a fianchetto already begun is the one meant', () => {
    const ACCELERATED_DRAGON = 'r1bqkbnr/pp1ppp1p/2n3p1/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5';
    const ref = only(ACCELERATED_DRAGON, 'Black: complete the fianchetto.');
    expect(ref.arrows).toEqual([{ from: 'f8', to: 'g7', later: false }]);
    expect(ref.description).toBe('Black bishop from f8 to g7');
  });

  test('a fianchetto that cannot happen is plain text, never a failed reference', () => {
    const blocked = 'rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPPNP/RNBQKB1R w KQkq - 0 1';
    expect(refs(blocked, "White: fianchetto the king's bishop")).toEqual([]);
  });

  test('moves after a fianchetto are read on the board it leaves', () => {
    const found = refs(RETI, "White: fianchetto the king's bishop, then O-O.");
    expect(found.map((r) => r.status)).toEqual(['now', 'later']);
    expect(found[1].before.map((a) => a.to)).toEqual(['g3', 'g2']);
  });
});

describe('parsePlan: castling in words', () => {
  const SCOTCH_GAMBIT = 'r1bqkbnr/pppp1ppp/2n5/8/2BpP3/5N2/PPP2PPP/RNBQK2R b KQkq - 1 4';
  const START = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

  test('"castle" with only one castling possible is that one', () => {
    const ref = only(SCOTCH_GAMBIT, 'White: castle quickly.');
    expect(ref).toMatchObject({ text: 'Castle', kind: 'move', status: 'now' });
    expect(ref.arrows).toEqual([{ from: 'e1', to: 'g1', later: false }]);
    expect(ref.description).toBe('White castles kingside');
  });

  test('the wing said beside it is part of the link', () => {
    const QGD = 'r1bqk2r/pppnbppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR w KQkq - 1 6';
    expect(only(QGD, 'White: castle queenside and attack.').text).toBe('Castle queenside');
    expect(only(QGD, 'White: castle queenside and attack.').arrows[0].to).toBe('c1');
    expect(only(QGD, 'White: queenside castling, then a pawn storm.').arrows[0].to).toBe('c1');
  });

  test('with both castlings open and no wing said, it stays text', () => {
    const OPEN = 'r3kbnr/pppqpppp/2n5/3p1b2/3P1B2/2N1PN2/PPPQBPPP/R3K2R w KQkq - 6 7';
    expect(refs(OPEN, 'White: castle and attack.')).toEqual([]);
  });

  test('"the castled king" and castling rights are not moves', () => {
    expect(refs(SCOTCH_GAMBIT, 'White: attack the castled king')).toEqual([]);
    expect(refs(START, 'White: keep the castling rights')).toEqual([]);
  });

  test('castling in words leaves later moves read as before', () => {
    // After O-O, ...Qb6 pins f2 to the king on g1; the prose skips the move
    // that unpins it, and still means f4 then f5.
    const SOZIN = 'r1b1kb1r/pp3ppp/1qnppn2/8/2B1P3/1NN5/PPP2PPP/R1BQK2R w KQkq - 0 8';
    const found = refs(SOZIN, 'White: Castle, then prepare f4 and f5.');
    expect(found.map((r) => [r.text, r.status])).toEqual([
      ['Castle', 'now'],
      ['f4', 'now'],
      ['f5', 'later'],
    ]);
  });

  test('castling a plan stops, or the other side does, is not its move', () => {
    expect(refs(SCOTCH_GAMBIT, 'White: attack before Black can castle')).toEqual([]);
    expect(refs(SCOTCH_GAMBIT, 'White: keep Black from castling')).toEqual([]);
    expect(refs(SCOTCH_GAMBIT, "White: hit f7 so Black can't castle").map((r) => r.text)).toEqual([
      'f7',
    ]);
    const OPEN_E = 'r1bqk2r/pppp1ppp/2n2n2/2b5/2B5/5N2/PPP2PPP/RNBQR1K1 w kq - 0 7';
    const [after] = refs(OPEN_E, 'White: Once Black castles, push h4.');
    expect(after.description).toMatch(/^Black castles kingside/);
  });

  test('"long castling" names the wing before the word', () => {
    const QGD = 'r1bqk2r/pppnbppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR w KQkq - 1 6';
    const ref = only(QGD, 'White: long castling.');
    expect(ref.text).toBe('Long castling');
    expect(ref.arrows[0].to).toBe('c1');
  });

  test('castling then notation is one link, the notation', () => {
    expect(refs(SCOTCH_GAMBIT, 'White: castle early with 0-0').map((r) => r.text)).toEqual(['0-0']);
  });

  test('the f-rook after castling is the rook castling put there', () => {
    const found = refs(SCOTCH_GAMBIT, 'White: castle quickly and use the f-rook against f7.');
    const rook = found.find((r) => r.text === 'f-rook')!;
    // The rook is still on h1: draw it going to f1, not a ring on an empty square.
    expect(rook).toMatchObject({ kind: 'piece', status: 'later', rings: [] });
    // Castling's king arrow would lie on top of the rook's, so the caption says it instead.
    expect(rook.arrows).toEqual([{ from: 'h1', to: 'f1', later: true }]);
    expect(rook.before).toEqual([]);
    expect(rook.description).toBe('The White rook on f1, after O-O');
  });

  test('a rook already on its file is ringed; one that never gets there is text', () => {
    const OPEN_E = 'r1bqk2r/pppp1ppp/2n2n2/2b5/2B5/5N2/PPP2PPP/RNBQR1K1 w kq - 0 7';
    expect(only(OPEN_E, 'White: the e-rook pins along the file')).toMatchObject({
      status: 'on-board',
      rings: ['e1'],
    });
    expect(refs(START, 'White: double on the c-rook')).toEqual([]);
  });
});
