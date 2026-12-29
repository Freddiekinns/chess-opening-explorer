import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { PositionTools } from './PositionTools';
import styles from './OpeningName.module.css';

/** "Vienna Game: Vienna Gambit" → the family and the variation. */
function split(name: string): [string, string] {
  const at = name.indexOf(':') < 0 ? name.indexOf(',') : name.indexOf(':');
  // "Elephant Gambit: 3.exd5" and the like say nothing without their family.
  return at < 0 || /^\d/.test(name.slice(at + 1).trim())
    ? ['', name]
    : [name.slice(0, at + 1), name.slice(at + 1).trim()];
}

interface OpeningNameProps {
  /** Undefined while it isn't known yet. */
  name?: string;
  /** Above the name, in place of its family: the position on the board has no
   *  name, and this one is the last that did. */
  note?: string | null;
  phone: boolean;
  saved?: boolean;
  /** Absent when there is nothing to save. */
  onSave?: () => void;
  tools?: React.ComponentProps<typeof PositionTools>;
}

/**
 * The opening's name, and what to do with it. On a phone it is above the board,
 * in a box of one height whatever its length, so that stepping through a line
 * never moves the board; a name too long for two lines opens with a tap.
 */
export const OpeningName: React.FC<OpeningNameProps> = (props) => {
  const { name = '', note, phone, saved, onSave, tools } = props;
  const [family, variation] = split(name);
  const [openName, setOpenName] = useState<string | null>(null);
  const { length } = variation;
  const size =
    length > 62 ? styles.longest : length > 52 ? styles.longer : length > 24 ? styles.long : '';
  return (
    <div className={`${styles.head} ${openName === name && name ? styles.full : ''}`}>
      <div className={styles.text}>
        {note && <p className={styles.note}>{note}</p>}
        <h1
          className={`${styles.name} ${size}`}
          tabIndex={-1}
          onClick={phone ? () => setOpenName(openName === name ? null : name) : undefined}
        >
          {family && (
            <span className={note && phone ? styles.unseen : styles.family}>{family} </span>
          )}
          <span className={family ? styles.variation : undefined}>{variation}</span>
        </h1>
      </div>
      <div className={styles.actions}>
        {tools && <PositionTools {...tools} />}
        {onSave && (
          <button
            type="button"
            className={styles.save}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from repertoire' : 'Save to repertoire'}
            onClick={onSave}
          >
            <Star size={20} className={saved ? styles.starOn : ''} aria-hidden="true" />
            {!phone && <span>{saved ? 'Saved' : 'Save'}</span>}
          </button>
        )}
      </div>
    </div>
  );
};
