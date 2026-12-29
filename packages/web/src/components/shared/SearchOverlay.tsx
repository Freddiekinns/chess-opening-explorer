import React, { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SearchHub } from './SearchHub';
import { SearchRow, SurpriseRow } from './SearchRow';
import { SearchNoResults } from './SearchNoResults';
import { SearchScope } from './SearchScope';
import { useOpeningSearch, type SearchResult } from '../../hooks/useOpeningSearch';
import { useOpenOpening, type OpenableOpening } from '../../hooks/useOpenOpening';
import { fetchRandomOpening } from '../../lib/randomOpening';
import { trackEvent } from '../../lib/analytics';
import { homeBoard } from '../../lib/homeSwitch';
import { queryShape, SEARCH_HINT } from '../../lib/searchQuery';
import styles from './SearchOverlay.module.css';

/**
 * Full-screen mobile search (design 2a): the empty state is a navigation
 * hub — recently viewed openings, the user's repertoire, and Surprise me —
 * and typing two or more characters switches to live results. Replaces the
 * bare input-plus-dropdown overlay that TopBar used to render inline.
 */

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ open, onClose }) => {
  const {
    query,
    setQuery,
    results,
    searching,
    noResults,
    hasQuery,
    openFirst,
    reset,
    setBand,
    scope,
  } = useOpeningSearch('overlay');
  const inputRef = useRef<HTMLInputElement>(null);
  const openOpening = useOpenOpening();
  const { key: visit } = useLocation();

  const close = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  // Focus each time the overlay opens; Escape closes. SearchHub reads its own
  // recents when it mounts, which is on every open.
  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  // The bottom tab bar paints above this overlay and stays tappable, so a tab
  // can navigate while search is open. Close on that navigation, or the overlay
  // sits over the page that just loaded and the tabs read as dead. Keyed on the
  // visit, not the path: on the board home page, leaving an opening only changes
  // the hash. The ref is there because re-running when `open` flips would close
  // the overlay on open.
  const visitRef = useRef(visit);
  useEffect(() => {
    if (visitRef.current === visit) return;
    visitRef.current = visit;
    if (open) close();
  }, [visit, open, close]);

  const select = (opening: OpenableOpening, from: 'search' | 'surprise' = 'search') => {
    close();
    openOpening(opening, from);
  };

  const selectResult = (result: SearchResult, rank: number) => {
    trackEvent('search_select', { surface: 'overlay', rank, query_shape: queryShape(query) });
    select(result);
  };

  const surpriseMe = async () => {
    const opening = await fetchRandomOpening();
    if (opening) select(opening, 'surprise');
  };

  if (!open) return null;

  const showResults = hasQuery && results.length > 0;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Search openings">
      <div className={styles.header}>
        <div className={styles.inputWrap}>
          <Search size={15} className={styles.inputIcon} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') openFirst(selectResult);
            }}
            placeholder={homeBoard ? SEARCH_HINT : 'Search openings...'}
            className={styles.input}
          />
        </div>
        <button type="button" className={styles.cancelBtn} onClick={close}>
          Cancel
        </button>
      </div>

      <div className={styles.body}>
        {!hasQuery && <SearchHub onSelect={(opening) => select(opening)} onSurprise={surpriseMe} />}

        {hasQuery && searching && results.length === 0 && (
          <div className={styles.searchingNote} role="status">
            Searching…
          </div>
        )}

        {/* No count line: the openings appearing are the feedback, the same
            reason there is no "did you mean". */}
        {showResults && (
          <SearchScope band={scope.band} fromQuery={scope.fromQuery} onChange={setBand} />
        )}
        {showResults && (
          <ul className={styles.rowList}>
            {results.map((opening, i) => (
              <li key={`${opening.fen}-${i}`}>
                <SearchRow
                  opening={opening}
                  saved={opening.saved}
                  onSelect={() => selectResult(opening, i)}
                />
              </li>
            ))}
          </ul>
        )}

        {noResults && <SearchNoResults />}
      </div>

      {/* Outside the scrolling body, same as the hero dropdown: twenty results
          deep is exactly where someone gives up, and that is where this has to
          still be on screen. */}
      {showResults && (
        <div className={styles.surpriseFooter}>
          <SurpriseRow onSurprise={surpriseMe} />
        </div>
      )}
    </div>
  );
};

export default SearchOverlay;
