import React from 'react';
import { Video } from '../../../../shared/src/types/video.js';
import { trackEvent } from '../../lib/analytics';
import styles from './VideoPlayer.module.css';

const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const handleThumbnailError = (event: React.SyntheticEvent<HTMLImageElement, Event>): void => {
  const img = event.currentTarget;
  const currentSrc = img.src;

  // If maxresdefault.jpg fails, fallback to hqdefault.jpg
  if (currentSrc.includes('maxresdefault.jpg')) {
    img.src = currentSrc.replace('maxresdefault.jpg', 'hqdefault.jpg');
  }
  // If hqdefault.jpg fails, fallback to default.jpg
  else if (currentSrc.includes('hqdefault.jpg')) {
    img.src = currentSrc.replace('hqdefault.jpg', 'default.jpg');
  }
};

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);

interface VideoPlayerProps {
  video: Video;
  thumbnail: string;
  playing: boolean;
  onPlay: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, thumbnail, playing, onPlay }) =>
  playing ? (
    <div className={styles.playerContainer}>
      <iframe
        className={styles.player}
        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
        title={video.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  ) : (
    <button
      type="button"
      className={styles.thumbnailButton}
      onClick={onPlay}
      aria-label={`Play video: ${video.title}`}
    >
      <span className={styles.thumbnailContainer}>
        <img
          src={thumbnail}
          alt=""
          className={styles.thumbnail}
          loading="lazy"
          onError={handleThumbnailError}
        />
        <span className={styles.playOverlay}>
          <PlayIcon />
        </span>
        <span className={styles.duration}>{formatDuration(video.duration)}</span>
      </span>
    </button>
  );

/** An external link, for anyone who prefers watching on YouTube. */
export const VideoTitle: React.FC<{ video: Video }> = ({ video }) => (
  <h4 className={styles.title}>
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.titleLink}
      onClick={() => trackEvent('video_click', { via: 'youtube' })}
      title={`${video.title} — watch on YouTube`}
    >
      {video.title}
    </a>
  </h4>
);

export const WatchedChip = () => (
  <span className={styles.watchedChip}>
    <PlayIcon />
    Started
  </span>
);
