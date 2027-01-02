import React from 'react';
import type { TreeMove, TreeNode } from '../../../../shared/src/utils/personal-analysis';
import { ResultBar } from './ResultBar';
import styles from './BoardMoves.module.css';

const CAP = 5;

interface BoardMovesProps {
  /** The position on the board; null once fewer than two games reached it. */
  node: TreeNode | null;
  /** The player is to move: "Your moves", else "Moves you face". */
  mine: boolean;
  /** The opening's name in the title, so a row says only what its move adds. */
  title: string;
  /** Said instead of the table, where there is nothing to list. */
  empty: string | null;
  showAll: boolean;
  onShowAll: () => void;
  onPlay: (move: TreeMove) => void;
}

const familyOf = (name: string) => name.split(/[:,]/)[0].trim();

/** "Sicilian Defense: Najdorf" under a "Sicilian Defense" title is just "Najdorf". */
function shortName(name: string, title: string): string {
  const head = familyOf(name);
  const fam = familyOf(title);
  if (head === name || !fam) return name;
  return head.startsWith(fam) || fam.startsWith(head)
    ? name.slice(head.length).replace(/^[:,]\s*/, '')
    : name;
}

/** The moves from the position on the board, with how often and how they went. */
export const BoardMoves: React.FC<BoardMovesProps> = ({
  node,
  mine,
  title,
  empty,
  showAll,
  onShowAll,
  onPlay,
}) => {
  const heading = (
    <>
      <h3 className={styles.h3}>{mine ? 'Your moves' : 'Moves you face'}</h3>
      <p className={styles.sub}>
        {mine
          ? 'What you played here, and how it went.'
          : 'What your opponents played here, and how you did.'}
      </p>
    </>
  );
  if (empty || !node) {
    return (
      <div>
        {heading}
        <p className={styles.empty}>{empty}</p>
      </div>
    );
  }

  const total = node.moves.reduce((s, m) => s + m.games, 0) || 1;
  const list = showAll ? node.moves : node.moves.slice(0, CAP);
  return (
    <div>
      {heading}
      <div className={styles.head} aria-hidden="true">
        <span>Move</span>
        <span>Games</span>
        <span className={styles.key}>
          <b className={styles.kw}>Won</b>
          <b className={styles.kl}>Lost</b>
        </span>
      </div>
      <ul className={styles.rows} aria-label="Moves from here">
        {list.map((m) => (
          <li key={m.san}>
            <button
              type="button"
              className={`${styles.row} ${m.games < 2 ? styles.few : ''}`}
              aria-label={`${m.san}${m.name ? `, ${shortName(m.name, title)}` : ''}: ${m.games} ${m.games === 1 ? 'game' : 'games'}, won ${m.win}, drew ${m.draw}, lost ${m.loss}`}
              onClick={() => onPlay(m)}
            >
              <span className={styles.name}>
                <span className={styles.san}>{m.san}</span>
                {m.name && <span className={styles.to}>{shortName(m.name, title)}</span>}
              </span>
              <span className={styles.games}>
                {m.games}
                <span className={styles.share}>{Math.round((m.games / total) * 100)}%</span>
              </span>
              <ResultBar win={m.win} draw={m.draw} loss={m.loss} />
            </button>
          </li>
        ))}
      </ul>
      {node.moves.length > CAP && !showAll && (
        <button type="button" className={styles.more} onClick={onShowAll}>
          Show all {node.moves.length} moves
        </button>
      )}
      {list.some((m) => m.games < 2) && (
        <p className={styles.foot}>Quieter rows were played in only one game.</p>
      )}
    </div>
  );
};
