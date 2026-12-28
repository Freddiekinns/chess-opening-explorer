/**
 * The videos and studies one position shows, each with its family fallback.
 * The page endpoint answers with these, and the web build writes them to static
 * files for the home page's board (packages/web/vite-plugins/staticData.ts), so
 * the two shelves cannot disagree.
 */
const { getVariationWords, titleMentionsVariation } = require('../utils/variation-words');

/**
 * Match-reason annotation (review V2): on sub-variation pages, badge each
 * exact-position video "variation" (title mentions the variation) or
 * "family" (background material). Family-root pages get no badge — there is
 * no variation to cover.
 */
function annotateMatchReason(videos, openingName) {
  const variationWords = getVariationWords(openingName || '');
  if (variationWords.length === 0) return videos;
  return videos.map((video) => ({
    ...video,
    matchReason: titleMentionsVariation(video.title, variationWords) ? 'variation' : 'family',
  }));
}

function positionResources({ videoAccessService, courseService, familyResourceService }) {
  const familyOf = (familyId) => {
    const meta = familyResourceService.getFamily(familyId);
    return { id: familyId, name: (meta && meta.display_name) || familyId };
  };

  /**
   * Videos for a position with family fallback (review V1): exact-position
   * matches when they exist, otherwise the family's best videos, honestly
   * attributed via `source` + `family` so the UI can label the shelf.
   */
  async function getVideosWithFallback(fen, openingName) {
    const exact = await videoAccessService.getVideosForPosition(fen);
    if (exact.length > 0) {
      return { videos: annotateMatchReason(exact, openingName), source: 'position', family: null };
    }

    const familyId = familyResourceService.getFamilyIdForFen(fen);
    const familyVideos = familyResourceService.getFamilyVideos(familyId);
    if (familyVideos.length === 0) return { videos: [], source: 'none', family: null };
    return {
      videos: familyVideos.map((video) => ({ ...video, matchReason: 'family' })),
      source: 'family',
      family: familyOf(familyId),
    };
  }

  /** Studies for a position, with the same family fallback, and where to look for more. */
  async function getCourses(fen, openingName) {
    const searchLinks = courseService.getSearchLinks(openingName || null);
    const exact = await courseService.getCoursesByFen(fen);
    if (exact.length > 0) return { courses: exact, searchLinks, source: 'position', family: null };

    const familyId = familyResourceService.getFamilyIdForFen(fen);
    const familyCourses = await familyResourceService.getFamilyCourses(familyId);
    if (familyCourses.length === 0) {
      return { courses: [], searchLinks, source: 'none', family: null };
    }
    return { courses: familyCourses, searchLinks, source: 'family', family: familyOf(familyId) };
  }

  return { getVideosWithFallback, getCourses };
}

module.exports = { positionResources };
