import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { MiniBoard } from '../shared/MiniBoard';
import { trackEvent } from '../../lib/analytics';
import styles from './WaysOn.module.css';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

const track = (to: 'board' | 'analyse' | 'browse') => () => trackEvent('home_way', { to });

const Label: React.FC<{ title: string; about: string }> = ({ title, about }) => (
  <>
    <span className={styles.label}>
      <strong>{title}</strong>
      <span>{about}</span>
    </span>
    <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
  </>
);

interface WaysOnProps {
  /** A phone's home page has no board on it, so the board is one of the ways. */
  phone: boolean;
  onBrowse: () => void;
}

/** Where else to go from the home page, for someone none of the openings suit. */
export const WaysOn: React.FC<WaysOnProps> = ({ phone, onBrowse }) => {
  const { search } = useLocation();
  return (
    <div className={styles.ways}>
      {phone && (
        <Link
          to={{ pathname: '/', search, hash: '#white' }}
          className={styles.way}
          onClick={track('board')}
        >
          <span className={styles.board}>
            <MiniBoard fen={START} size={42} />
            <svg className={styles.arrow} viewBox="0 0 8 8" aria-hidden="true">
              <path d="M4.3 6.4V5.1H3.9L4.5 4.1l.6 1h-.4v1.3z" />
            </svg>
          </span>
          <Label title="Play moves on the board" about="Find an opening by its first moves" />
        </Link>
      )}
      <Link to="/analyse" className={styles.way} onClick={track('analyse')}>
        <span className={styles.icon}>
          <BarChart3 size={20} aria-hidden="true" />
        </span>
        <Label title="Analyse your games" about="From Chess.com or Lichess" />
      </Link>
      <button
        type="button"
        className={styles.way}
        onClick={() => {
          track('browse')();
          onBrowse();
        }}
      >
        <span className={styles.icon}>
          <SlidersHorizontal size={20} aria-hidden="true" />
        </span>
        <Label title="Browse all openings" about="By level, style or family" />
      </button>
    </div>
  );
};
