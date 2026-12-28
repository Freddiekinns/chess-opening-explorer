import React from 'react';
import VideoGallery from '../detail/VideoGallery';
import StudiesGallery from '../detail/StudiesGallery';
import { VideoErrorBoundary } from '../shared/VideoErrorBoundary';
import { useResources, type ShelfSource } from '../../lib/boardResources';
import styles from './OpeningPanel.module.css';

interface ResourcesTabProps {
  fen: string;
  name: string;
  kind: 'videos' | 'studies';
}

/** Videos or studies for the opening on the board. The page fetches them ahead,
 *  so they are normally here when the tab is opened. The words for a family's shelf are the opening page's. */
const ResourcesTab: React.FC<ResourcesTabProps> = ({ fen, name, kind }) => {
  const { answer: data, failed, retry } = useResources(fen);
  if (!data) {
    return failed ? (
      <p className={styles.note}>
        The {kind} didn&rsquo;t load.{' '}
        <button type="button" className={styles.textButton} onClick={retry}>
          Try again
        </button>
      </p>
    ) : (
      <p className={styles.note} role="status">
        Loading {kind}…
      </p>
    );
  }

  const familyNote = (context: ShelfSource | null | undefined) =>
    context?.source === 'family' &&
    context.family && (
      <p className={styles.note}>
        No {kind} focus on this exact position yet. These are from the {context.family.name} family.
      </p>
    );

  if (kind === 'videos') {
    return data.videos.length === 0 ? (
      <p className={styles.note}>No videos for this opening yet.</p>
    ) : (
      <>
        {familyNote(data.videoContext)}
        <VideoErrorBoundary>
          <VideoGallery videos={data.videos} hideTitle />
        </VideoErrorBoundary>
      </>
    );
  }

  const studies = data.courses?.courses ?? [];
  const links = data.courses?.searchLinks;
  return (
    <>
      {studies.length === 0 ? (
        <p className={styles.note}>No studies for this opening yet.</p>
      ) : (
        <>
          {familyNote(data.courses)}
          <StudiesGallery
            studies={studies}
            openingName={name}
            fromFamily={data.courses?.source === 'family'}
          />
        </>
      )}
      {links && (
        <p className={styles.note}>
          Look for more on{' '}
          <a href={links.lichess} target="_blank" rel="noopener noreferrer">
            Lichess
          </a>{' '}
          or{' '}
          <a href={links.chessable} target="_blank" rel="noopener noreferrer">
            Chessable
          </a>
          .
        </p>
      )}
    </>
  );
};

export default ResourcesTab;
