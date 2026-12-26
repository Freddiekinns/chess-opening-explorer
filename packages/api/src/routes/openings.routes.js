const express = require('express');
const ECOService = require('../services/eco-service');
const TreeService = require('../services/tree-service');
const VideoAccessService = require('../services/video-access-service');
const searchService = require('../services/search-service');
const CourseService = require('../services/course-service');
const BrowseService = require('../services/browse-service');
const styleTags = require('../services/style-tags-service');
const bandStats = require('../services/band-stats-service');
const positionStats = require('../services/position-stats-service');
const playThrough = require('../services/play-through-service');
const namedLines = require('../services/named-lines-service');
const { waysOn } = require('../services/practice-ways-service');
const { nameQualifiers } = require('../services/name-qualifiers');
const { sharedNameFens } = require('../services/shared-names');
const {
  getStatsForFen,
  validatePopularityStats,
} = require('../services/popularity-stats-service');
const { FamilyResourceService } = require('../services/family-resource-service');
const { getVariationWords, titleMentionsVariation } = require('../utils/variation-words');

const router = express.Router();
const ecoService = new ECOService();
const treeService = new TreeService();
const videoAccessService = new VideoAccessService();
const courseService = new CourseService();
const browseService = new BrowseService();
const familyResourceService = new FamilyResourceService({
  ecoService,
  videoAccessService,
  courseService,
});

/**
 * A search result, cut to what a search row is made of.
 *
 * The service returns whole opening records — `analysis_json` and all — so
 * twenty results were 55 KB of JSON to draw twenty lines of name, ECO code and
 * moves. A dropdown repaints on every keystroke and most of these are read on a
 * phone, so the description nobody rendered was the largest part of the cost of
 * searching. `games_analyzed` stays because the client ranks with it;
 * `searchScore` because the client promotes saved openings within a tie.
 */
function toSearchResult(opening, band = null) {
  return {
    fen: opening.fen,
    name: opening.name,
    eco: opening.eco,
    moves: opening.moves || '',
    // Ranked by a band, the count shown is that band's (null when too thin).
    games_analyzed: band ? (bandStats.forFen(opening.fen, band)?.g ?? null) : opening.games_analyzed,
    name_qualifier: opening.name_qualifier,
    searchScore: opening.searchScore,
  };
}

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

/**
 * Videos for a position with family fallback (review V1): exact-position
 * matches when they exist, otherwise the family's best videos, honestly
 * attributed via `source` + `family` so the UI can label the shelf.
 */
function getVideosWithFallback(fen, openingName) {
  return videoAccessService.getVideosForPosition(fen).then((exact) => {
    if (exact.length > 0) {
      return {
        videos: annotateMatchReason(exact, openingName),
        source: 'position',
        family: null,
      };
    }

    const familyId = familyResourceService.getFamilyIdForFen(fen);
    const familyVideos = familyResourceService.getFamilyVideos(familyId);
    if (familyVideos.length === 0) {
      return { videos: [], source: 'none', family: null };
    }

    const familyMeta = familyResourceService.getFamily(familyId);
    return {
      videos: familyVideos.map((video) => ({ ...video, matchReason: 'family' })),
      source: 'family',
      family: { id: familyId, name: (familyMeta && familyMeta.display_name) || familyId },
    };
  });
}

/**
 * Studies for a position with the same family fallback as videos.
 */
async function getCoursesWithFallback(fen) {
  const exact = await courseService.getCoursesByFen(fen);
  if (exact.length > 0) {
    return { courses: exact, source: 'position', family: null };
  }

  const familyId = familyResourceService.getFamilyIdForFen(fen);
  const familyCourses = await familyResourceService.getFamilyCourses(familyId);
  if (familyCourses.length === 0) {
    return { courses: [], source: 'none', family: null };
  }

  const familyMeta = familyResourceService.getFamily(familyId);
  return {
    courses: familyCourses,
    source: 'family',
    family: { id: familyId, name: (familyMeta && familyMeta.display_name) || familyId },
  };
}

/**
 * @route GET /api/openings/fen/:fen/tree
 * @desc Get full tree context (ancestors, siblings, children) for an opening
 * @param {string} fen - FEN string (URL encoded)
 */
router.get('/fen/:fen/tree', (req, res) => {
  try {
    const { fen } = req.params;
    const decodedFen = decodeURIComponent(fen);

    const treeContext = treeService.getTreeContext(decodedFen);
    if (!treeContext) {
      return res.status(404).json({ success: false, error: 'Opening not found for this position' });
    }

    res.json({ success: true, data: treeContext });
  } catch (error) {
    console.error('Tree context error:', error);
    res.status(500).json({ success: false, error: 'Failed to load tree context' });
  }
});

/**
 * @route GET /api/openings/fen/:fen/tree/children
 * @desc Get children of an opening (lazy-load for tree expansion)
 * @param {string} fen - FEN string (URL encoded)
 */
router.get('/fen/:fen/tree/children', (req, res) => {
  try {
    const { fen } = req.params;
    const decodedFen = decodeURIComponent(fen);

    const result = treeService.getChildren(decodedFen);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Opening not found for this position' });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Tree children error:', error);
    res.status(500).json({ success: false, error: 'Failed to load tree children' });
  }
});

// The pages whose <title> carries their move list, as the middleware writes it.
// Built once per instance from records ECOService already holds. Best-effort,
// like the page's other secondary data: a title flag must never take the page
// down, and a failed build is retried on the next request rather than cached.
let sharedNames = null;
const sharesName = (fen) => {
  try {
    if (!sharedNames) sharedNames = sharedNameFens(ecoService.getAllOpenings());
    return sharedNames.has(fen);
  } catch {
    return false;
  }
};

/**
 * @route GET /api/openings/page/:fen
 * @desc Aggregate payload for the opening detail page — opening, stats,
 *       videos, courses and tree context in ONE serverless invocation.
 *       Replaces the page's previous 5-call fan-out across 4 functions
 *       (each with its own cold start); the services are all in-process.
 * @param {string} fen - FEN string (URL encoded)
 */
router.get('/page/:fen', async (req, res) => {
  try {
    const { fen } = req.params;
    const decodedFen = decodeURIComponent(fen);

    const opening = ecoService.getOpeningByFEN(decodedFen);
    if (!opening) {
      return res.status(404).json({
        success: false,
        error: 'Opening not found for this position',
      });
    }

    // Secondary sections are best-effort: a failure in one must not take the
    // whole page down (mirrors the old behaviour, where each fetch failed
    // independently on the client).
    const safe = async (fn, fallback) => {
      try {
        const value = await fn();
        return value === undefined ? fallback : value;
      } catch {
        return fallback;
      }
    };

    const [stats, videoResult, courses, tree] = await Promise.all([
      safe(() => {
        const s = getStatsForFen(decodedFen);
        return s && validatePopularityStats(s) ? { ...s, window: bandStats.window() } : null;
      }, null),
      safe(
        () => getVideosWithFallback(decodedFen, opening.name),
        { videos: [], source: 'none', family: null }
      ),
      safe(
        async () => {
          const courseResult = await getCoursesWithFallback(decodedFen);
          return {
            courses: courseResult.courses,
            searchLinks: courseService.getSearchLinks(opening.name || null),
            source: courseResult.source,
            family: courseResult.family,
          };
        },
        { courses: [], searchLinks: null, source: 'none', family: null }
      ),
      safe(() => treeService.getTreeContext(decodedFen), null),
    ]);

    // Every Lichess band, here and one move back (the book's "Instead of"
    // rows), so the page needs no explorer request and a level switch is
    // instant. Masters still comes from the explorer.
    const ancestors = (tree && tree.ancestors) || [];
    const parentFen = ancestors.length > 0 ? ancestors[ancestors.length - 1].fen : null;

    res.json({
      success: true,
      data: {
        opening: {
          ...opening,
          style_profile: styleTags.profileFor(decodedFen),
          ...(sharesName(decodedFen) && { shares_name: true }),
        },
        stats,
        videos: videoResult.videos,
        videoContext: { source: videoResult.source, family: videoResult.family },
        courses,
        tree,
        bands: positionStats.bandsFor(decodedFen),
        parentBands: parentFen ? positionStats.bandsFor(parentFen) : null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/openings/line-bands?fens=<fen>|<fen>|…
 * @desc Every Lichess band at each position along a line, in order, top six
 * moves per band. For the play-through (behind `?lab=playthrough`);
 * a lookup in the position-stats shards, no computation.
 */
const LINE_BANDS_MAX = 40;
const LINE_BANDS_TOP = 6;

router.get('/line-bands', (req, res) => {
  const fens = typeof req.query.fens === 'string' ? req.query.fens.split('|') : [];
  if (fens.length === 0 || fens.length > LINE_BANDS_MAX) {
    return res
      .status(400)
      .json({ success: false, error: `Expected 1–${LINE_BANDS_MAX} FENs separated by |` });
  }
  const data = fens.map((fen) => {
    const bands = positionStats.bandsFor(fen);
    if (!bands) return { fen, bands: null };
    const trimmed = Object.fromEntries(
      Object.entries(bands).map(([band, result]) => [
        band,
        result ? { ...result, moves: result.moves.slice(0, LINE_BANDS_TOP) } : null,
      ])
    );
    return { fen, bands: trimmed };
  });
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  res.json({ success: true, data });
});

/**
 * @route GET /api/openings/lines-from?moves=<san san …>|<san san …>|…
 * @desc For each run of moves, the named lines that start with it and go 3–6
 * plies further, most played first. For the end of a practice line (`?lab=lineend`).
 */
const LINES_FROM_MAX = 4;

router.get('/lines-from', (req, res) => {
  const prefixes = typeof req.query.moves === 'string' ? req.query.moves.split('|') : [];
  if (prefixes.length > LINES_FROM_MAX || !prefixes[0] || prefixes.some((p) => p.length > 400)) {
    return res
      .status(400)
      .json({ success: false, error: `Expected 1–${LINES_FROM_MAX} runs of moves separated by |` });
  }
  const eco = ecoService.loadECOData();
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  res.json({ success: true, data: prefixes.map((p) => namedLines.linesFrom(eco, p)) });
});

/**
 * @route GET /api/openings/play-through/:fen?level=1400
 * @desc The play-through's test step for one page at one level: puzzles near
 * the line and surprises off it. A lookup in api/data/play-through/, so the
 * answer changes only with a deploy.
 */
router.get('/play-through/:fen', (req, res) => {
  const level = req.query.level || '1400';
  if (!playThrough.LEVELS.includes(level)) {
    return res
      .status(400)
      .json({ success: false, error: `level must be one of ${playThrough.LEVELS.join(', ')}` });
  }
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  res.json({ success: true, data: playThrough.forPage(req.params.fen, level) });
});

/**
 * @route GET /api/openings/practice-ways/:fen?side=white&level=1400
 * @desc Where a learner's practice can go on from the end of a named line: up to
 * three named lines, by what the level plays (`?lab=lineend`). Empty when none has a name.
 */
const WAYS_LEVELS = [...playThrough.LEVELS, 'all'];

router.get('/practice-ways/:fen', (req, res) => {
  const { side = 'white', level = '1400' } = req.query;
  if (!WAYS_LEVELS.includes(level) || !['white', 'black'].includes(side)) {
    return res.status(400).json({
      success: false,
      error: `level must be one of ${WAYS_LEVELS.join(', ')}, and side white or black`,
    });
  }
  const sources = {
    tree: treeService,
    stats: positionStats,
    ecoData: ecoService.loadECOData(),
  };
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  res.json({ success: true, data: waysOn(sources, req.params.fen, side, level) });
});

/**
 * @route GET /api/openings/random
 * @desc Get random opening for training
 */
router.get('/random', (req, res) => {
  try {
    const opening = ecoService.getRandomOpening();

    res.json({
      success: true,
      data: opening,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// The search index, built once per process and sliced per request
let searchIndexCache = null;
let searchIndexCacheTime = null;
const SEARCH_INDEX_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * @route GET /api/openings/browse
 * @desc  Filtered, sorted, paginated openings PLUS the facet counts for the
 *        filter bar — computed over the same corpus in the same request, so
 *        the count on screen and the grid contents cannot disagree. Today's
 *        landing page takes its category counts from one fetch and its grid
 *        from another, which is why they never reconcile.
 * @param {string} level  - Beginner | Intermediate | Advanced
 * @param {string} style  - solid | sharp | gambit | dubious | system | offbeat
 * @param {string} family - family_id from families.json (or `uncategorised`)
 * @param {string} sort   - popular (default) | name
 * @param {number} page     - 1-based, default 1
 * @param {number} pageSize - default 24, hard max 48
 */
router.get('/browse', (req, res) => {
  try {
    const config = browseService.getConfig();
    const { level, style, family, sort, page, pageSize, band } = req.query;

    // Unknown values are rejected rather than ignored: a silent empty result is
    // indistinguishable from a genuine empty filter and sends the client
    // hunting for a data bug.
    const reject = (field, value) =>
      res.status(400).json({
        success: false,
        error: `Unknown ${field}: ${value}`,
      });

    // Matched case-insensitively, then canonicalised. These values live in the
    // URL — shared, bookmarked, retyped — and the casing the corpus happens to
    // use differs per facet ("Beginner", but "aggressive"). A case slip is a
    // typo, not an unknown filter, and used to blank the whole grid.
    const canonical = (values, value) =>
      values.find((candidate) => candidate.toLowerCase() === value.toLowerCase());

    const levelValue = level && canonical(config.levels.map((l) => l.value), level);
    if (level && !levelValue) return reject('level', level);

    // A style from before the taxonomy still filters, on its nearest value.
    // Own keys only: an inherited name ("constructor") is not an alias.
    const retired = config.retiredStyles || {};
    const lower = style && style.toLowerCase();
    const styleKey = style && (Object.hasOwn(retired, lower) ? retired[lower] : style);
    const styleValue = styleKey && canonical(config.styles.map((s) => s.value), styleKey);
    if (style && !styleValue) return reject('style', style);

    const sortValue = sort && canonical(config.sorts.map((s) => s.value), sort);
    if (sort && !sortValue) return reject('sort', sort);

    const familyValue = family && canonical([...browseService.familyIds()], family);
    if (family && !familyValue) return reject('family', family);

    const result = browseService.browse({
      level: levelValue || null,
      style: styleValue || null,
      family: familyValue || null,
      sort: sortValue || config.defaultSort,
      page,
      pageSize,
      // Unlike the facets, an unknown band is ignored: Masters is a level the
      // detail page saves, but browse has no data for it, so it ranks as All.
      band: bandStats.isBand(band) ? band : null,
    });

    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Browse error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to browse openings',
    });
  }
});

/**
 * @route GET /api/openings/search-index
 * @desc Get lightweight search index for client-side search (names and ECO codes only)
 * @param {number} limit - Max results to return (default: all, can limit for faster initial load)
 */
function withPopularity(rows) {
  return {
    rows,
    byPopularity: [...rows].sort((a, b) => (b.games_analyzed || 0) - (a.games_analyzed || 0)),
  };
}

router.get('/search-index', (req, res) => {
  try {
    const startTime = Date.now();
    const { limit, fields } = req.query;
    const isLookupOnly = fields === 'lookup';
    // Ranked by your level (#205): the band's games stand in for
    // games_analyzed, so the client ranks the slice with no change of shape.
    const band = bandStats.isBand(req.query.band) ? req.query.band : null;

    // A positive whole number or nothing. `-5` used to slice to all but five
    // openings, and `0` or `lots` to the whole index.
    const maxResults = limit === undefined ? null : Number(limit);
    if (maxResults !== null && !(Number.isInteger(maxResults) && maxResults > 0)) {
      return res.status(400).json({
        success: false,
        error: 'limit must be a positive whole number',
      });
    }

    // Built once and sliced per request. The cache used to be keyed on the raw
    // `?limit` string and never evicted, so every distinct value held its own
    // copy of the index, and its one timestamp, reset by each new key, kept
    // older entries alive past their TTL.
    const now = Date.now();
    const cached =
      searchIndexCache !== null && now - searchIndexCacheTime < SEARCH_INDEX_CACHE_TTL;

    if (!cached) {
      // Create lightweight index with only essential search fields
      const openings = ecoService.getAllOpenings();
      const qualifiers = nameQualifiers(openings);
      const rows = openings.map((opening) => ({
        fen: opening.fen,
        name: opening.name,
        eco: opening.eco,
        moves: opening.moves || '',
        // Only include games_analyzed if available for sorting
        ...(opening.games_analyzed && { games_analyzed: opening.games_analyzed }),
        family_id: opening.family_id,
        ...(qualifiers.has(opening.fen) && { name_qualifier: qualifiers.get(opening.fen) }),
      }));
      searchIndexCache = { all: withPopularity(rows) };
      searchIndexCacheTime = now;
    }

    // One build, one ranked copy per band, made on first ask.
    if (band && !searchIndexCache[band]) {
      searchIndexCache[band] = withPopularity(
        searchIndexCache.all.rows.map(({ games_analyzed: _all, ...row }) => {
          const games = bandStats.forFen(row.fen, band)?.g;
          return games ? { ...row, games_analyzed: games } : row;
        })
      );
    }

    const { rows, byPopularity } = searchIndexCache[band || 'all'];

    // If limit specified, take the top N by games_analyzed
    let searchIndex = maxResults ? byPopularity.slice(0, maxResults) : rows;
    if (isLookupOnly) {
      // The lookup variant is FEN → name only
      searchIndex = searchIndex.map(({ fen, name, eco }) => ({ fen, name, eco }));
    }

    const searchTime = `${Date.now() - startTime}ms`;

    res.json({
      success: true,
      data: searchIndex,
      count: searchIndex.length,
      total_available: rows.length,
      searchTime: cached ? `${searchTime} (cached)` : searchTime,
      note: maxResults
        ? `Top ${searchIndex.length} popular openings for search`
        : 'Complete search index',
      cached,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @route GET /api/openings/all
 * @desc Retired (TASK011): the 24.8 MB full-dataset payload amplified crawler
 *       traffic into origin-transfer bills. Use /search-index or /semantic-search.
 */
router.get('/all', (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.status(410).json({
    success: false,
    error: 'Gone. Use /api/openings/search-index or /api/openings/semantic-search.',
  });
});

/**
 * @route GET /api/openings/semantic-search
 * @desc Enhanced semantic search with natural language understanding
 * @param {string} q - Search query (natural language)
 * @param {number} limit - Max results to return (default: 20, max: 50)
 * @param {number} offset - Pagination offset (default: 0)
 */
router.get('/semantic-search', async (req, res) => {
  try {
    const { q, limit = 20, offset = 0 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters long',
      });
    }

    const startTime = Date.now();
    const maxResults = Math.min(parseInt(limit) || 20, 50);
    const pageOffset = Math.max(parseInt(offset) || 0, 0);
    const band = bandStats.isBand(req.query.band) ? req.query.band : null;

    // Use the enhanced search service
    const searchResults = await searchService.search(q, {
      limit: maxResults,
      offset: pageOffset,
      ...(band && { band }),
    });

    const searchTime = Date.now() - startTime;
    // A level word in the query ranks by its own band (#206), and the counts
    // shown must be that band's.
    const rankedBand = searchResults.band || band;

    res.json({
      success: true,
      data: searchResults.results.map((opening) => toSearchResult(opening, rankedBand)),
      count: searchResults.results.length,
      totalResults: searchResults.totalResults,
      hasMore: searchResults.hasMore,
      searchTime: `${searchTime}ms`,
      searchType: searchResults.searchType || 'semantic',
      queryIntent: searchResults.queryIntent,
      band: rankedBand,
      query: q,
    });
  } catch (error) {
    console.error('Semantic search error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
