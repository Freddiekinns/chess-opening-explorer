/**
 * One position for the home page's board (#304): the opening it is, if it has a
 * name, its results by level, and the named openings a move away.
 *
 * Looked up by board, not by page address: a visitor playing moves reaches the
 * same position by many orders, and 271 pages differ from another in nothing
 * but the move counters.
 */
const { Chess } = require('chess.js');
const { positionKey, preferred } = require('./shared-names');
const positionStats = require('./position-stats-service');
const styleTags = require('./style-tags-service');

const START_KEY = positionKey(new Chess().fen());

class PositionService {
  constructor(ecoService) {
    this.ecoService = ecoService;
    this.pages = null;
    this.start = null;
  }

  /** positionKey → the FEN of the page that owns that board. */
  pageIndex() {
    if (this.pages) return this.pages;
    const groups = new Map();
    for (const { fen, name, moves, games_analyzed: games } of this.ecoService.getAllOpenings()) {
      const key = positionKey(fen);
      const row = { fen, name, moves: moves || '', games };
      if (groups.has(key)) groups.get(key).push(row);
      else groups.set(key, [row]);
    }
    this.pages = new Map([...groups].map(([key, rows]) => [key, preferred(rows)]));
    return this.pages;
  }

  /** Null when the key is not a chess position. */
  lookup(input) {
    let chess;
    try {
      chess = new Chess(`${positionKey(input)} 0 1`);
    } catch {
      return null;
    }
    const pages = this.pageIndex();
    const key = positionKey(input);

    const named = {};
    for (const move of chess.moves({ verbose: true })) {
      const page = pages.get(positionKey(move.after));
      if (page) named[move.san] = { fen: page.fen, name: page.name };
    }

    const page = pages.get(key);
    return {
      key,
      opening: page ? this.describe(page.fen) : null,
      bands: key === START_KEY ? this.startBands(named) : page ? this.bands(page.fen) : null,
      named,
    };
  }

  describe(fen) {
    const { name, eco, moves, family_id, description, common_plans } =
      this.ecoService.getOpeningByFEN(fen);
    return {
      fen,
      name,
      eco,
      moves,
      family_id: family_id || null,
      description,
      common_plans,
      style_profile: styleTags.profileFor(fen),
    };
  }

  /** Null when no level has enough games, so the page needs one check. */
  bands(fen) {
    const bands = positionStats.bandsFor(fen);
    return bands && Object.values(bands).some(Boolean) ? bands : null;
  }

  /**
   * The starting position is not an opening, so it has no counts of its own.
   * All twenty first moves are, and their games add up to every game.
   */
  startBands(named) {
    if (this.start) return this.start;
    const replies = Object.entries(named).map(([san, { fen }]) => [
      san,
      positionStats.bandsFor(fen) || {},
    ]);
    const bandIds = Object.keys(replies[0][1]);
    const start = Object.fromEntries(
      bandIds.map((band) => {
        const counted = replies.filter(([, bands]) => bands[band]);
        if (counted.length === 0) return [band, null];
        const sum = (field) => counted.reduce((n, [, bands]) => n + bands[band][field], 0);
        const totalGames = sum('totalGames');
        const weighted = counted.reduce(
          (n, [, bands]) => n + bands[band].averageRating * bands[band].totalGames,
          0
        );
        const moves = counted
          .map(([san, { [band]: r }]) => ({
            san,
            games: r.totalGames,
            whitePct: (r.white / r.totalGames) * 100,
            drawPct: (r.draws / r.totalGames) * 100,
            blackPct: (r.black / r.totalGames) * 100,
          }))
          .sort((a, b) => b.games - a.games);
        return [
          band,
          {
            totalGames,
            white: sum('white'),
            draws: sum('draws'),
            black: sum('black'),
            averageRating: Math.round(weighted / totalGames),
            topGames: [],
            moves,
          },
        ];
      })
    );
    if (bandIds.length > 0) this.start = start;
    return bandIds.length > 0 ? start : null;
  }
}

module.exports = PositionService;
