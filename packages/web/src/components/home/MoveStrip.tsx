import React, { useCallback, useLayoutEffect, useRef } from 'react';
import styles from './MoveStrip.module.css';

interface MoveStripProps {
  /** Every move of the line, including any ahead of the board. */
  line: string[];
  /** How many of them the board has made. */
  ply: number;
  onStep: (ply: number) => void;
  /** Said in place of the moves while there are none. */
  empty: string;
}

/** The line under the board, in one row that scrolls sideways and keeps the move
 *  shown in sight, however long it is. */
export const MoveStrip: React.FC<MoveStripProps> = ({ line, ply, onStep, empty }) => {
  const strip = useRef<HTMLDivElement>(null);

  /** Fades the end a longer line runs off. */
  const fade = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    el.toggleAttribute('data-before', el.scrollLeft > 4);
    el.toggleAttribute('data-after', el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);
  useLayoutEffect(() => {
    const el = strip.current;
    // Never scrollIntoView: it would scroll the page as well.
    const move = el?.querySelector<HTMLElement>('[aria-current]');
    if (el && move) el.scrollLeft = move.offsetLeft - (el.clientWidth - move.offsetWidth) / 2;
    fade();
  }, [line, ply, fade]);

  if (line.length === 0) return <p className={styles.empty}>{empty}</p>;
  const step = (to: number) => ({
    type: 'button' as const,
    className: styles.move,
    'aria-current': to === ply ? ('step' as const) : undefined,
    onClick: () => onStep(to),
  });
  return (
    <div ref={strip} className={styles.strip} onScroll={fade} role="group" aria-label="Moves">
      <button {...step(0)}>Start</button>
      {line.map((san, i) => (
        <button key={i} {...step(i + 1)}>
          {i % 2 === 0 ? `${i / 2 + 1}. ` : ''}
          {san}
        </button>
      ))}
    </div>
  );
};
