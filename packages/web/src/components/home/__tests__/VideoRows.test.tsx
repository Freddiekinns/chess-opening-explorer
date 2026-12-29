import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { VideoRows } from '../VideoRows';
import { trackEvent } from '../../../lib/analytics';
import { Video } from '../../../../../shared/src/types/video';

const mockVideos: Video[] = [
  {
    id: 'test-video-1',
    title: 'Test Chess Opening Video',
    channel: 'Chess Master',
    duration: 600,
    views: 50000,
    published: '2023-01-01T00:00:00Z',
    thumbnail: 'https://example.com/thumb1.jpg',
    url: 'https://youtube.com/watch?v=test1',
    score: 95,
  },
  {
    id: 'test-video-2',
    title: 'Advanced Opening Strategies',
    channel: 'Pro Chess',
    duration: 1200,
    views: 2500000,
    published: '2023-06-15T12:00:00Z',
    thumbnail: 'https://example.com/thumb2.jpg',
    url: 'https://youtube.com/watch?v=test2',
    score: 88,
  },
];

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));

describe('VideoRows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(trackEvent).mockClear();
  });

  // Nobody clicking a video means nothing until we know whether anyone saw one.
  // The test IntersectionObserver reports every element as in view.
  it('reports the list once per set of videos when it comes into view', () => {
    const views = () =>
      vi.mocked(trackEvent).mock.calls.filter(([name]) => name === 'video_gallery_view');
    const { rerender } = render(<VideoRows videos={mockVideos} first={3} />);
    expect(views()).toEqual([['video_gallery_view', { videos: 2 }]]);

    rerender(<VideoRows videos={[...mockVideos]} first={3} />);
    expect(views()).toHaveLength(1);

    // The page keeps the list mounted when it moves to another opening.
    rerender(<VideoRows videos={mockVideos.slice(0, 1)} first={3} />);
    expect(views()).toEqual([
      ['video_gallery_view', { videos: 2 }],
      ['video_gallery_view', { videos: 1 }],
    ]);
  });

  it('should format duration correctly', () => {
    render(<VideoRows videos={mockVideos} first={3} />);

    expect(screen.getByText('10:00')).toBeInTheDocument(); // 600 seconds
    expect(screen.getByText('20:00')).toBeInTheDocument(); // 1200 seconds
  });

  it('should keep the title as an external YouTube link', () => {
    render(<VideoRows videos={mockVideos} first={3} />);

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', 'https://youtube.com/watch?v=test1');
    expect(links[0]).toHaveAttribute('target', '_blank');
    expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('names the channel and the year, and leaves out a year it cannot read', () => {
    render(
      <VideoRows videos={[mockVideos[0], { ...mockVideos[1], published: 'soon' }]} first={3} />
    );
    expect(screen.getByText('Chess Master, 2023')).toBeInTheDocument();
    expect(screen.getByText('Pro Chess')).toBeInTheDocument();
  });

  it('shows the first few until the rest are asked for', () => {
    render(<VideoRows videos={mockVideos} first={1} />);
    expect(screen.queryByText('Advanced Opening Strategies')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /more/i }));
    expect(screen.getByText('Advanced Opening Strategies')).toBeInTheDocument();
  });

  describe('in-place player + watched state (review V3)', () => {
    it('swaps the thumbnail for a youtube-nocookie iframe on play', () => {
      render(<VideoRows videos={mockVideos} first={3} />);

      fireEvent.click(screen.getByRole('button', { name: 'Play video: Test Chess Opening Video' }));

      const iframe = screen.getByTitle('Test Chess Opening Video');
      expect(iframe.tagName).toBe('IFRAME');
      expect(iframe).toHaveAttribute(
        'src',
        'https://www.youtube-nocookie.com/embed/test-video-1?autoplay=1&rel=0'
      );
      // The other card keeps its thumbnail button
      expect(
        screen.getByRole('button', { name: 'Play video: Advanced Opening Strategies' })
      ).toBeInTheDocument();
    });

    it('remembers a started video in localStorage and shows the chip', () => {
      render(<VideoRows videos={mockVideos} first={3} />);
      expect(screen.queryByText('Started')).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Play video: Test Chess Opening Video' }));
      // All we know is that play was pressed, a second into 47 minutes or not.
      expect(screen.getByText('Started')).toBeInTheDocument();
      expect(screen.queryByText('Watched')).not.toBeInTheDocument();

      const stored = JSON.parse(localStorage.getItem('openingbook:watched-videos') || '{}');
      expect(Object.keys(stored)).toContain('test-video-1');
    });

    it('shows the chip on mount for videos started before', () => {
      localStorage.setItem(
        'openingbook:watched-videos',
        JSON.stringify({ 'test-video-2': Date.now() })
      );
      render(<VideoRows videos={mockVideos} first={3} />);
      expect(screen.getByText('Started')).toBeInTheDocument();
    });
  });
});
