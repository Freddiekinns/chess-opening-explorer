import React, { useRef } from 'react';
import styles from './ShowMore.module.css';

interface ShowMoreProps {
  all: boolean;
  /** How many are folded away. */
  more: number;
  onChange: (all: boolean) => void;
}

/** Unfolds the rest of a list, and folds it again without losing the reader:
 *  the list goes back up past the top of the screen, so its end comes to them. */
export const ShowMore: React.FC<ShowMoreProps> = ({ all, more, onChange }) => {
  const button = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={button}
      type="button"
      className={styles.more}
      aria-expanded={all}
      onClick={() => {
        onChange(!all);
        if (all) requestAnimationFrame(() => button.current?.scrollIntoView({ block: 'nearest' }));
      }}
    >
      {all ? 'Show fewer' : `Show ${more} more`}
    </button>
  );
};
