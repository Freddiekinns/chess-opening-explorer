import React from 'react';
import { VideoErrorBoundary } from '../shared/VideoErrorBoundary';
import { useResources } from '../../lib/boardResources';
import { studyShelfText, videoShelfText } from '../../lib/shelfText';
import { SearchLinks } from './SearchLinks';
import { StudyRows } from './StudyRows';
import { VideoRows } from './VideoRows';
import styles from './Shelf.module.css';

interface ShelfProps {
  /** The opening's page. Null until it is worth asking for. */
  fen: string | null;
  name: string;
  kind: 'videos' | 'studies';
  /** How many to show first. */
  first: number;
  /** On a phone the shelf is a section, and says what it is. */
  heading?: boolean;
}

/** Videos or studies for an opening: how specific they are, the first few, and
 *  the rest when asked for. */
export const Shelf: React.FC<ShelfProps> = ({ fen, name, kind, first, heading }) => {
  const { answer: data, failed, retry } = useResources(fen);
  const videos = data?.videos ?? [];
  const studies = data?.courses?.courses ?? [];
  const count = kind === 'videos' ? videos.length : studies.length;

  return (
    <>
      {heading && (
        <h2>
          {kind === 'videos' ? 'Videos' : 'Studies'}
          {count > 0 && ` (${count})`}
        </h2>
      )}
      {failed ? (
        <p className={styles.note}>
          The {kind} didn&rsquo;t load.{' '}
          <button type="button" onClick={retry}>
            Try again
          </button>
        </p>
      ) : !data ? (
        <p className={styles.note} role="status">
          Loading {kind}…
        </p>
      ) : count === 0 ? (
        <p className={styles.note}>No {kind} for this opening yet.</p>
      ) : (
        <>
          <p className={styles.note}>
            {kind === 'videos'
              ? videoShelfText(videos, data.videoContext)
              : studyShelfText(studies, data.courses)}
          </p>
          {/* Keyed by opening, so the next one's list starts folded. */}
          {kind === 'videos' ? (
            <VideoErrorBoundary key={fen}>
              <VideoRows videos={videos} first={first} />
            </VideoErrorBoundary>
          ) : (
            <StudyRows key={fen} studies={studies} first={first} />
          )}
        </>
      )}
      {/* A phone has them once, at the end of the page. */}
      {kind === 'studies' && !heading && <SearchLinks fen={fen} name={name} />}
    </>
  );
};

export default Shelf;
