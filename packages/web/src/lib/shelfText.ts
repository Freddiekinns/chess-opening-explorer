import type { Video } from '../../../shared/src';
import type { Study } from '../components/detail/StudiesGallery';

/** Where a shelf came from: the opening's own position, or its family. */
interface Shelf {
  source: 'position' | 'family' | 'none';
  family?: { id?: string; name: string } | null;
}

/** How specific a shelf's matches are, said before the learner opens one. */
function shelfText(exact: number, shelf: Shelf | null | undefined, otherwise: string): string {
  if (shelf?.source === 'family' && shelf.family) {
    return `From the wider ${shelf.family.name} family`;
  }
  if (exact === 1) return '1 covers this exact variation';
  if (exact > 1) return `${exact} cover this exact variation`;
  return otherwise;
}

export const videoShelfText = (videos: Video[], shelf?: Shelf | null) =>
  shelfText(
    videos.filter((video) => video.matchReason === 'variation').length,
    shelf,
    'Matched to this opening'
  );

export const studyShelfText = (studies: Study[], shelf?: Shelf | null) =>
  shelfText(
    studies.filter((study) => study.match?.reason === 'covers-position').length,
    shelf,
    'Curated Lichess studies'
  );
