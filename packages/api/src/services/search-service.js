const Fuse = require('fuse.js');
const { getOpenings } = require('./opening-data-service');

// Import search modules
const { 
  STYLE_CATEGORIES, 
  STYLE_AXES,
  STYLE_NAMES,
  FUSE_OPTIONS 
} = require('./search/SearchConstants');
const styleTags = require('./style-tags-service');
const QueryUtils = require('./search/QueryUtils');
const QueryIntentParser = require('./search/QueryIntentParser');
const { NameIndex, normalise } = require('./search/NameIndex');
const { MoveIndex } = require('./search/MoveIndex');
const { toEnglish } = require('./search/otherLanguages');
const bandStats = require('./band-stats-service');

/**
 * Whether an opening's style tags (api/data/style-tags.json) say what a style
 * word means, per STYLE_AXES. A position with no tags matches no style, unless
 * its name answers the word (STYLE_NAMES: a named gambit is a gambit search hit).
 */
function matchesStyle(opening, word) {
  if (STYLE_NAMES[word] && STYLE_NAMES[word].test(opening.name || '')) return true;
  const spec = STYLE_AXES[word];
  const axes = spec && styleTags.axesFor(opening.fen);
  if (!axes) return false;
  return Object.entries(spec).some(([axis, values]) =>
    [].concat(axes[axis]).some(value => values.includes(value))
  );
}

/** The moves of "1. e4 c5 2. Nf3", without the move numbers. */
function plies(moves) {
  return (moves || '').split(/\s+/).filter(token => token && !/^\d+\.+$/.test(token));
}

/**
 * "Family: first variation", the unit an opening's side is judged on,
 * normalised as NameIndex does so "Defence" rows join their "Defense" line.
 */
function variationKey(name) {
  return normalise((name || '').split(',')[0]);
}

/** The shown words and plan labels, for Fuse's typo net. */
function styleWords(fen) {
  const profile = styleTags.profileFor(fen);
  if (!profile) return '';
  return [...profile.words, ...profile.plans].map(w => w.label).join(' ');
}

class SearchService {
  constructor() {
    this.fuse = null;
    this.nameIndex = null;
    this.moveIndex = null;
    this.openings = null;
    this.popularitySorted = null;
    this.initialized = false;
    this.popularCache = new Map(); // Cache for popular search results
  }

  /**
   * Normalize a word for comparison - strips apostrophes, hyphens, and handles common variations
   * @param {string} word - Word to normalize
   * @returns {string} Normalized word
   */
  normalizeWord(word) {
    return word
      .toLowerCase()
      .replace(/[''`]/g, '')      // Remove apostrophes (king's -> kings)
      .replace(/-/g, '')           // Remove hyphens (neo-kings -> neokings)
      .replace(/defence/g, 'defense'); // Normalize British/American spelling
  }

  /**
   * Normalize all words in a string for comparison
   * @param {string} text - Text to normalize
   * @returns {string[]} Array of normalized words
   */
  normalizeWords(text) {
    return text.toLowerCase()
      .split(/[\s-]+/)  // Split on spaces and hyphens
      .map(w => this.normalizeWord(w))
      .filter(w => w.length > 0);
  }

  /**
   * Check if query word matches a name word (with normalization)
   * @param {string} queryWord - Normalized query word
   * @param {string} nameWord - Name word to check
   * @returns {string} Match type: 'exact', 'starts_with', 'contains', or 'none'
   */
  matchWord(queryWord, nameWord) {
    const normalizedName = this.normalizeWord(nameWord);
    if (normalizedName === queryWord) return 'exact';
    if (normalizedName.startsWith(queryWord)) return 'starts_with';
    if (normalizedName.includes(queryWord)) return 'contains';
    return 'none';
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      this.openings = await getOpenings();
      
      // Pre-sort by popularity for better performance
      this.popularitySorted = [...this.openings].sort((a, b) => {
        const popularityA = a.analysis_json?.popularity_score || 0;
        const popularityB = b.analysis_json?.popularity_score || 0;
        
        if (popularityA !== popularityB) {
          return popularityB - popularityA;
        }
        
        return a.name.localeCompare(b.name);
      });
      
      // Prepare search index with flattened data
      const searchIndex = this.openings.map(opening => ({
        ...opening,
        style_tags: styleWords(opening.fen),
        description: opening.analysis_json?.description || ''
      }));
      
      this.fuse = new Fuse(searchIndex, FUSE_OPTIONS);

      // Names normalised once, since the corpus does not change between
      // requests and normalising is the expensive half of matching one.
      this.nameIndex = new NameIndex(this.openings);
      this.moveIndex = new MoveIndex(this.openings);

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize search service:', error);
      throw error;
    }
  }

  /**
   * Main search method supporting various query types.
   *
   * Five passes, each cheaper and more certain than the one after it, and the
   * first with anything to say wins: move, ECO code, name, meaning, spelling.
   *
   * It used to route on guesses about the query instead — `looksLikeOpeningName`
   * held a hand-written list of two dozen openings, `isAmbiguousSemanticTerm`
   * held a list of words that might be either. Both fed Fuse, which was the slow
   * path, so guessing wrong cost seconds. "aggressive openings" contains
   * "aggressive", so it was ruled ambiguous, sent to a fuzzy name search, and
   * came back in 2.4s with the Andersspike. Matching names literally first
   * removes the need to guess: if the query names an opening we know it, and if
   * it does not, meaning is the right next question.
   *
   * @param {string} query - The search query
   * @param {Object} options - Search options
   * @returns {Object} Search results with metadata
   */
  async search(query, options = {}) {
    try {
      await this.initialize();
      
      // Validate and sanitize inputs
      const { query: sanitizedQuery, options: sanitizedOptions } = 
        QueryUtils.validateAndSanitize(query, options);
      // Ranked by your level (#205): a band swaps the popularity term for that
      // band's games. Masters and anything unknown rank as all players.
      sanitizedOptions.band = bandStats.isBand(options.band) ? options.band : null;
      
      if (!sanitizedQuery || sanitizedQuery === '') {
        return this.getAllOpenings(sanitizedOptions);
      }

      const normalizedQuery = sanitizedQuery.toLowerCase().trim();
      
      // One move is looked for anywhere in a line; two or more are a line from
      // the start. Before names, because many names carry moves: "e4 c5" used
      // to lead with "QGA: 3.e4 c5".
      const moves = QueryUtils.movesInQuery(normalizedQuery);
      if (moves && moves.length === 1) {
        return this.searchByMove(moves[0], sanitizedOptions);
      }
      if (moves) {
        const byMoves = this.searchByMoves(normalizedQuery, sanitizedOptions);
        if (byMoves.results.length > 0) return byMoves;
      }

      // ECO codes need their own branch: `eco` is not one of FUSE_OPTIONS.keys
      // and a code is not a word in any opening's name, so before this existed
      // `B90` returned nothing at all against the 31 openings carrying it. Every
      // surface told the user to "try an ECO code" and pointed at a dead end.
      if (QueryUtils.isEcoCode(normalizedQuery)) {
        return this.searchByEcoCode(normalizedQuery, sanitizedOptions);
      }

      // Names, matched literally. Almost every search is one, and this answers
      // in single-digit milliseconds where the fuzzy path below took one to
      // three seconds — the whole of the gap between the landing hero (which
      // hid the wait behind a local index) and the top bar (which could not).
      const byName = this.searchByName(normalizedQuery, sanitizedOptions);
      // The name in another language: "Sizilianische Verteidigung". Asked only
      // when no name has these words. Letters inside a word don't count: "russe" is in "Brussels". A
      // case ending the list lacks is a near miss, which `respell` puts right.
      const translated =
        options.otherLanguages && !this.nameIndex.isNamed(byName.results) && toEnglish(normalizedQuery);
      if (translated) {
        const found = this.searchByName(translated, sanitizedOptions);
        if (this.nameIndex.isNamed(found.results)) return found;
        const near = this.nameIndex.respell(translated);
        const byNear = near && this.searchByName(near, sanitizedOptions);
        if (byNear?.results.length > 0) return { ...byNear, searchType: 'fuzzy' };
      }
      if (byName.results.length > 0) {
        return byName;
      }

      // A player level ranks the rest of the query by that band (#206):
      // "openings for beginners" is every opening by under-1400 games,
      // "advanced sicilian" the Sicilians by 1800–2200 games. It filters
      // nothing, and it outranks the saved level for this query. After names,
      // so "Beginner's Trap" is still a name.
      const level = QueryUtils.levelInQuery(normalizedQuery);
      if (level) {
        const atLevel = {
          ...sanitizedOptions,
          band: level.band,
          otherLanguages: options.otherLanguages,
        };
        const result = level.rest
          ? await this.search(level.rest, atLevel)
          : this.getAllOpenings(atLevel);
        return { ...result, band: level.band };
      }

      // Nothing is named this, so the query is describing rather than naming:
      // "aggressive openings", "solid defence for black", "attacking d4".
      const semanticResults = await this.semanticSearch(normalizedQuery, sanitizedOptions);
      if (semanticResults.results.length > 0) {
        return semanticResults;
      }

      // Not a name and not a description. The remaining honest guess is that it
      // is a name spelled wrong. Put right, it is a name search like any other,
      // so "sicillian" lists what "sicilian" does. Popularity added to the fuzzy
      // score instead sent "dragn" to the Indian Defense.
      const respelt = this.nameIndex.respell(normalizedQuery);
      const byRespelt = respelt && this.searchByName(respelt, sanitizedOptions);
      if (byRespelt?.results.length > 0) {
        return { ...byRespelt, searchType: 'fuzzy' };
      }

      // Too far from any name's words to put right: the fuzzy pass's guess.
      const fuzzyResults = this.fuse.search(normalizedQuery);
      
      // Extract openings from fuzzy results and enhance with name-based scoring
      let results = fuzzyResults.map(result => ({
        ...result.item,
        searchScore: 1 - result.score // Convert to positive score
      }));

      // Apply enhanced name matching boost
      results = this.applyNameMatchingBoost(results, normalizedQuery);

      // Apply multi-pass filtering for enhanced results
      results = this.applyMultiPassFiltering(results, normalizedQuery);
      
      // Apply additional filters
      if (sanitizedOptions.category) {
        results = this.filterByCategory(results, sanitizedOptions.category);
      }
      
      // Apply pagination
      const { limit, offset } = sanitizedOptions;
      const totalResults = results.length;
      results = results.slice(offset, offset + limit);
      
      return {
        results,
        totalResults,
        hasMore: offset + limit < totalResults,
        searchType: 'fuzzy'
      };
      
    } catch (error) {
      console.error('Search error:', { query, error: error.message });
      
      // Return graceful fallback
      return {
        results: [],
        totalResults: 0,
        hasMore: false,
        error: 'Search temporarily unavailable',
        searchType: 'error'
      };
    }
  }

  /**
   * Enhanced semantic search with natural language understanding
   * @param {string} query - The search query
   * @param {Object} options - Search options
   * @returns {Object} Search results with metadata
   */
  async semanticSearch(query, options = {}) {
    await this.initialize();
    
    const normalizedQuery = query.toLowerCase().trim();
    const queryIntent = QueryIntentParser.parseQueryIntent(normalizedQuery);
    
    let results = [];
    let searchType = 'semantic';
    
    // Apply semantic filtering based on detected intent
    if (queryIntent.type !== 'unknown') {
      results = this.applySemanticFiltering(queryIntent, options.band);
      searchType = `semantic_${queryIntent.type}`;
    } else {
      // If no specific intent detected, fall back to enhanced fuzzy search
      return { results: [], totalResults: 0, hasMore: false, searchType: 'no_semantic_match' };
    }
    
    // Apply additional filters
    if (options.category) {
      results = this.filterByCategory(results, options.category);
    }
    
    // Apply pagination
    const { limit = 50, offset = 0 } = options;
    const totalResults = results.length;
    results = results.slice(offset, offset + limit);
    
    return {
      results,
      totalResults,
      hasMore: offset + limit < totalResults,
      searchType,
      queryIntent
    };
  }

  /**
   * How often an opening is played, by everyone or at one Lichess band.
   *
   * The popularity term of every ranked path reads this, so a band reorders
   * results inside their relevance band and nothing more. A band too thin to
   * count is 0, which sorts the opening last among its equals.
   */
  gamesFor(opening, band) {
    if (band) return bandStats.forFen(opening.fen, band)?.g || 0;
    return opening.games_analyzed || opening.analysis_json?.popularity_score || 0;
  }

  /**
   * Specialized search for ECO codes
   *
   * A code is an exact label, not a fuzzy one, so there is no scoring to do —
   * every opening carrying the code is equally a match and popularity decides
   * the order, which is the same rule the client used when it filtered its own
   * index. searchScore is flat by design: it says these results are ties, which
   * is what lets the caller promote a saved opening among them.
   *
   * @param {string} code - ECO code, already lowercased (e.g., "b90")
   * @param {Object} options - Search options
   * @returns {Object} Search results with metadata
   */
  async searchByEcoCode(code, options = {}) {
    await this.initialize();

    const target = code.toUpperCase();
    const games = (opening) =>
      options.band ? this.gamesFor(opening, options.band) : opening.games_analyzed || 0;
    const results = this.openings
      .filter(opening => (opening.eco || '').trim().toUpperCase() === target)
      .map(opening => ({ ...opening, searchScore: 1 }))
      .sort((a, b) => games(b) - games(a));

    const { limit = 50, offset = 0 } = options;
    const totalResults = results.length;

    return {
      results: results.slice(offset, offset + limit),
      totalResults,
      hasMore: offset + limit < totalResults,
      searchType: 'eco_search'
    };
  }

  /**
   * Literal name search — the one nearly every query turns out to be.
   *
   * Ranking lives in `search/NameIndex.js`, which bands matches by how
   * completely the name answers the query and orders each band by how often the
   * opening is played. Synchronous on purpose: it runs on `initialize()`d state
   * and callers are already past the await.
   *
   * @param {string} query - Normalized query
   * @param {Object} options - Search options
   * @returns {Object} Search results with metadata
   */
  searchByName(query, options = {}) {
    const gamesOf = options.band ? (opening) => this.gamesFor(opening, options.band) : undefined;
    const results = this.nameIndex ? this.nameIndex.search(query, gamesOf) : [];
    const { limit = 50, offset = 0 } = options;
    const totalResults = results.length;

    return {
      results: results.slice(offset, offset + limit),
      totalResults,
      hasMore: offset + limit < totalResults,
      searchType: 'name_search',
    };
  }

  /**
   * Openings reached by a run of moves ("e4 c5"), see search/MoveIndex.js.
   * @param {string} query - Normalized query
   * @param {Object} options - Search options
   * @returns {Object} Search results with metadata
   */
  searchByMoves(query, options = {}) {
    const { limit = 50, offset = 0, band = null } = options;
    const results = this.moveIndex.search(query, (opening) => this.gamesFor(opening, band));
    return {
      results: results.slice(offset, offset + limit),
      totalResults: results.length,
      hasMore: offset + limit < results.length,
      searchType: 'move_search',
    };
  }

  /**
   * Specialized search for chess moves
   * @param {string} move - Chess move (e.g., "d4", "nf3")
   * @param {Object} options - Search options
   * @returns {Array} Array of search results
   */
  async searchByMove(move, options = {}) {
    await this.initialize();
    
    // Bands by where the move falls in the line, popularity ordering each band —
    // the same shape as the name search, so one score means one thing across
    // both. The bands used to be 10000/9000/…/3000 with a popularity term of
    // `Math.min(5000, games / 100000)`, which saturates at 500M games: every
    // opening starting 1.e4 scored an identical 15000 and "e4" was answered in
    // corpus order, with the 693M-game Sicilian above the 1.5B-game King's Pawn.
    const results = this.openings.map(opening => {
      const moves = opening.moves?.toLowerCase() || '';
      const moveLower = move.toLowerCase();
      let band = 0;

      // White's first move
      if (moves === `1. ${moveLower}` || moves.startsWith(`1. ${moveLower} `) ||
          moves === `1.${moveLower}` || moves.startsWith(`1.${moveLower} `)) {
        band = 6;
      }
      // Black's reply to it
      else if (moves.includes(`1... ${moveLower}`) || moves.includes(`1...${moveLower}`)) {
        band = 5;
      }
      // White's second
      else if (moves.includes(`2. ${moveLower}`) || moves.includes(`2.${moveLower}`)) {
        band = 4;
      }
      // Black's second
      else if (moves.includes(`2... ${moveLower}`) || moves.includes(`2...${moveLower}`)) {
        band = 3;
      }
      // Played later in the line
      else if (moves.includes(` ${moveLower} `) || moves.includes(` ${moveLower}.`) || moves.includes(`${moveLower} `)) {
        band = 2;
      }
      // Appears somewhere in the notation
      else if (moves.includes(moveLower)) {
        band = 1;
      }

      const popularity = this.gamesFor(opening, options.band);

      return {
        ...opening,
        searchScore: band === 0 ? 0 : band + Math.log10(Math.max(popularity, 0) + 1) / 10
      };
    })
    .filter(opening => opening.searchScore > 0)
    .sort((a, b) => b.searchScore - a.searchScore);
    
    // Apply additional filters
    if (options.category) {
      const filtered = this.filterByCategory(results, options.category);
      const totalResults = filtered.length;
      const { limit = 50, offset = 0 } = options;
      
      return {
        results: filtered.slice(offset, offset + limit),
        totalResults,
        hasMore: offset + limit < totalResults,
        searchType: 'move_search'
      };
    }
    
    // Apply pagination
    const { limit = 50, offset = 0 } = options;
    const totalResults = results.length;
    const paginatedResults = results.slice(offset, offset + limit);
    
    return {
      results: paginatedResults,
      totalResults,
      hasMore: offset + limit < totalResults,
      searchType: 'move_search'
    };
  }

  /**
   * Get all openings with basic sorting (uses pre-sorted cache)
   * @private
   */
  getAllOpenings(options = {}) {
    const { limit = 50, offset = 0, band = null } = options;

    // Use pre-sorted popularity cache for better performance; a band sorts
    // by its own games ("beginner openings").
    const sorted = band
      ? [...this.openings].sort(
          (a, b) => this.gamesFor(b, band) - this.gamesFor(a, band) || a.name.localeCompare(b.name)
        )
      : this.popularitySorted;
    const totalResults = sorted.length;
    const results = sorted.slice(offset, offset + limit);
    
    return {
      results,
      totalResults,
      hasMore: offset + limit < totalResults
    };
  }

  /**
   * Apply semantic filtering based on query intent
   * @param {Object} queryIntent - Parsed query intent
   * @returns {Array} Filtered and scored results
   */
  applySemanticFiltering(queryIntent, band = null) {
    let results = [...this.openings];
    
    // Apply filters based on intent type
    switch (queryIntent.type) {
      case 'style_search':
      case 'semantic_match':
        results = this.filterBySemanticStyle(results, queryIntent.style);
        break;
        
      case 'response_search':
        results = this.filterByResponseToMoves(results, queryIntent.targetMoves, queryIntent.modifiers);
        break;
        
      case 'color_specific':
        results = this.filterByColor(results, queryIntent.color);
        if (queryIntent.style.length > 0) {
          results = this.filterBySemanticStyle(results, queryIntent.style);
        }
        break;
        
      case 'complexity_search':
        results = this.filterByComplexity(results, queryIntent.complexity);
        // "advanced sicilian defence": narrow by the name when it names
        // something. A word that names nothing ("beginner gambits") is ignored
        // rather than allowed to empty the list.
        if (queryIntent.openingName) {
          const named = this.filterByOpeningName(results, queryIntent.openingName);
          if (named.length > 0) results = named;
        }
        results = this.filterByOpeningMove(results, queryIntent.targetMoves);
        if (queryIntent.style.length > 0) {
          results = this.filterBySemanticStyle(results, queryIntent.style);
        }
        break;
        
      case 'modified_opening':
        results = this.filterByOpeningName(results, queryIntent.openingName);
        results = this.filterBySemanticStyle(results, queryIntent.style);
        break;

      case 'style_with_move':
        // Filter by move (e.g., d4 openings) AND style (e.g., attacking)
        results = this.filterByOpeningMove(results, queryIntent.targetMoves);
        results = this.filterBySemanticStyle(results, queryIntent.style);
        break;
    }

    // Score and sort results
    return this.scoreSemanticResults(results, queryIntent, band);
  }

  /**
   * Filter openings by opening move
   * @param {Array} openings - Array of openings to filter
   * @param {Array} moves - Array of moves to filter by (e.g., ['d4'])
   * @returns {Array} Filtered openings
   */
  filterByOpeningMove(openings, moves) {
    if (!moves || moves.length === 0) return openings;

    return openings.filter(opening => {
      const openingMoves = opening.moves?.toLowerCase() || '';

      // Only match openings that START with this move as White's first move
      return moves.some(move => {
        const moveLower = move.toLowerCase();
        // Match as first white move (e.g., "1. d4" or "1.d4")
        return openingMoves.startsWith(`1. ${moveLower}`) ||
               openingMoves.startsWith(`1.${moveLower}`);
      });
    });
  }

  /**
   * Filter openings by semantic style tags
   * @param {Array} openings - Array of openings to filter
   * @param {Array} styles - Array of style descriptors
   * @returns {Array} Filtered openings
   */
  filterBySemanticStyle(openings, styles) {
    if (!styles || styles.length === 0) return openings;
    return openings.filter(opening => styles.some(style => matchesStyle(opening, style)));
  }

  /**
   * Filter openings that respond to specific moves
   * @param {Array} openings - Array of openings to filter
   * @param {Array} targetMoves - Array of moves being responded to
   * @param {Array} modifiers - Style modifiers for the response
   * @returns {Array} Filtered openings
   */
  filterByResponseToMoves(openings, targetMoves, modifiers = []) {
    if (!targetMoves || targetMoves.length === 0) return openings;
    
    // A reply to e4 starts 1.e4 and goes on to Black's move. This used to keep
    // the opposite: lines that merely contained the move and did not start with
    // it, such as 1.d4 d5 2.e4 for "response to e4".
    const filtered = openings.filter(opening => {
      const played = plies(opening.moves);
      return played.length >= 2 && targetMoves.some(move => played[0].toLowerCase() === move.toLowerCase());
    });
    
    // If modifiers are specified, filter further
    if (modifiers.length > 0) {
      return this.filterBySemanticStyle(filtered, modifiers);
    }
    
    return filtered;
  }

  /**
   * Filter openings by color (white/black)
   * @param {Array} openings - Array of openings to filter
   * @param {string} color - 'white' or 'black'
   * @returns {Array} Filtered openings
   */
  filterByColor(openings, color) {
    if (color !== 'white' && color !== 'black') return openings;

    // An opening belongs to the side whose move first gave it its name: the
    // shallowest position carrying its "Family: first variation". The Sicilian
    // is Black's at every depth, the Smith-Morra White's, the Two Knights
    // Black's inside the Italian. The old test asked whether the moves started
    // "1." (every opening) or held two moves (nearly every opening).
    const rootPlies = new Map();
    for (const opening of openings) {
      const key = variationKey(opening.name);
      const depth = plies(opening.moves).length;
      if (!rootPlies.has(key) || depth < rootPlies.get(key)) rootPlies.set(key, depth);
    }

    return openings.filter(opening => {
      const depth = rootPlies.get(variationKey(opening.name));
      const side = depth % 2 === 1 ? 'white' : 'black';
      return side === color;
    });
  }

  /**
   * Filter openings by complexity level
   * @param {Array} openings - Array of openings to filter
   * @param {string} complexity - Complexity level
   * @returns {Array} Filtered openings
   */
  filterByComplexity(openings, complexity) {
    if (!complexity) return openings;
    
    return openings.filter(opening => matchesStyle(opening, complexity.toLowerCase()));
  }

  /**
   * Filter openings by name (partial match)
   * @param {Array} openings - Array of openings to filter
   * @param {string} name - Opening name to search for
   * @returns {Array} Filtered openings
   */
  filterByOpeningName(openings, name) {
    if (!name) return openings;
    
    // Normalised as NameIndex does, so "defence" finds "Defense".
    const namePattern = normalise(name);
    
    return openings.filter(opening => {
      const openingName = normalise(opening.name || '');
      const aliases = opening.aliases || {};
      const aliasValues = normalise(Object.values(aliases).join(' '));
      
      return openingName.includes(namePattern) || aliasValues.includes(namePattern);
    });
  }

  /**
   * Score and sort semantic search results
   * @param {Array} results - Filtered results
   * @param {Object} queryIntent - Original query intent
   * @returns {Array} Scored and sorted results
   */
  scoreSemanticResults(results, queryIntent, band = null) {
    return results.map(opening => {
      let score = 0.5; // Base semantic score
      
      // Boost for exact style matches
      if (queryIntent.style && queryIntent.style.length > 0) {
        const exactMatches = queryIntent.style.filter(style => matchesStyle(opening, style));
        score += exactMatches.length * 0.2;
      }
      
      // Boost for complexity matches
      if (queryIntent.complexity && matchesStyle(opening, queryIntent.complexity.toLowerCase())) {
        score += 0.3;
      }
      
      // Boost for move pattern matches
      if (queryIntent.targetMoves && queryIntent.targetMoves.length > 0) {
        const moves = opening.moves?.toLowerCase() || '';
        const moveMatches = queryIntent.targetMoves.filter(move =>
          moves.includes(move.toLowerCase())
        );
        score += moveMatches.length * 0.25;
      }
      
      // Boost for name matches in modified opening searches, normalised as
      // filterByOpeningName is, or "defence" never earns it
      if (queryIntent.openingName) {
        if (normalise(opening.name || '').includes(normalise(queryIntent.openingName))) {
          score += 0.4;
        }
      }
      
      // Popularity, on a log scale, as the tiebreak.
      //
      // It was `Math.min(0.1, popularity / 10000)`, which saturates at a
      // thousand games — so every opening above that threshold scored
      // identically and a style search fell back to corpus order. "aggressive
      // openings" led with the Amar Gambit and the Andersspike; the openings
      // people actually play aggressively were thousands of rows down. The
      // divisor keeps the whole spread under 0.2, which is what one style match
      // is worth, so popularity orders equals without outranking a better match.
      const popularity = this.gamesFor(opening, band);
      score += Math.log10(Math.max(popularity, 0) + 1) / 50;
      
      // Not capped at 1: a style and a move match already reach 0.95, and the
      // cap tied every such result so the list fell back to corpus order.
      return {
        ...opening,
        searchScore: score
      };
    }).sort((a, b) => b.searchScore - a.searchScore);
  }

  /**
   * Apply multi-pass filtering to enhance search results
   * @private
   */
  applyMultiPassFiltering(results, query) {
    // Split query into tokens for analysis
    const tokens = query.split(/\s+/).filter(token => token.length > 2);
    
    if (tokens.length < 2) {
      return results;
    }
    
    // Identify potential descriptive tags in query
    const descriptiveTags = [];
    const remainingTokens = [];
    
    tokens.forEach(token => {
      const isDescriptive = Object.values(STYLE_CATEGORIES)
        .flat()
        .some(tag => tag.toLowerCase().includes(token.toLowerCase()));
      
      if (isDescriptive) {
        descriptiveTags.push(token);
      } else {
        remainingTokens.push(token);
      }
    });
    
    // If we have both descriptive tags and other tokens, re-rank results
    if (descriptiveTags.length > 0 && remainingTokens.length > 0) {
      return results.map(result => {
        const styleTags = result.analysis_json?.style_tags || [];
        const hasDescriptiveMatch = descriptiveTags.some(tag =>
          styleTags.some(styleTag => 
            styleTag.toLowerCase().includes(tag.toLowerCase())
          )
        );
        
        // Boost score for results that match descriptive tags
        if (hasDescriptiveMatch) {
          result.searchScore = Math.min(1, result.searchScore * 1.3);
        }
        
        return result;
      }).sort((a, b) => b.searchScore - a.searchScore);
    }
    
    return results;
  }

  /**
   * Filter results by category
   * @private
   */
  filterByCategory(results, category) {
    const categoryTags = STYLE_CATEGORIES[category.toLowerCase()];
    if (!categoryTags) {
      return results;
    }
    
    return results.filter(opening => {
      const styleTags = opening.analysis_json?.style_tags || [];
      return styleTags.some(tag => 
        categoryTags.some(categoryTag => 
          tag.toLowerCase().includes(categoryTag.toLowerCase())
        )
      );
    });
  }

  /**
   * Apply enhanced name matching boost for better opening name search
   * Uses normalized word comparison to handle apostrophes and spelling variants
   * @param {Array} results - Search results to enhance
   * @param {string} query - Original search query
   * @returns {Array} Enhanced results with name matching boost
   */
  applyNameMatchingBoost(results, query) {
    // Normalize query words
    const queryWordsNormalized = this.normalizeWords(query).filter(w => w.length > 2);
    const normalizedQuery = queryWordsNormalized.join(' ');

    return results.map(result => {
      const name = result.name || '';
      const nameWordsNormalized = this.normalizeWords(name);
      const normalizedName = nameWordsNormalized.join(' ');

      let nameMatchBoost = 0;

      // Exact normalized match
      if (normalizedName === normalizedQuery) {
        nameMatchBoost = 2.0;
      }
      // Name starts with query (only for multi-word queries that match full beginning)
      // Don't use for single-word queries to avoid "najdorf" matching "Najdorf Sicilian" over "Sicilian: Najdorf"
      else if (queryWordsNormalized.length > 1 && normalizedName.startsWith(normalizedQuery + ' ')) {
        nameMatchBoost = 1.5;
      }
      // Single word query
      else if (queryWordsNormalized.length === 1) {
        const queryWord = queryWordsNormalized[0];
        const exactMatchIdx = nameWordsNormalized.findIndex(nw => nw === queryWord);

        if (exactMatchIdx >= 0) {
          // Exact word match anywhere - same base boost, let popularity differentiate
          // "Najdorf" in "Najdorf Sicilian" (1M) should NOT beat "Sicilian: Najdorf" (24M)
          nameMatchBoost = 0.6;
        } else if (nameWordsNormalized.some(nw => nw.startsWith(queryWord))) {
          nameMatchBoost = 0.3;
        } else if (normalizedName.includes(queryWord)) {
          nameMatchBoost = 0.15;
        }
      }
      // Multi-word query - check normalized word matches
      else {
        let exactMatches = 0;
        queryWordsNormalized.forEach(qw => {
          if (nameWordsNormalized.includes(qw)) {
            exactMatches++;
          }
        });

        const exactRatio = exactMatches / queryWordsNormalized.length;
        if (exactRatio >= 0.9) {
          nameMatchBoost = 1.0;
        } else if (exactRatio >= 0.5) {
          nameMatchBoost = exactRatio * 0.8;
        } else if (exactRatio > 0) {
          nameMatchBoost = exactRatio * 0.4;
        }
      }

      // Apply popularity boost for name matches
      if (nameMatchBoost > 0) {
        const popularity = result.games_analyzed || 0;
        // Use log scale for popularity boost
        const popularityBoost = Math.log10(Math.max(popularity, 1)) * 0.2;
        nameMatchBoost += Math.min(2.0, popularityBoost);
      }

      result.searchScore = Math.min(5, result.searchScore + nameMatchBoost);
      return result;
    }).sort((a, b) => b.searchScore - a.searchScore);
  }
}

// Export singleton instance
module.exports = new SearchService();
