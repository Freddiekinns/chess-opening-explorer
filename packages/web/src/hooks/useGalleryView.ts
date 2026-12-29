import { useEffect, useRef } from 'react';
import type { Video } from '../../../shared/src/types/video.js';
import { trackEvent } from '../lib/analytics';

/** The denominator for video_click: were these ever on screen? Once per set of
 *  videos, because the page keeps them mounted from one opening to the next. */
export function useGalleryView(videos: Video[]) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const videoKey = videos?.map((video) => video.id).join(',') ?? '';
  useEffect(() => {
    const el = galleryRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const count = videoKey.split(',').length;
    const observer = new IntersectionObserver((entries, obs) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        trackEvent('video_gallery_view', { videos: count });
        obs.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [videoKey]);
  return galleryRef;
}
