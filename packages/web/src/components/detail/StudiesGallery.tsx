import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ShowMore } from '../shared/ShowMore';
import styles from './StudiesGallery.module.css';

// Types matching `courses` in the /api/openings/page/:fen payload (schema v2)
export interface Study {
  study_title: string;
  chapter_title: string;
  study_url: string;
  chapter_url: string;
  author: string;
  platform: string;
  likes: number;
  chapters_matched: number;
  curated: boolean;
  match: { score: number; depth: number; reason: 'covers-position' | 'line-context' };
  discovered_at: string;
}

export interface SearchLinks {
  lichess: string;
  chessable: string;
}

interface StudiesGalleryProps {
  studies: Study[];
  openingName: string;
  /** A family shelf: each study's badge describes its match to another position. */
  fromFamily?: boolean;
  /** The board's page: flat rows, this many of them before "Show more", which
   *  folds away again. */
  rows?: number;
}

const INITIAL_DISPLAY_COUNT = 5;

const MATCH_REASON_LABELS: Record<Study['match']['reason'], string> = {
  'covers-position': 'Covers this variation',
  'line-context': 'Explores deeper lines',
};

const StudyCard: React.FC<{ study: Study; fromFamily: boolean }> = ({ study, fromFamily }) => (
  <div className={styles.studyCard}>
    <div className={styles.studyInfo}>
      <h4 className={styles.studyTitle}>{study.study_title}</h4>
      <div className={styles.studyMeta}>
        <span className={styles.author}>by {study.author}</span>
        <span className={styles.metaSeparator}>·</span>
        <span>
          {study.chapters_matched} {study.chapters_matched === 1 ? 'chapter' : 'chapters'}
        </span>
        <span className={styles.metaSeparator}>·</span>
        <span className={styles.platformBadge}>{study.platform}</span>
      </div>
      {study.match && !fromFamily && (
        <span
          className={`${styles.matchBadge} ${
            study.match.reason === 'covers-position' ? styles.matchBadgeVariation : ''
          }`}
        >
          {MATCH_REASON_LABELS[study.match.reason]}
        </span>
      )}
    </div>
    <a
      href={study.chapter_url || study.study_url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.openButton}
    >
      Open
      <svg
        className={styles.externalIcon}
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="currentColor"
      >
        <path d="M3.75 2a.75.75 0 0 0 0 1.5h6.69L2.72 11.22a.75.75 0 1 0 1.06 1.06L11.5 4.56v6.69a.75.75 0 0 0 1.5 0V2.75a.75.75 0 0 0-.75-.75H3.75Z" />
      </svg>
    </a>
  </div>
);

/** The whole row is the way in, and the chapter it opens is named on it. */
const StudyRow: React.FC<{ study: Study }> = ({ study }) => {
  const chapter = (study.chapter_title ?? '').replace(/^#\s*/, '');
  return (
    <a
      href={study.chapter_url || study.study_url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.studyRow}
    >
      <strong>{study.study_title}</strong>
      {chapter && chapter !== study.study_title && <span>{chapter}</span>}
      <span>{study.author} on Lichess</span>
    </a>
  );
};

const StudiesGallery: React.FC<StudiesGalleryProps> = ({
  studies,
  openingName: _openingName,
  fromFamily = false,
  rows,
}) => {
  const [showAll, setShowAll] = useState(false);

  if (!studies || studies.length === 0) {
    return null;
  }

  if (rows) {
    return (
      <div>
        {(showAll ? studies : studies.slice(0, rows)).map((study, index) => (
          <StudyRow key={`${study.study_url}-${index}`} study={study} />
        ))}
        {studies.length > rows && (
          <ShowMore all={showAll} more={studies.length - rows} onChange={setShowAll} />
        )}
      </div>
    );
  }

  const hasMore = studies.length > INITIAL_DISPLAY_COUNT;
  const displayedStudies = showAll ? studies : studies.slice(0, INITIAL_DISPLAY_COUNT);
  const remainingCount = studies.length - INITIAL_DISPLAY_COUNT;

  return (
    <div className={styles.gallery}>
      <div className={styles.studyList}>
        {displayedStudies.map((study, index) => (
          <StudyCard key={`${study.study_url}-${index}`} study={study} fromFamily={fromFamily} />
        ))}
      </div>

      {hasMore && !showAll && (
        <button className={styles.showMoreButton} onClick={() => setShowAll(true)}>
          Show {remainingCount} more {remainingCount === 1 ? 'study' : 'studies'}
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default StudiesGallery;
