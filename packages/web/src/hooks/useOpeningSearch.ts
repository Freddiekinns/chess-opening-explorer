import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRepertoire } from './useRepertoire';
import { findAndRankOpenings, type Opening } from '../lib/localSearch';
import { promoteSaved } from '../lib/searchRanking';
import { useSearchIndex } from '../lib/searchIndex';
import {
  MIN_QUERY_LENGTH,
  SEARCH_DEBOUNCE_MS,
  expandAbbreviations,
  levelInQuery,
  queryShape,
} from '../lib/searchQuery';
import { trackEvent } from '../lib/analytics';
import { rankingBand, type BandId } from '../lib/lichessExplorer';
import { useMyLevel } from './useMyLevel';

/**
 * One query behaviour, for all three search surfaces.
 *
 * The hero, the top bar and the mobile overlay each used to own a fetch, a
 * debounce and a set of shortcuts, and only the hero's knew what an abbreviation
 * or an ECO code was. That was fixed; what was left was worse, because it was
 * invisible. The hero held a slice of the search index and the other two did
 * not, so the hero answered on the keystroke and the top bar sat waiting on a
 * server that took 1–3 seconds to fuzzy-match a name. Same question, same
 * ranking, wildly different product.
 *
 * Both halves are now shared: the index comes from `searchIndex.ts`, one copy
 * for every surface, and the server answers a name in single-digit milliseconds
 * (see `search/NameIndex.js`). What stays with each surface is what genuinely
 * differs: where a chosen result goes, how the panel is drawn and torn down,
 * and what the keyboard does. This owns the query and nothing else.
 */

export interface SearchResult extends Partial<Opening> {
  fen: string;
  name: string;
  eco: string;
  moves: string;
  /** Decided here, so the pill and the ordering can never disagree. */
  saved: boolean;
}

type OpenResult = (result: SearchResult, rank: number) => void;

const RESULT_LIMIT = 20;

/** Which search box asked; reported with the analytics events, nothing else. */
export type SearchSurface = 'hero' | 'topbar' | 'overlay';

/**
 * One request per query.
 *
 * There used to be two: semantic search, then a plain name search if the first
 * came back empty. That fallback existed because the search route could not see
 * ECO codes and fuzzy-matched everything else, so it missed things a plain name
 * scan caught — and a miss cost the user two round trips before the dead end
 * appeared. The route now matches names literally before it does anything else;
 * across 389 sampled queries the plain search found nothing the search route
 * missed, so the second trip is gone.
 */
interface Served {
  openings: Partial<Opening>[];
  /** The band the server ranked by, when it says: a level word wins (#206). */
  band?: BandId | null;
}

async function search(query: string, band: BandId | null): Promise<Served> {
  const response = await fetch(
    `/api/openings/semantic-search?q=${encodeURIComponent(query)}&limit=${RESULT_LIMIT}` +
      (band ? `&band=${band}` : '')
  );
  if (!response.ok) return { openings: [] };
  const data = await response.json();
  if (!data?.success || !Array.isArray(data.data)) return { openings: [] };
  return 'band' in data ? { openings: data.data, band: data.band } : { openings: data.data };
}

export function useOpeningSearch(surface: SearchSurface) {
  const [query, setQuery] = useState('');
  const [served, setServed] = useState<Partial<Opening>[]>([]);
  // The query `served` answers. The list outlives its query while the next one
  // is being looked up, which is fine to read and wrong to open.
  const [servedFor, setServedFor] = useState('');
  const [searching, setSearching] = useState(false);
  const [cameBackEmpty, setCameBackEmpty] = useState(false);
  // The band the server ranked the current query by, keyed to that query.
  const [answered, setAnswered] = useState<{ query: string; band: BandId | null } | null>(null);
  const { isSaved } = useRepertoire();
  // Ranked by your level (#205). Both halves ask for the same band, so the
  // server's list still replaces the local one with itself.
  const [myLevel, saveMyLevel] = useMyLevel();
  const band = rankingBand(myLevel);
  const setBand = useCallback((next: BandId) => saveMyLevel(next, 'search'), [saveMyLevel]);

  const hasQuery = query.trim().length >= MIN_QUERY_LENGTH;

  // Loaded on the first character rather than on mount, so a page nobody
  // searches from never pays for it — and it is in hand by the second, which is
  // the first that draws anything.
  const localIndex = useSearchIndex(query.trim().length > 0, band);

  // Monotonic request id. Clearing the debounce timer only cancels a request
  // that has not left yet; one already in flight still resolves, and without
  // this its `setServed` would land under a query the field no longer asks.
  const requestRef = useRef(0);

  useEffect(() => {
    if (!hasQuery) {
      // Bump too: clearing the field while a request is in flight must not let
      // that request repopulate the list a moment later.
      requestRef.current += 1;
      setServed([]);
      setSearching(false);
      setCameBackEmpty(false);
      return;
    }

    // Expanded before it is used anywhere — the local ranking and the request
    // must be asking the same question.
    const expanded = expandAbbreviations(query);

    const instant = localIndex.length ? findAndRankOpenings(expanded, localIndex) : [];
    if (instant.length > 0) {
      setServed(instant.slice(0, RESULT_LIMIT));
      setServedFor(expanded);
      setCameBackEmpty(false);
    }

    setSearching(true);
    const requestId = ++requestRef.current;
    const isCurrent = () => requestId === requestRef.current;

    const timer = setTimeout(async () => {
      try {
        const { openings: fromServer, band: rankedBand } = await search(expanded, band);
        if (!isCurrent()) return;
        setServedFor(expanded);
        if (rankedBand !== undefined) setAnswered({ query: expanded, band: rankedBand });

        if (fromServer.length > 0) {
          // The server's list wins even where the local one had something. It
          // sees all 12,377 openings, the slice sees the popular thousand, and
          // it can read a misspelling. The two rank by the same bands, so this
          // usually replaces the list with itself.
          setServed(fromServer.slice(0, RESULT_LIMIT));
          setCameBackEmpty(false);
        } else if (instant.length === 0) {
          // Clear, or the previous query's openings sit under a query that
          // matched nothing — the list would be answering a question the field
          // no longer asks, and the dead end would never appear.
          setServed([]);
          setCameBackEmpty(true);
        } else {
          setCameBackEmpty(false);
        }
      } catch {
        // Offline or the route is down. Whatever the local index found stands;
        // if it found nothing, the dead end is the honest thing to show.
        if (isCurrent() && instant.length === 0) {
          setServed([]);
          setServedFor(expanded);
          setCameBackEmpty(true);
        }
      } finally {
        // A superseded request must not clear the spinner the live one raised.
        if (isCurrent()) setSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // Deliberately not keyed on repertoire membership: saving an opening must
    // not re-issue the request. It re-ranks the list we already have, below.
  }, [query, hasQuery, localIndex, band]);

  // A search starts when the field first holds a real query, and ends when it
  // is emptied — which is also what every surface's reset does after a pick.
  // With search_select this says how many searches end without one.
  useEffect(() => {
    if (hasQuery) trackEvent('search_start', { surface });
    // Keyed on hasQuery alone: each keystroke inside a search is not a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasQuery]);

  const noResults = hasQuery && cameBackEmpty && served.length === 0;

  // Once per dead end, however many more characters are typed into it. The
  // shape, never the text.
  useEffect(() => {
    if (noResults) trackEvent('search_no_results', { surface, query_shape: queryShape(query) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noResults]);

  const results = useMemo(
    () =>
      promoteSaved(
        served.map((opening) => ({
          ...opening,
          fen: opening.fen ?? '',
          name: opening.name ?? '',
          eco: opening.eco ?? '',
          moves: opening.moves ?? '',
          saved: isSaved(opening.fen ?? ''),
        }))
      ),
    [served, isSaved]
  );

  // "Ranked for beginners" on the keystroke for "openings for beginners",
  // whatever the saved level: the server ranks by a level the query names.
  // Once it answers, its band is the last word, since a name outranks a level
  // word ("Beginner's Trap") and only the server knows it found one.
  const expandedQuery = expandAbbreviations(query);
  const scopeBand =
    answered?.query === expandedQuery ? answered.band : (levelInQuery(expandedQuery) ?? band);
  const scope = useMemo(
    () => ({ band: scopeBand, fromQuery: scopeBand !== band }),
    [scopeBand, band]
  );

  // Enter opens the first result for what the box says. Pressed before that is
  // known, it waits for it. Null takes it back.
  const isAnswered = hasQuery && servedFor === expandedQuery;
  const [entered, setEntered] = useState<{ query: string; open: OpenResult } | null>(null);
  const openFirst = useCallback(
    (open: OpenResult | null) => {
      if (open && isAnswered && results.length > 0) open(results[0], 0);
      else setEntered(open && !isAnswered ? { query, open } : null);
    },
    [isAnswered, results, query]
  );
  useEffect(() => {
    if (!entered) return;
    if (entered.query === query && !isAnswered) return;
    setEntered(null);
    if (entered.query === query && results.length > 0) entered.open(results[0], 0);
  }, [entered, query, isAnswered, results]);

  const reset = useCallback(() => {
    setEntered(null);
    setQuery('');
    setServed([]);
    setSearching(false);
    setCameBackEmpty(false);
  }, []);

  return useMemo(
    () => ({
      query,
      setQuery,
      results,
      searching,
      /** True only once the search has actually come back empty. */
      noResults,
      hasQuery,
      openFirst,
      reset,
      /** The saved Lichess band, or null for all players. */
      band,
      setBand,
      /**
       * What the scope line says: the band this query is ranked for, and
       * whether the query chose it ("beginner openings") rather than the
       * saved level.
       */
      scope,
    }),
    [query, results, searching, noResults, hasQuery, openFirst, reset, band, setBand, scope]
  );
}
