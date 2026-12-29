import React, { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';
import styles from './PositionTools.module.css';

interface PositionToolsProps {
  /** The position on the board. */
  fen: string;
  side: 'white' | 'black';
  onShare: () => void;
  onCopyFen: () => void;
}

/** What to do with the position besides play it: a sheet on a phone, a menu
 *  under its button on a computer. */
export const PositionTools: React.FC<PositionToolsProps> = ({ fen, side, onShare, onCopyFen }) => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);
  const pick = (act: () => void) => () => {
    close();
    act();
  };

  return (
    <div className={styles.tools}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-label="Share and position tools"
        title="Share and position tools"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <MoreHorizontal size={20} aria-hidden="true" />
      </button>
      {open && (
        <div
          onKeyDown={(e) => {
            if (e.key === 'Escape') close();
          }}
          // Tabbing off the end is leaving it.
          onBlur={(e) => {
            const to = e.relatedTarget;
            if (to && to !== button.current && !e.currentTarget.contains(to)) setOpen(false);
          }}
        >
          <button
            type="button"
            className={styles.shade}
            aria-label="Close"
            tabIndex={-1}
            onClick={close}
          />
          <div className={styles.menu} role="dialog" aria-label="Share and position tools">
            <button ref={first} type="button" onClick={pick(onShare)}>
              Share this position
            </button>
            <button type="button" onClick={pick(onCopyFen)}>
              Copy FEN
            </button>
            <a
              href={`https://lichess.org/analysis/${fen.replace(/ /g, '_')}?color=${side}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('page_action', { what: 'lichess' });
                close();
              }}
            >
              Analyse on Lichess
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
