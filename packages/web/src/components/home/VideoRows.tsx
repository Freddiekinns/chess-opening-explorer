import React, { useState } from 'react';
import { Video } from '../../../../shared/src/types/video.js';
import { useGalleryView } from '../../hooks/useGalleryView';
import { usePlayer } from '../../hooks/usePlayer';
import { VideoPlayer, VideoTitle, WatchedChip } from '../detail/VideoGallery';
import { ShowMore } from '../shared/ShowMore';
import styles from './VideoRows.module.css';

const VideoRow: React.FC<{ video: Video }> = ({ video }) => {
  const { playing, watched, play } = usePlayer(video.id);
  return (
    <div className={`${styles.row} ${playing ? styles.playing : ''}`}>
      <VideoPlayer
        video={video}
        thumbnail={video.thumbnail.replace(/\/(hq|mq)?default\.jpg/, '/mqdefault.jpg')}
        playing={playing}
        onPlay={play}
      />
      <div className={styles.text}>
        <VideoTitle video={video} />
        <p className={styles.byline}>
          {[video.channel, video.published?.match(/^\d{4}/)?.[0]].filter(Boolean).join(', ')}
          {watched && <WatchedChip />}
        </p>
      </div>
    </div>
  );
};

/** The videos as flat rows, the first few until the rest are asked for. */
export const VideoRows: React.FC<{ videos: Video[]; first: number }> = ({ videos, first }) => {
  const [all, setAll] = useState(false);
  const list = useGalleryView(videos);
  return (
    <div ref={list}>
      {(all ? videos : videos.slice(0, first)).map((video) => (
        <VideoRow key={video.id} video={video} />
      ))}
      {videos.length > first && (
        <ShowMore all={all} more={videos.length - first} onChange={setAll} />
      )}
    </div>
  );
};
