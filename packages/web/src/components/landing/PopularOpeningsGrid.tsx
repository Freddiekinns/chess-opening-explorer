import React from 'react';
import { OpeningCard } from '../shared/OpeningCard';
import { levelLabel } from '../../lib/styleProfile';
import { FilterBar } from '../filters/FilterBar';
import { FilterSheet } from '../filters/FilterSheet';
import { Toast } from '../shared/Toast';
import { useBrowse, type BrowseItem } from '../../hooks/useBrowse';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useRepertoireToast } from '../../hooks/useRepertoireToast';
import { formatWindow } from '../../lib/statsWindow';
import { levelPlayers } from '../../lib/lichessExplorer';
import { levelEcho } from '../../lib/explorerStats';

interface PopularOpeningsGridProps {
  className?: string;
  /** The heading and its line; today's page keeps the ones below. */
  title?: string;
  subtitle?: string;
  /** Style words on the cards. */
  tags?: boolean;
  /** Out of sight, to be come back to: keeps its cards and filters. */
  paused?: boolean;
  /** Takes a plain click on a card; without it the card goes to its page. */
  onOpen?: (opening: BrowseItem) => void;
}

/**
 * The Discover grid. Items, the result count and the facet counts all come
 * from one /api/openings/browse request, so the number on screen and the cards
 * under it cannot disagree — they used to come from two different fetches
 * (a popular list for the counts, popular-by-eco for the grid).
 *
 * The heading stays "Popular openings": the default sort is most played, so
 * the unfiltered view is exactly that.
 */
export const PopularOpeningsGrid: React.FC<PopularOpeningsGridProps> = ({
  className = '',
  title = 'Popular openings',
  subtitle = 'The most popular openings for every style of play, from classic variations to hypermodern',
  tags = true,
  paused = false,
  onOpen,
}) => {
  const {
    items,
    facets,
    total,
    remaining,
    statsWindow,
    loading,
    loadingMore,
    error,
    filters,
    activeCount,
    band,
    setBand,
    setFacet,
    prefetchFilters,
    clear,
    loadMore,
    retry,
  } = useBrowse({ paused });

  const isMobile = useIsMobile();
  const { isSaved, toggleWithToast, toast } = useRepertoireToast();

  const controlProps = {
    facets,
    filters,
    total,
    activeCount,
    loading,
    onFacetChange: setFacet,
    onClear: clear,
    band,
    onBandChange: setBand,
  };
  // Small print beside the count, desktop only: mobile cards show no game
  // counts, so a date there qualifies nothing on screen. With a level set it
  // carries the range too, beside the numbers it scopes, as the detail page's
  // source line does; the heading names the players.
  const note = statsWindow
    ? ['Lichess', band && levelEcho(band), formatWindow(statsWindow)].filter(Boolean).join(' · ')
    : undefined;

  return (
    <section className={`popular-openings-section ${className}`}>
      <div className="section-header">
        <h2>{band ? `Popular with ${levelPlayers(band)}` : title}</h2>
        <p className="section-subtitle">{subtitle}</p>
      </div>

      <div
        className="filters-container"
        onPointerEnter={prefetchFilters}
        onPointerDown={prefetchFilters}
        onFocus={prefetchFilters}
      >
        {isMobile ? <FilterSheet {...controlProps} /> : <FilterBar {...controlProps} note={note} />}
      </div>

      {error ? (
        <div className="empty-state">
          <p>Could not load openings just now.</p>
          <button onClick={retry} className="reset-filter-btn">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="openings-grid">
            {items.map((opening) => (
              <OpeningCard
                key={opening.fen}
                opening={opening as never}
                showEco={true}
                showBoard={true}
                showStar={true}
                showTags={tags}
                isStarred={isSaved(opening.fen)}
                onStarClick={() =>
                  toggleWithToast({
                    fen: opening.fen,
                    name: opening.name,
                    eco: opening.eco,
                    moves: opening.moves,
                    complexity: levelLabel(opening.style_profile),
                  })
                }
                className="opening-grid-item"
                onOpen={onOpen && (() => onOpen(opening))}
              />
            ))}
          </div>

          {remaining > 0 && (
            <div className="load-more-section">
              <button onClick={loadMore} className="load-more-btn" disabled={loadingMore}>
                {loadingMore ? 'Loading…' : `Load more (${remaining.toLocaleString()} remaining)`}
              </button>
            </div>
          )}

          {!loading && items.length === 0 && (
            <div className="empty-state">
              <p>No openings match these filters.</p>
              {/* Not "Clear filters" — the bar above already offers that, and
                  two buttons with one label is a coin toss. This says what the
                  user gets. */}
              <button onClick={clear} className="reset-filter-btn">
                Show all openings
              </button>
            </div>
          )}
        </>
      )}

      {toast && <Toast message={toast.message} onUndo={toast.onUndo} />}
    </section>
  );
};
