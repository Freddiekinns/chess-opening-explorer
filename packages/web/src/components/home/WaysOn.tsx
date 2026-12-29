import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, ChessKnight, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';
import styles from './WaysOn.module.css';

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
          <ChessKnight size={22} className={styles.icon} aria-hidden="true" />
          <Label title="Play moves on the board" about="Explore an opening by its moves" />
        </Link>
      )}
      <Link to="/analyse" className={styles.way} onClick={track('analyse')}>
        <BarChart3 size={22} className={styles.icon} aria-hidden="true" />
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
        <SlidersHorizontal size={22} className={styles.icon} aria-hidden="true" />
        <Label title="Browse all openings" about="By level, style or family" />
      </button>
    </div>
  );
};
