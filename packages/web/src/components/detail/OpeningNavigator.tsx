import React, { useId, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { trackEvent } from '../../lib/analytics';
import type { TreeContext } from '../../hooks/useOpeningTree';
import type { ExplorerResult } from '../../lib/lichessExplorer';
import { mergeExplorerMoves, type MergedMoveRow } from '../../lib/bookExplorerMerge';
import { alternativesCaption, movesCaption, movesScope } from '../../lib/explorerStats';
import { canSortByWinRate, sortMoveRows, type MoveSort } from '../../lib/moveSort';
import { MoveSortSelect } from './MoveSortSelect';
import type { BandId } from '../../lib/lichessExplorer';
import {
  alternativesToggleLabel,
  deduplicateAncestors,
  formatCount,
  getMoveNumber,
  pliesFromFen,
  sortNodesByPopularity,
  stripMoveNumber,
  EXPLORER_STEP,
} from '../../lib/openingBook';
import styles from './OpeningNavigator.module.css';

const CONTINUATIONS_COLLAPSED_LIMIT = 5;
const ALTERNATIVES_COLLAPSED_LIMIT = 5;

interface OpeningNavigatorProps {
  treeData: TreeContext | null;
  loading: boolean;
  /**
   * Live explorer stats for the current position at the active level.
   * Optional progressive enhancement (sidebar unification): when present,
   * "Next moves" rows re-rank by actual play, gain W/D/L mini bars, and
   * popular moves with no page in the book join as inert off-book rows.
   * Absent or null, rows keep the same bars from their bundled snapshot
   * stats (all rated Lichess games) — just no off-book rows.
   */
  explorer?: ExplorerResult | null;
  /** Explorer stats for the parent position — the same treatment for Alternatives. */
  parentExplorer?: ExplorerResult | null;
  /** Active level, for the captions. */
  band?: BandId | null;
  /** True when live explorer data drives the rows — gates the level echo. */
  live?: boolean;
  /** The next move being pointed at (hover or keyboard focus), null on leaving it. */
  onPreviewMove?: (san: string | null) => void;
  /** How Next moves is ranked; the control shows only when a change can be reported. */
  sort?: MoveSort;
  onSortChange?: (sort: MoveSort) => void;
}

function statsTitle(row: MergedMoveRow): string | undefined {
  if (!row.stats) return undefined;
  const { whitePct, drawPct, blackPct, games } = row.stats;
  return (
    `White wins ${Math.round(whitePct)}% · draws ${Math.round(drawPct)}% · ` +
    `black wins ${Math.round(blackPct)}% (${formatCount(games)} games)`
  );
}

interface MoveRowsProps {
  rows: MergedMoveRow[];
  ply: number;
  maxCount: number;
  countLabel: string;
  /** True when explorer data drives this list — retires the orange popularity bar. */
  hasStats: boolean;
  alternatives?: boolean;
  onPreview?: (san: string | null) => void;
}

/* The two figures on each row are coloured, not named, and their meaning
   lived in a hover-only title. Named once per card, in the caption, in the
   swatch style of the win-rate legend above. */
const RowKey: React.FC = () => (
  <span className={styles.rowKey} aria-hidden="true">
    <span className={styles.rowKeyItem}>
      <span className={`${styles.swatch} ${styles.swatchWhite}`} />
      White wins
    </span>
    <span className={styles.rowKeyItem}>
      <span className={`${styles.swatch} ${styles.swatchBlack}`} />
      Black wins
    </span>
  </span>
);

const MoveRows: React.FC<MoveRowsProps> = ({
  rows,
  ply,
  maxCount,
  countLabel,
  hasStats,
  alternatives,
  onPreview,
}) => (
  <div className={styles.rows}>
    {rows.map((row, i) => {
      const movePrefix = getMoveNumber(ply);
      const barPercent = maxCount > 0 ? Math.max((row.count / maxCount) * 100, 2) : 0;
      const inner = (
        <>
          <span className={styles.rowTop}>
            <span className={styles.rowMove}>
              {movePrefix}
              {row.san}
            </span>
            {row.name !== null ? (
              <span className={styles.rowName}>{row.name}</span>
            ) : (
              <span className={styles.rowName}>
                <span className={styles.offBookTag}>off-book</span>
              </span>
            )}
          </span>
          <span className={styles.rowBottom}>
            {row.stats && (
              <span className={styles.rowPctWhite}>{Math.round(row.stats.whitePct)}%</span>
            )}
            <span className={`${styles.rowBarWrap} ${row.stats ? styles.rowBarWrapStats : ''}`}>
              {row.stats ? (
                <span className={styles.resultBar} aria-hidden="true">
                  <span
                    className={styles.resultWhite}
                    style={{ width: `${row.stats.whitePct}%` }}
                  />
                  <span className={styles.resultDraw} style={{ width: `${row.stats.drawPct}%` }} />
                  <span
                    className={styles.resultBlack}
                    style={{ width: `${row.stats.blackPct}%` }}
                  />
                </span>
              ) : !hasStats ? (
                <span className={styles.rowBar} style={{ width: `${barPercent}%` }} />
              ) : null}
            </span>
            {row.stats && (
              <span className={styles.rowPctBlack}>{Math.round(row.stats.blackPct)}%</span>
            )}
            <span className={styles.rowCount}>
              {row.stats
                ? `${formatCount(row.stats.games)} games`
                : row.count > 0
                  ? `${formatCount(row.count)} ${countLabel}`
                  : '—'}
            </span>
          </span>
        </>
      );

      if (row.fen === null) {
        return (
          <div
            key={row.key}
            className={`${styles.contRow} ${styles.offBookRow}`}
            style={{ animationDelay: `${i * 30}ms` }}
            title={statsTitle(row)}
            onMouseEnter={() => onPreview?.(row.san)}
            onMouseLeave={() => onPreview?.(null)}
          >
            {inner}
          </div>
        );
      }

      return (
        <Link
          key={row.key}
          to={`/opening/${encodeURIComponent(row.fen)}`}
          state={EXPLORER_STEP}
          onClick={() => trackEvent('opening_nav', { via: 'explorer' })}
          onMouseEnter={() => onPreview?.(row.san)}
          onMouseLeave={() => onPreview?.(null)}
          onFocus={() => onPreview?.(row.san)}
          onBlur={() => onPreview?.(null)}
          className={`${styles.contRow} ${alternatives ? styles.altRow : ''}`}
          style={{ animationDelay: `${i * 30}ms` }}
          title={statsTitle(row)}
          aria-label={
            row.stats ? `${movePrefix}${row.san} ${row.name ?? ''} — ${statsTitle(row)}` : undefined
          }
        >
          {inner}
        </Link>
      );
    })}
  </div>
);

/**
 * The move lists inside the ExplorerCard: breadcrumb, next moves and the
 * alternatives to the move that reached this position. It renders as a plain
 * section — the card owns the border, the shadow and the "Opening explorer"
 * heading, because the level pills in that header govern these rows.
 */
export const OpeningNavigator: React.FC<OpeningNavigatorProps> = ({
  treeData,
  loading,
  explorer = null,
  parentExplorer = null,
  band = null,
  live = false,
  onPreviewMove,
  sort = 'popular',
  onSortChange,
}) => {
  const [continuationsExpanded, setContinuationsExpanded] = useState(false);
  const [alternativesExpanded, setAlternativesExpanded] = useState(false);
  const [alternativesOpen, setAlternativesOpen] = useState(false);
  const alternativesId = useId();

  // Reset expanded states when navigating to a different opening
  const currentFen = treeData?.current?.fen;
  useEffect(() => {
    setContinuationsExpanded(false);
    setAlternativesExpanded(false);
    setAlternativesOpen(false);
  }, [currentFen]);

  if (loading) {
    return (
      <div className={styles.book}>
        <div className={styles.skeleton}>
          <div className={styles.skeletonStrip} />
          <div className={styles.skeletonActive} />
          <div className={styles.skeletonRows}>
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
          </div>
          <div className={styles.skeletonPills}>
            <div className={styles.skeletonPill} />
            <div className={styles.skeletonPill} />
            <div className={styles.skeletonPill} />
          </div>
        </div>
      </div>
    );
  }

  if (!treeData?.current) return null;

  const { current, ancestors = [], children = [], siblings = [] } = treeData;
  // Plies played to reach this position; children sit at index pliesPlayed,
  // the current move (and its alternatives) at pliesPlayed - 1.
  const pliesPlayed = pliesFromFen(current.fen) ?? ancestors.length + 1;
  const currentMoveIdx = pliesPlayed - 1;

  // Deduplicate ancestors for breadcrumb display
  const breadcrumbAncestors = deduplicateAncestors(ancestors);

  // Use gamesPlayed for bars and counts; fall back to descendantCount if no games data
  const allNodes = [...children, ...siblings];
  const hasGamesData = allNodes.some((n) => (n.gamesPlayed || 0) > 0);
  const getCount = (node: { gamesPlayed?: number; descendantCount?: number }) =>
    hasGamesData ? node.gamesPlayed || 0 : node.descendantCount || 0;
  const countLabel = hasGamesData ? 'games' : 'lines';
  const sortedChildren = sortNodesByPopularity(children, getCount);
  const sortedSiblings = sortNodesByPopularity(siblings, getCount);

  // Find max count for relative bar widths
  const maxCount = Math.max(...allNodes.map(getCount), 1);

  // Merge live explorer data into the book lists (no-op passthrough without it)
  const popularChildRows = mergeExplorerMoves(
    sortedChildren.map((child) => ({
      san: stripMoveNumber(child.move),
      name: child.name,
      fen: child.fen,
      count: getCount(child),
      snapshotStats: child.stats ?? null,
    })),
    explorer?.moves ?? null
  );
  const sortable = Boolean(onSortChange) && canSortByWinRate(popularChildRows);
  const childRows = sortable ? sortMoveRows(popularChildRows, sort) : popularChildRows;
  const currentSan = stripMoveNumber(current.move || '');
  const siblingRows = mergeExplorerMoves(
    sortedSiblings.map((sibling) => ({
      san: stripMoveNumber(sibling.move),
      name: sibling.name,
      fen: sibling.fen,
      count: getCount(sibling),
      snapshotStats: sibling.stats ?? null,
    })),
    parentExplorer?.moves ?? null,
    { excludeSans: currentSan ? [currentSan] : [] }
  );

  // One key per card, on the first list that shows the two figures.
  const keyOnNext = childRows.length > 0 && childRows.some((row) => row.stats);
  const keyOnAlternatives = !keyOnNext && siblingRows.some((row) => row.stats);

  // "Instead of 3.e3" — anchor the alternatives to the move actually played
  const alternativesLabel =
    currentSan && currentMoveIdx >= 0
      ? `Instead of ${getMoveNumber(currentMoveIdx)}${currentSan}`
      : 'Alternatives';

  return (
    <div className={styles.book}>
      {/* Opening hierarchy breadcrumb */}
      {breadcrumbAncestors.length > 0 && (
        <div className={`${styles.section} ${styles.sectionFirst}`}>
          <nav className={styles.breadcrumb} aria-label="Opening hierarchy">
            {breadcrumbAncestors.map((ancestor, i) => (
              <React.Fragment key={ancestor.fen}>
                {i > 0 && (
                  <span className={styles.breadcrumbSep} aria-hidden="true">
                    ›
                  </span>
                )}
                <Link
                  to={`/opening/${encodeURIComponent(ancestor.fen)}`}
                  className={styles.breadcrumbLink}
                  state={EXPLORER_STEP}
                  onClick={() => trackEvent('opening_nav', { via: 'breadcrumb' })}
                >
                  {ancestor.name}
                </Link>
              </React.Fragment>
            ))}
            <span className={styles.breadcrumbSep} aria-hidden="true">
              ›
            </span>
            <span className={styles.breadcrumbCurrent}>{current.name}</span>
          </nav>
        </div>
      )}

      {/* Next moves — the one list of what gets played from here */}
      {childRows.length > 0 &&
        (() => {
          const canCollapse = childRows.length > CONTINUATIONS_COLLAPSED_LIMIT;
          const visibleRows =
            canCollapse && !continuationsExpanded
              ? childRows.slice(0, CONTINUATIONS_COLLAPSED_LIMIT)
              : childRows;
          const hiddenCount = childRows.length - CONTINUATIONS_COLLAPSED_LIMIT;

          return (
            <div
              className={`${styles.section} ${breadcrumbAncestors.length === 0 ? styles.sectionFirst : ''}`}
            >
              <div className={styles.sectionHead}>
                <h3 className={styles.sectionLabel}>Next moves</h3>
                {sortable && onSortChange && <MoveSortSelect sort={sort} onChange={onSortChange} />}
              </div>
              <div className={styles.sectionSublabel}>
                <span>{sortable ? movesScope(band, live) : movesCaption(band, live)}</span>
                {keyOnNext && <RowKey />}
              </div>
              <MoveRows
                rows={visibleRows}
                ply={pliesPlayed}
                maxCount={maxCount}
                countLabel={countLabel}
                hasStats={childRows.some((row) => row.stats !== null)}
                onPreview={onPreviewMove}
              />
              {canCollapse && (
                <button
                  className={styles.showMoreBtn}
                  onClick={() => setContinuationsExpanded(!continuationsExpanded)}
                >
                  {continuationsExpanded ? 'Show less' : `Show ${hiddenCount} more moves`}
                </button>
              )}
            </div>
          );
        })()}

      {/* Alternatives to the move that reached this position */}
      {siblingRows.length > 0 &&
        (() => {
          const canCollapse = siblingRows.length > ALTERNATIVES_COLLAPSED_LIMIT;
          const visibleRows =
            canCollapse && !alternativesExpanded
              ? siblingRows.slice(0, ALTERNATIVES_COLLAPSED_LIMIT)
              : siblingRows;
          const hiddenCount = siblingRows.length - ALTERNATIVES_COLLAPSED_LIMIT;

          return (
            <div className={styles.section}>
              <button
                type="button"
                className={styles.showMoreBtn}
                aria-expanded={alternativesOpen}
                aria-controls={alternativesId}
                onClick={() => setAlternativesOpen(!alternativesOpen)}
              >
                {alternativesOpen
                  ? 'Hide alternatives'
                  : alternativesToggleLabel(alternativesLabel, siblingRows.length)}
              </button>
              {/* Closed, not removed: the rows and their links stay in the DOM. */}
              <div
                id={alternativesId}
                hidden={!alternativesOpen}
                className={styles.alternativesBody}
              >
                <div className={styles.sectionLabel}>{alternativesLabel}</div>
                <div className={styles.sectionSublabel}>
                  <span>{alternativesCaption(band, live)}</span>
                  {keyOnAlternatives && <RowKey />}
                </div>
                <MoveRows
                  rows={visibleRows}
                  ply={currentMoveIdx}
                  maxCount={maxCount}
                  countLabel={countLabel}
                  hasStats={siblingRows.some((row) => row.stats !== null)}
                  alternatives
                />
                {canCollapse && (
                  <button
                    className={styles.showMoreBtn}
                    onClick={() => setAlternativesExpanded(!alternativesExpanded)}
                  >
                    {alternativesExpanded ? 'Show less' : `Show ${hiddenCount} more moves`}
                  </button>
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
};

export default OpeningNavigator;
