/**
 * The rows a browser searches: name, ECO code, moves and how often each opening
 * is played. `/api/openings/search-index` answers with them, and the web build
 * writes the slices it asks for to static files
 * (packages/web/vite-plugins/staticData.ts).
 */
const bandStats = require('./band-stats-service');
const { nameQualifiers } = require('./name-qualifiers');

const TTL_MS = 5 * 60 * 1000;

// Built once per process and sliced per request, with one ranked copy per band
// made on first ask. The cache used to be keyed on the raw `?limit` string and
// never evicted, so every distinct value held its own copy of the index.
let cache = null;
let cachedAt = 0;

function withPopularity(rows) {
  return {
    rows,
    byPopularity: [...rows].sort((a, b) => (b.games_analyzed || 0) - (a.games_analyzed || 0)),
  };
}

function build(ecoService) {
  const openings = ecoService.getAllOpenings();
  const qualifiers = nameQualifiers(openings);
  return withPopularity(
    openings.map((opening) => ({
      fen: opening.fen,
      name: opening.name,
      eco: opening.eco,
      moves: opening.moves || '',
      // Only include games_analyzed if available for sorting
      ...(opening.games_analyzed && { games_analyzed: opening.games_analyzed }),
      family_id: opening.family_id,
      ...(qualifiers.has(opening.fen) && { name_qualifier: qualifiers.get(opening.fen) }),
    }))
  );
}

/**
 * @param {{band?: string|null, limit?: number|null}} options `limit` takes the
 *   most played; `band` stands that level's games in for games_analyzed (#205),
 *   so the client ranks the slice with no change of shape.
 */
function searchIndexSlice(ecoService, { band = null, limit = null } = {}) {
  const now = Date.now();
  const cached = cache !== null && now - cachedAt < TTL_MS;
  if (!cached) {
    cache = { all: build(ecoService) };
    cachedAt = now;
  }
  if (band && !cache[band]) {
    cache[band] = withPopularity(
      cache.all.rows.map(({ games_analyzed: _all, ...row }) => {
        const games = bandStats.forFen(row.fen, band)?.g;
        return games ? { ...row, games_analyzed: games } : row;
      })
    );
  }
  const { rows, byPopularity } = cache[band || 'all'];
  return { rows: limit ? byPopularity.slice(0, limit) : rows, total: rows.length, cached };
}

module.exports = { searchIndexSlice };
