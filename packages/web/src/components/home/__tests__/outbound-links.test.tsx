import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { Study } from '../../../lib/boardResources';
import { trackEvent } from '../../../lib/analytics';
import MasterGames from '../MasterGames';
import { SearchLinks } from '../SearchLinks';
import { StudyRows } from '../StudyRows';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('../../../hooks/useInView', () => ({ useInView: () => true }));
vi.mock('../../../hooks/useMasterGames', () => ({
  useMasterGames: () => ({
    answer: {
      failed: false,
      games: [{ id: 'a', winner: null, white: { name: 'Tal' }, black: { name: 'Fischer' } }],
    },
    retry: () => {},
  }),
}));
vi.mock('../../../lib/boardResources', () => ({
  useResources: () => ({
    answer: { courses: { searchLinks: { lichess: '#l', chessable: '#c' } } },
  }),
}));

beforeEach(() => vi.mocked(trackEvent).mockClear());

// They leave the site, so without an event the visit looks like nothing happened.
it('records a study, a master game and a search opened elsewhere', () => {
  const study = { study_title: 'Plans', study_url: '#s', chapter_url: '', author: 'x' } as Study;
  render(
    <>
      <StudyRows studies={[study]} first={3} />
      <MasterGames fen="x" />
      <SearchLinks fen="x" name="French Defense" />
    </>
  );
  fireEvent.click(screen.getByRole('link', { name: /Plans/ }));
  fireEvent.click(screen.getByRole('link', { name: /Tal/ }));
  fireEvent.click(screen.getByRole('link', { name: 'Chessable' }));
  expect(vi.mocked(trackEvent).mock.calls).toEqual([
    ['page_action', { what: 'study' }],
    ['page_action', { what: 'master_game' }],
    ['page_action', { what: 'search_elsewhere' }],
  ]);
});
