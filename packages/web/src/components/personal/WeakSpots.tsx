import React from 'react';
import { ResultBar } from './ResultBar';
import type { FamiliesDict } from './useFamilyRollups';
import type { WeakSpot } from './weakSpots';
import styles from './WeakSpots.module.css';

interface WeakSpotsProps {
  spots: WeakSpot[];
  /** The side's own score, 0–1, whether or not there are spots. */
  usual: number;
  side: 'white' | 'black';
  familiesDict: FamiliesDict;
  onPick: (spot: WeakSpot) => void;
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** "1.e4 c5 2.Nf3" from the spot's line. */
const movesText = (s: WeakSpot) =>
  s.line.map((p, i) => (i % 2 === 0 ? `${i / 2 + 1}.${p.san}` : p.san)).join(' ');

/** A family's name under the spot's, only where the spot's doesn't already say it. */
function familyLabel(s: WeakSpot, dict: FamiliesDict): string | null {
  const family = s.family ? dict[s.family]?.display_name : undefined;
  if (!family) return null;
  const head = s.name.split(/[:,]/)[0].trim().toLowerCase();
  const fam = family.toLowerCase();
  // The first word decides, so "Sicilian Defence" under "Sicilian Defense" isn't
  // labelled twice; the names themselves stay as Lichess spells them.
  const same =
    head.startsWith(fam) || fam.startsWith(head) || head.split(' ')[0] === fam.split(' ')[0];
  return same ? null : family;
}

/** Where the player scored much less than usual, lowest score first. */
export const WeakSpots: React.FC<WeakSpotsProps> = ({
  spots,
  usual,
  side,
  familiesDict,
  onPick,
}) => {
  const as = side === 'white' ? 'White' : 'Black';
  if (!spots.length) {
    return (
      <p className={styles.empty}>
        No weak spots as {as}: every position from 4 or more of your games scored close to your
        usual {pct(usual)} or better.
      </p>
    );
  }
  return (
    <div>
      <p className={styles.sub}>
        As {as} you score {pct(usual)}. In these positions, from 4 or more of your games, you scored
        much less. Choose one to put it on the board.
      </p>
      <div className={styles.head} aria-hidden="true">
        <span>Position</span>
        <span className={styles.right}>Games</span>
        <span className={styles.key}>
          <b className={styles.kw}>Won</b>
          <b className={styles.kl}>Lost</b>
        </span>
        <span className={styles.right}>Score</span>
      </div>
      <ul className={styles.rows} aria-label="Weak spots">
        {spots.map((s) => {
          const family = familyLabel(s, familiesDict);
          const moves = movesText(s);
          return (
            <li key={moves}>
              <button
                type="button"
                className={styles.row}
                aria-label={`${s.name}, ${moves}: ${s.games} games, won ${s.win}, drew ${s.draw}, lost ${s.loss}, scored ${pct(s.score)}`}
                onClick={() => onPick(s)}
              >
                <span className={styles.name}>
                  <span className={styles.title}>{s.name}</span>
                  {family && <span className={styles.of}>{family}</span>}
                  <span className={styles.mono}>{moves}</span>
                </span>
                <span className={styles.games}>{s.games}</span>
                <ResultBar win={s.win} draw={s.draw} loss={s.loss} />
                <span className={styles.score}>{pct(s.score)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={styles.foot}>Score counts a draw as half.</p>
    </div>
  );
};
