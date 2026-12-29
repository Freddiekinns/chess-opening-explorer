import React, { useMemo, useRef, useState } from 'react';
import { PIECE_SVGS, type PieceCode } from '../shared/pieceSvgs';
import type { PlanArrow, PlanReference } from '../../lib/planReferences';
import styles from './ExplorerBoard.module.css';

/**
 * The home page's board: the moves people play, drawn on it as arrows, and any
 * legal move played by tapping, dragging or the keyboard. Its own component
 * because react-chessboard is 32 kB and can't draw an arrow's share, and the
 * first screen has to show both. It knows no chess: `legal` says what may move.
 */
export interface MoveArrow {
  san: string;
  from: string;
  to: string;
  /** Of the games from here, 0–1: sets the arrow's thickness. */
  share: number;
  /** "62%". */
  tag: string;
}

interface ExplorerBoardProps {
  fen: string;
  side: 'white' | 'black';
  lastMove?: { from: string; to: string } | null;
  arrows: MoveArrow[];
  /** From a square, the squares its piece may go to. */
  legal: (from: string) => string[];
  onMove: (from: string, to: string) => void;
  /** Drawn instead of the arrows while a plan is being read. */
  plan?: PlanReference | null;
  /** The first screen: the arrows are the way in, so Tab reaches them (beside an
   *  opening's list of moves they'd say everything twice), and the page scrolls
   *  past the board, so a swipe that starts on a piece scrolls too. */
  home?: boolean;
  /** The first touch: the page loads the rules of chess if it hasn't yet. */
  onTouched?: () => void;
}

interface Piece {
  id: number;
  code: PieceCode;
  square: string;
}

const FILES = 'abcdefgh';
const NAMES: Record<string, string> = {
  P: 'pawn',
  N: 'knight',
  B: 'bishop',
  R: 'rook',
  Q: 'queen',
  K: 'king',
};
const pieceName = (code: PieceCode) => `${code[0] === 'w' ? 'white' : 'black'} ${NAMES[code[1]]}`;

function readFen(fen: string): { code: PieceCode; square: string }[] {
  return fen
    .split(' ')[0]
    .split('/')
    .flatMap((rank, r) => {
      let file = 0;
      return [...rank].flatMap((ch) => {
        if (/\d/.test(ch)) {
          file += Number(ch);
          return [];
        }
        const code = `${ch === ch.toLowerCase() ? 'b' : 'w'}${ch.toUpperCase()}` as PieceCode;
        return [{ code, square: `${FILES[file++]}${8 - r}` }];
      });
    });
}

let nextId = 0;

/** The new position, with each piece that was already on the board keeping its
 *  element, so it slides instead of jumping. */
function movePieces(before: Piece[], fen: string): Piece[] {
  const left = [...before];
  const take = (test: (piece: Piece) => boolean) => {
    const i = left.findIndex(test);
    return i < 0 ? null : left.splice(i, 1)[0];
  };
  const wanted = readFen(fen);
  const stayed = wanted.map((w) => take((p) => p.code === w.code && p.square === w.square));
  return wanted
    .map((w, i) => ({ ...w, id: (stayed[i] ?? take((p) => p.code === w.code))?.id ?? ++nextId }))
    .sort((a, b) => a.id - b.id); // A stable order, or React moves the elements.
}

/** Column and row on screen, 0–7 from the top left. */
function place(square: string, side: 'white' | 'black'): [number, number] {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]) - 1;
  return side === 'white' ? [file, 7 - rank] : [7 - file, rank];
}

function squareAt(col: number, row: number, side: 'white' | 'black'): string | null {
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  return side === 'white' ? `${FILES[col]}${8 - row}` : `${FILES[7 - col]}${row + 1}`;
}

/** An arrow as one shape, in squares: a line and a head would show their overlap. */
function arrowPath(from: [number, number], to: [number, number], width: number): string {
  const [x1, y1] = [from[0] + 0.5, from[1] + 0.5];
  const [x2, y2] = [to[0] + 0.5, to[1] + 0.5];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = Math.min(0.24 + width, length / 2);
  const half = width / 2;
  const wing = half + 0.1 + width * 0.35;
  const at = (along: number, across: number) =>
    `${(x1 + ux * along - uy * across).toFixed(3)} ${(y1 + uy * along + ux * across).toFixed(3)}`;
  const neck = length - head;
  return `M${at(0.3, half)}L${at(neck, half)}L${at(neck, wing)}L${at(length, 0)}L${at(neck, -wing)}L${at(neck, -half)}L${at(0.3, -half)}Z`;
}

const box = ([col, row]: [number, number]) => ({ left: `${col * 12.5}%`, top: `${row * 12.5}%` });

/** The same squares whoever sits at the bottom. */
const DARK_SQUARES = Array.from({ length: 64 }, (_, i): [number, number] => [i % 8, i >> 3])
  .filter(([col, row]) => (col + row) % 2 === 1)
  .map((at) => <div key={at.join()} className={styles.dark} style={box(at)} />);

export const ExplorerBoard: React.FC<ExplorerBoardProps> = ({
  fen,
  side,
  lastMove,
  arrows,
  legal,
  onMove,
  plan,
  home = false,
  onTouched,
}) => {
  const [shown, setShown] = useState(() => ({ fen, pieces: movePieces([], fen) }));
  const [selected, setSelected] = useState<string | null>(null);
  // Worked out while rendering, not in an effect, so no frame shows the old position.
  let pieces = shown.pieces;
  if (shown.fen !== fen) {
    pieces = movePieces(shown.pieces, fen);
    setShown({ fen, pieces });
    setSelected(null);
  }

  const boardRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ square: string; x: number; y: number } | null>(null);
  const press = useRef<{ square: string; wasSelected: boolean; moved: boolean } | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  // After a click the arrow keys still step through the line, as everywhere
  // else on the page. They move over the squares once Tab brought them here.
  const byPointer = useRef(false);
  // A tap that plays a move puts the tags back under the finger, and the click
  // that ends the tap lands on one. Only a press that began there is its own.
  const tagPressed = useRef(false);

  const mover = fen.split(' ')[1] === 'b' ? 'b' : 'w';
  const pieceOn = (square: string) => pieces.find((p) => p.square === square);
  const isMovers = (square: string) => pieceOn(square)?.code[0] === mover;
  const targets = useMemo(() => (selected ? legal(selected) : []), [selected, legal]);

  const at = (e: React.PointerEvent) => {
    const rect = boardRef.current!.getBoundingClientRect();
    const col = ((e.clientX - rect.left) / rect.width) * 8;
    const row = ((e.clientY - rect.top) / rect.height) * 8;
    return { square: squareAt(Math.floor(col), Math.floor(row), side), x: col, y: row };
  };

  /** One square chosen, by finger or by Enter: a move, a piece, or an arrow. */
  const choose = (square: string) => {
    if (selected && targets.includes(square)) {
      setSelected(null);
      onMove(selected, square);
    } else if (isMovers(square)) {
      setSelected(selected === square ? null : square);
    } else {
      const arrow = plan ? undefined : arrows.find((a) => a.to === square);
      setSelected(null);
      if (arrow && !selected) onMove(arrow.from, arrow.to);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    onTouched?.();
    byPointer.current = true;
    tagPressed.current = false;
    if (e.button !== 0) return;
    const { square } = at(e);
    if (!square) return;
    press.current = { square, wasSelected: selected === square, moved: false };
    if (isMovers(square)) {
      setSelected(square);
      boardRef.current?.setPointerCapture?.(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const start = press.current;
    if (!start || !isMovers(start.square)) return;
    const { x, y } = at(e);
    const [col, row] = place(start.square, side);
    // A third of a square, so a tap that wobbles is still a tap.
    if (!start.moved && Math.hypot(x - col - 0.5, y - row - 0.5) < 0.75) return;
    start.moved = true;
    setDrag({ square: start.square, x, y });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const start = press.current;
    press.current = null;
    setDrag(null);
    if (!start) return;
    const { square } = at(e);
    if (start.moved) {
      if (square && legal(start.square).includes(square)) {
        setSelected(null);
        onMove(start.square, square);
      }
      return;
    }
    if (square !== start.square) return;
    if (isMovers(square)) {
      if (start.wasSelected) setSelected(null);
    } else choose(square);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || byPointer.current) return;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (step) {
      e.preventDefault();
      const [col, row] = cursor ? place(cursor, side) : [4 - step[0], 6 - step[1]];
      setCursor(squareAt(col + step[0], row + step[1], side) ?? cursor);
    } else if ((e.key === 'Enter' || e.key === ' ') && cursor) {
      e.preventDefault();
      onTouched?.();
      choose(cursor);
    } else if (e.key === 'Escape') {
      setSelected(null);
    }
  };

  const said = cursor
    ? `${cursor}, ${pieceOn(cursor) ? pieceName(pieceOn(cursor)!.code) : 'empty'}${
        selected === cursor ? ', picked up' : targets.includes(cursor) ? ', can move here' : ''
      }`
    : '';

  // Two moves to one square share its tag space, the more played on top.
  const stack = new Map<string, number>();
  const tags = arrows.map((arrow) => {
    const row = stack.get(arrow.to) ?? 0;
    stack.set(arrow.to, row + 1);
    return {
      ...arrow,
      row,
      many: arrows.filter((a) => a.to === arrow.to).length,
      // On a capture the tag sits on the square's edge, clear of the piece.
      lift: !pieceOn(arrow.to) ? 0 : place(arrow.to, side)[1] === 0 ? 4.6 : -4.6,
    };
  });

  const planArrow = (arrow: PlanArrow, key: string, faint: boolean) => (
    <path
      key={key}
      className={faint || arrow.later ? styles.planLater : styles.planArrow}
      d={arrowPath(place(arrow.from, side), place(arrow.to, side), 0.14)}
    />
  );

  return (
    <div
      ref={boardRef}
      className={styles.board}
      role="application"
      aria-label={`Chess board, ${mover === 'w' ? 'White' : 'Black'} to move. Arrow keys choose a square, Enter picks up and puts down.`}
      tabIndex={0}
      data-testid="explorer-board"
      data-fen={fen}
      data-side={side}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        if (press.current && !press.current.wasSelected) setSelected(null);
        press.current = null;
        setDrag(null);
      }}
      onKeyDown={onKeyDown}
      onFocus={() => onTouched?.()}
      onBlur={() => {
        byPointer.current = false;
        setCursor(null);
      }}
    >
      {DARK_SQUARES}
      {lastMove &&
        !plan &&
        [lastMove.from, lastMove.to].map((square) => (
          <div key={square} className={styles.last} style={box(place(square, side))} />
        ))}
      {plan?.highlight.map((square) => (
        <div key={square} className={styles.planSquare} style={box(place(square, side))} />
      ))}
      {selected && <div className={styles.selected} style={box(place(selected, side))} />}
      {cursor && <div className={styles.cursor} style={box(place(cursor, side))} />}

      {Array.from({ length: 8 }, (_, i) => (
        <React.Fragment key={i}>
          <span
            className={`${styles.rank} ${i % 2 ? styles.onDark : styles.onLight}`}
            style={{ top: `${i * 12.5}%` }}
            aria-hidden="true"
          >
            {side === 'white' ? 8 - i : i + 1}
          </span>
          <span
            className={`${styles.file} ${i % 2 ? styles.onLight : styles.onDark}`}
            style={{ left: `${i * 12.5}%` }}
            aria-hidden="true"
          >
            {FILES[side === 'white' ? i : 7 - i]}
          </span>
        </React.Fragment>
      ))}

      {pieces.map(({ id, code, square }) => {
        const [col, row] = place(square, side);
        const held = drag?.square === square;
        return (
          <div
            key={id}
            className={`${styles.piece} ${
              code[0] === mover
                ? home && selected !== square
                  ? styles.scrolls
                  : styles.movable
                : ''
            } ${held ? styles.held : ''}`}
            style={{
              transform: held
                ? `translate(${(drag.x - 0.5) * 100}%, ${(drag.y - 0.5) * 100}%)`
                : `translate(${col * 100}%, ${row * 100}%)`,
            }}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: PIECE_SVGS[code] }}
          />
        );
      })}

      <svg className={styles.arrows} viewBox="0 0 8 8" aria-hidden="true">
        {plan
          ? [
              ...plan.before.map((a, i) => planArrow(a, `before-${i}`, true)),
              ...plan.arrows.map((a, i) => planArrow(a, `arrow-${i}`, false)),
              ...plan.rings.map((square) => {
                const [col, row] = place(square, side);
                return (
                  <circle
                    key={`ring-${square}`}
                    className={styles.planRing}
                    cx={col + 0.5}
                    cy={row + 0.5}
                    r={0.44}
                  />
                );
              }),
            ]
          : !selected &&
            arrows.map((a) => (
              <path
                key={a.san}
                className={styles.arrow}
                d={arrowPath(place(a.from, side), place(a.to, side), 0.06 + 0.3 * a.share)}
              />
            ))}
      </svg>

      {!plan &&
        !selected &&
        tags.map((a) => {
          const [col, row] = place(a.to, side);
          // At least a tag's height apart, however small the board.
          const apart = a.row - (a.many - 1) / 2;
          return (
            <button
              key={a.san}
              type="button"
              className={styles.tag}
              style={{
                left: `${col * 12.5 + 6.25}%`,
                top: `calc(${row * 12.5 + 6.25 + a.lift}% + ${apart} * max(3.9%, 17px))`,
              }}
              tabIndex={home ? 0 : -1}
              aria-label={`Play ${a.san}, ${a.tag} of games`}
              onPointerDown={(e) => {
                e.stopPropagation();
                tagPressed.current = true;
              }}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                // A click with no presses is the keyboard's.
                if (tagPressed.current || e.detail === 0) onMove(a.from, a.to);
              }}
            >
              {a.tag}
            </button>
          );
        })}

      {targets.map((square) => (
        <div
          key={square}
          className={pieceOn(square) ? styles.capture : styles.target}
          style={box(place(square, side))}
        />
      ))}

      <span className={styles.said} role="status">
        {said}
      </span>
    </div>
  );
};
