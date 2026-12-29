import React, { useLayoutEffect, useRef, useState } from 'react';
import { trackEvent } from '../../lib/analytics';
import styles from './Overview.module.css';

/** What the opening is about: its first lines, and the rest with a press
 *  anywhere on them. */
export const Overview: React.FC<{ text: string }> = ({ text }) => {
  const [openText, setOpenText] = useState<string | null>(null);
  const [cut, setCut] = useState(true);
  const open = openText === text;
  const body = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = body.current;
    if (!open && el && el.clientHeight > 0) setCut(el.scrollHeight > el.clientHeight + 2);
  }, [text, open]);

  if (!cut) {
    return (
      <p className={styles.overview}>
        <span ref={body} className={styles.text}>
          {text}
        </span>
      </p>
    );
  }
  return (
    <button
      type="button"
      className={`${styles.overview} ${open ? styles.open : ''}`}
      aria-expanded={open}
      onClick={() => {
        if (!open) trackEvent('page_action', { what: 'overview' });
        setOpenText(open ? null : text);
      }}
    >
      <span ref={body} className={styles.text}>
        {text}
      </span>
      <span className={styles.more}>{open ? 'Read less' : '… Read more'}</span>
    </button>
  );
};
