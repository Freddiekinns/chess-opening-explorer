import { useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { isVideoWatched, markVideoWatched } from '../lib/watchedVideos';

/**
 * A video that plays where it is (review V3): clicking the thumbnail swaps in a
 * youtube-nocookie iframe so the learner keeps the board in view — nothing is
 * loaded from YouTube until playback starts. Watched state persists in
 * localStorage.
 */
export function usePlayer(id: string) {
  const [playing, setPlaying] = useState(false);
  const [watched, setWatched] = useState(() => isVideoWatched(id));
  const play = () => {
    trackEvent('video_click', { via: 'play' });
    setPlaying(true);
    markVideoWatched(id);
    setWatched(true);
  };
  return { playing, watched, play };
}
