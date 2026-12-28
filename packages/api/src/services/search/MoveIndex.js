const QueryUtils = require('./QueryUtils');

/**
 * Openings by the moves that reach them, for a query of two moves or more.
 *
 * Bands, with games ordering each one, as in NameIndex:
 *
 *   3  the opening is reached by exactly these moves
 *   2  the opening's line starts with them
 *   1  nothing starts with them: the last opening on the way
 *
 * The client's half is `rankByMoves` in `packages/web/src/lib/localSearch.ts`,
 * and `move-search-parity.test.ts` holds the two together.
 */
const BAND_REACHED = 3;
const BAND_CONTINUES = 2;
const BAND_LEFT_BOOK = 1;

class MoveIndex {
  constructor(openings) {
    this.entries = openings.map((opening) => ({
      opening,
      line: (QueryUtils.movesInQuery(opening.moves || '') || []).join(' '),
    }));
  }

  /** `gamesOf` ranks by one rating band's games, as it does in NameIndex. */
  search(query, gamesOf = (opening) => opening.games_analyzed || 0) {
    const moves = QueryUtils.movesInQuery(query);
    if (!moves) return [];

    const typed = moves.join(' ');
    // A finished move must match whole; one still being typed, by its start.
    const start = QueryUtils.isChessMove(moves[moves.length - 1]) ? `${typed} ` : typed;
    const ranked = (matches) =>
      matches
        .map(({ opening, band }) => ({
          ...opening,
          searchScore: band + Math.log10(Math.max(gamesOf(opening), 0) + 1) / 10,
        }))
        .sort((a, b) => b.searchScore - a.searchScore);

    const matches = this.entries
      .filter(({ line }) => `${line} `.startsWith(start))
      .map(({ opening, line }) => ({
        opening,
        band: line === typed ? BAND_REACHED : BAND_CONTINUES,
      }));
    if (matches.length > 0) return ranked(matches);

    for (let n = moves.length - 1; n > 0; n -= 1) {
      const shorter = moves.slice(0, n).join(' ');
      const onTheWay = this.entries.filter(({ line }) => line === shorter);
      if (onTheWay.length > 0) {
        return ranked(onTheWay.map(({ opening }) => ({ opening, band: BAND_LEFT_BOOK })));
      }
    }
    return [];
  }
}

module.exports = { MoveIndex };
