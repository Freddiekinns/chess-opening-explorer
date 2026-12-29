import React from 'react';
import { ChevronDown } from 'lucide-react';
import { FacetSelect } from '../filters/FacetSelect';
import { LevelOptionList } from '../filters/LevelOptionList';
import { ResultBar } from '../shared/ResultBar';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { levelEcho } from '../../lib/explorerStats';
import { LEVEL_OPTIONS, levelName, type BandId } from '../../lib/lichessExplorer';
import type { MovesView } from '../../lib/boardPosition';
import styles from './Results.module.css';

/** "10 million", "4.2 million", "380,000": words, as the copy guide has it. */
function gamesText(count: number): string {
  if (count >= 1e9) return `${(count / 1e9).toFixed(1)} billion`;
  if (count >= 1e6) {
    const millions = count / 1e6;
    return `${millions < 10 ? millions.toFixed(1).replace(/\.0$/, '') : Math.round(millions)} million`;
  }
  return count.toLocaleString('en-GB');
}

interface ResultsProps {
  view: MovesView | null;
  band: BandId;
  onBandChange: (band: BandId) => void;
}

/** How the position scores, and whose games say so. */
export const Results: React.FC<ResultsProps> = ({ view, band, onBandChange }) => {
  const phone = useIsMobile();
  if (!view) return <p className={styles.none}>Too few games to show results.</p>;
  const { white, draws, black, totalGames } = view.result;
  // The numbers' own rating, which is every rating when the chosen one has too few.
  const rating = levelName(view.band);
  const pct = (n: number) => Math.round((n / totalGames) * 100);
  return (
    <div className={styles.results} data-result-bar>
      <div className={styles.head}>
        <span>{gamesText(totalGames)} Lichess games</span>
        {phone ? (
          // The phone's own picker. The words are drawn here and it lies over
          // them, unseen: closed, it would show the range as well, and iOS zooms
          // in on one this small.
          <span className={styles.rating}>
            <span aria-hidden="true">{rating}</span>
            <ChevronDown size={16} aria-hidden="true" />
            <select
              aria-label="Player rating"
              value={band}
              onChange={(e) => onBandChange(e.target.value as BandId)}
            >
              {LEVEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.detail ? `${option.label}, ${option.detail}` : option.label}
                </option>
              ))}
            </select>
          </span>
        ) : (
          <FacetSelect
            plain
            label="Player rating"
            display={rating}
            active={band !== 'all'}
            menuLabel="Player rating"
            align="end"
          >
            {(close) => (
              <LevelOptionList
                value={band}
                onSelect={(next) => {
                  onBandChange(next);
                  close();
                }}
              />
            )}
          </FacetSelect>
        )}
      </div>
      <ResultBar
        className={styles.bar}
        stats={{ white: pct(white), draw: pct(draws), black: pct(black) }}
      />
      {view.thin && (
        <p className={styles.thin}>
          Under 100 games at {levelEcho(band)}, so these are from players of every rating.
        </p>
      )}
    </div>
  );
};
