import React, { useMemo } from 'react';
import { PIECE_SVGS, type PieceCode } from './pieceSvgs';
import styles from './MiniBoard.module.css';

interface MiniBoardProps {
  fen: string;
  size?: number;
  /** Who sits at the bottom. */
  side?: 'white' | 'black';
  className?: string;
}

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** "rnbq…" FEN board field → 64-entry array (a8 first), null = empty. */
function parseBoard(fen: string): Array<PieceCode | null> {
  const squares: Array<PieceCode | null> = [];
  const boardField = fen.split(' ')[0] || '';
  for (const rank of boardField.split('/')) {
    for (const ch of rank) {
      if (ch >= '1' && ch <= '8') {
        for (let i = 0; i < Number(ch); i++) squares.push(null);
      } else {
        const colour = ch === ch.toLowerCase() ? 'b' : 'w';
        squares.push(`${colour}${ch.toUpperCase()}` as PieceCode);
      }
    }
  }
  // Malformed FEN: pad/truncate to a full board rather than rendering a
  // ragged grid.
  while (squares.length < 64) squares.push(null);
  return squares.slice(0, 64);
}

/** The 64 squares as one string: Discover shows twelve boards, and as
 *  elements they were 768 more for React to create before its first card. Only
 *  class names and compile-time SVG strings go in — no user input. */
function boardHtml(fen: string, side: 'white' | 'black'): string {
  const squares = parseBoard(fen);
  if (side === 'black') squares.reverse();
  return squares
    .map((piece, i) => {
      const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
      const square = dark ? styles.darkSquare : styles.lightSquare;
      return `<div class="${square}">${(piece && PIECE_SVGS[piece]) || ''}</div>`;
    })
    .join('');
}

/**
 * Static position thumbnail. Renders plain squares + vendored piece SVGs — no
 * interactivity, no drag machinery — so landing/repertoire cards stay cheap.
 * (The interactive react-chessboard put hundreds of nodes per card into the
 * DOM and forced the chess stack into the landing bundle.)
 *
 * Purely decorative: the owning card carries the opening name, so the board
 * is hidden from assistive tech.
 */
export const MiniBoard: React.FC<MiniBoardProps> = ({
  fen,
  size = 120,
  side = 'white',
  className = '',
}) => {
  const html = useMemo(
    () => ({ __html: boardHtml(fen && fen.includes('/') ? fen : STARTING_FEN, side) }),
    [fen, side]
  );

  return (
    <div
      className={`${styles.miniBoard} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={html}
    />
  );
};
