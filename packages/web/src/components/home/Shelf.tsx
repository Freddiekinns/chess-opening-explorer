import React from 'react';
import { ExternalLink } from 'lucide-react';
import VideoGallery from '../detail/VideoGallery';
import StudiesGallery from '../detail/StudiesGallery';
import { VideoErrorBoundary } from '../shared/VideoErrorBoundary';
import { useResources } from '../../lib/boardResources';
import { studyShelfText, videoShelfText } from '../../lib/shelfText';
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
  const links = data?.courses?.searchLinks;
  const search = kind === 'studies' && links && (
    <div className={styles.searches}>
      {[
        [
          'YouTube',
          `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} chess opening`)}`,
        ],
        ['Lichess Studies', links.lichess],
        ['Chessable', links.chessable],
      ].map(([site, href]) => (
        <a key={site} href={href} target="_blank" rel="noopener noreferrer">
          Search {site}
          <ExternalLink size={11} aria-hidden="true" />
        </a>
      ))}
    </div>
  );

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
              <VideoGallery videos={videos} hideTitle rows={first} />
            </VideoErrorBoundary>
          ) : (
            <StudiesGallery key={fen} studies={studies} openingName={name} rows={first} />
          )}
        </>
      )}
      {search}
    </>
  );
};

export default Shelf;
