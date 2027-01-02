import React from 'react';
import styles from './ResultBar.module.css';

interface ResultBarProps {
  win: number;
  draw: number;
  loss: number;
  /** "won" and "lost" under the numbers, where the colours are first met. */
  words?: boolean;
  /** With words: the draws as a number too. A phone has room for won and lost only. */
  draws?: boolean;
  size?: 'sm' | 'lg';
}

/** Won · bar · lost. The bar's grey part is the draws. */
export const ResultBar: React.FC<ResultBarProps> = ({
  win,
  draw,
  loss,
  words = false,
  draws = true,
  size = 'sm',
}) => {
  const games = win + draw + loss || 1;
  const part = (n: number, cls: string) =>
    n > 0 ? <i className={cls} style={{ flexGrow: n / games }} /> : null;
  return (
    <span
      className={`${styles.wl} ${size === 'lg' ? styles.lg : ''} ${words ? styles.words : ''}`}
      role="img"
      aria-label={`won ${win}, drew ${draw}, lost ${loss}`}
    >
      <b className={`${styles.won} ${win === 0 ? styles.zero : ''}`}>
        {win}
        {words && <small>won</small>}
      </b>
      <span className={styles.bar} aria-hidden="true">
        {part(win, styles.w)}
        {part(draw, styles.d)}
        {part(loss, styles.l)}
      </span>
      {words && draws && (
        <b className={styles.drawn}>
          {draw > 0 && (
            <>
              {draw}
              <small>drawn</small>
            </>
          )}
        </b>
      )}
      <b className={`${styles.lost} ${loss === 0 ? styles.zero : ''}`}>
        {loss}
        {words && <small>lost</small>}
      </b>
    </span>
  );
};
