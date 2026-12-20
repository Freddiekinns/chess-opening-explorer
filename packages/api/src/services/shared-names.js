/**
 * Which opening pages share a name, by the rule the SEO lookup applies.
 *
 * `scripts/generate-seo-lookup.js` flags these rows and the middleware adds
 * the move list to their <title>. The detail page titles itself too, and React
 * 19 hoists its <title> beside the middleware's with the page's first — so the
 * page has to know the same rows, or Googlebot's rendered DOM carries the bare
 * name on 1,853 pages that another page also has. One rule, used by both.
 */

/**
 * The first four FEN fields are the position proper; the last two are move
 * counters. Two rows agreeing on those four are the same board reached by
 * different move orders — genuinely one page under two URLs, and the only
 * duplicate content in this corpus.
 */
function positionKey(fen) {
  return fen.split(' ').slice(0, 4).join(' ');
}

/** Deterministic pick among rows describing the same thing. */
function preferred(group) {
  return group.reduce((best, row) => {
    if ((row.games || 0) !== (best.games || 0)) {
      return (row.games || 0) > (best.games || 0) ? row : best;
    }
    if (row.moves.length !== best.moves.length) {
      return row.moves.length < best.moves.length ? row : best;
    }
    return row.fen < best.fen ? row : best;
  });
}

/**
 * Two things that look alike and are not.
 *
 * **A shared name is not a duplicate page.** 2,071 rows carry a name another
 * row already has, but every one of them is a different position with its own
 * moves, description and win rates: `King's Pawn Game` is both 1.e4 and
 * 1.e4 e5, and `Danish Gambit: Accepted, 4.Bc4` (11.4M games) is not the
 * `Danish Gambit: Accepted` it is named after. Canonicalising on the name
 * de-indexed 1,677 real pages carrying 6.65 billion games. What the name
 * collision actually breaks is the *title*, so those rows are flagged and the
 * middleware disambiguates them by move list — which separates all 677 shared
 * names with none left ambiguous.
 *
 * **The same board under two URLs is a duplicate.** 271 rows differ from
 * another only in the FEN's move counters. Those get a canonical.
 */
function resolveCanonicals(rows) {
  const byPosition = new Map();
  const byName = new Map();
  for (const row of rows) {
    const key = positionKey(row.fen);
    const position = byPosition.get(key);
    if (position) position.push(row);
    else byPosition.set(key, [row]);

    const named = byName.get(row.name);
    if (named) named.push(row);
    else byName.set(row.name, [row]);
  }

  let canonicalCount = 0;
  for (const group of byPosition.values()) {
    const winner = preferred(group);
    for (const row of group) {
      row.canonical = row.fen === winner.fen ? null : winner.fen;
      if (!row.canonical) canonicalCount++;
    }
  }

  let ambiguousCount = 0;
  for (const group of byName.values()) {
    if (group.length < 2) continue;
    for (const row of group) {
      // Only worth disambiguating a page that is going to be indexed.
      if (row.canonical) continue;
      row.sharesName = true;
      ambiguousCount++;
    }
  }

  return { canonicalCount, ambiguousCount };
}

/**
 * The FENs of every page that shares its name, from ECOService records.
 *
 * Rows are shaped the way `readOpenings` in the generator shapes them —
 * trimmed name and moves, a missing game count as null — because
 * `preferred` breaks ties on both.
 *
 * @param {Array<{fen: string, name?: string, moves?: string, games_analyzed?: number}>} openings
 * @returns {Set<string>}
 */
function sharedNameFens(openings) {
  const rows = openings.map((opening) => ({
    fen: opening.fen,
    name: (opening.name || 'Unknown Opening').trim(),
    moves: (opening.moves || '').trim(),
    games: opening.games_analyzed || null,
  }));
  resolveCanonicals(rows);
  return new Set(rows.filter((row) => row.sharesName).map((row) => row.fen));
}

module.exports = { positionKey, preferred, resolveCanonicals, sharedNameFens };
