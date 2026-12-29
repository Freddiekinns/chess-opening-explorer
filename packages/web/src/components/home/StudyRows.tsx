import React, { useState } from 'react';
import type { Study } from '../detail/StudiesGallery';
import { ShowMore } from '../shared/ShowMore';
import styles from './StudyRows.module.css';

/** The whole row is the way in, and the chapter it opens is named on it. */
const StudyRow: React.FC<{ study: Study }> = ({ study }) => {
  const chapter = (study.chapter_title ?? '').replace(/^#\s*/, '');
  return (
    <a
      href={study.chapter_url || study.study_url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.row}
    >
      <strong>{study.study_title}</strong>
      {chapter && chapter !== study.study_title && <span>{chapter}</span>}
      <span>{study.author} on Lichess</span>
    </a>
  );
};

/** The studies as flat rows, the first few until the rest are asked for. */
export const StudyRows: React.FC<{ studies: Study[]; first: number }> = ({ studies, first }) => {
  const [all, setAll] = useState(false);
  return (
    <div>
      {(all ? studies : studies.slice(0, first)).map((study, index) => (
        <StudyRow key={`${study.study_url}-${index}`} study={study} />
      ))}
      {studies.length > first && (
        <ShowMore all={all} more={studies.length - first} onChange={setAll} />
      )}
    </div>
  );
};
