import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { trackEvent } from '../../../lib/analytics';
import { ChevronDown } from 'lucide-react';
import LevelLens from '../LevelLens';
import type { TreeContext } from '../../../hooks/useOpeningTree';
import type { ExplorerQuery } from '../../../hooks/useExplorerResult';
import { withoutCheckMark } from '../../../lib/plannedMoves';
import { mergeExplorerMoves, type MergedMoveRow } from '../../../lib/bookExplorerMerge';
import {
  alternativesToggleLabel,
  deduplicateAncestors,
  formatCount,
  getMoveNumber,
  planTagLabel,
  pliesFromFen,
  sortNodesByPopularity,
  stripMoveNumber,
  EXPLORER_STEP,
} from '../../../lib/openingBook';
import type { BandId, ExplorerResult } from '../../../lib/lichessExplorer';
import {
  alternativesCaption,
  explorerSourceLine,
  gamesStatLabel,
  liveStatsView,
  movesCaption,
  snapshotStatsView,
  type PopularityStats,
} from '../../../lib/explorerStats';
import styles from './MobileDataSurface.module.css';

/**
 * The mobile "one data surface" (Claude Design handoff, Opening Details
 * Mobile 2a): level pills, level stats, breadcrumb, continuations and
 * alternatives in a single card, so changing the level visibly re-shades
 * every number below it. Replaces the separate WinRatePanel +
 * OpeningNavigator cards on ≤767px only — desktop keeps both.
 */

const ROWS_COLLAPSED_LIMIT = 3;

interface MobileDataSurfaceProps {
  fen: string;
  band: BandId | null;
  onBandChange: (band: BandId | null) => void;
  /** Snapshot stats (all rated Lichess games) — fallback when live data fails. */
  popularityStats: PopularityStats | null;
  /** Live explorer query for the current position at the active band. */
  explorer: ExplorerQuery;
  /** Explorer stats for the parent position — powers the alternatives rows. */
  parentExplorer: ExplorerResult | null;
  treeData: TreeContext | null;
  /** Moves the page's Common plans name as playable now, by side (Next moves only). */
  planned?: Map<string, 'white' | 'black'>;
}

function rowStatsTitle(row: MergedMoveRow): string | undefined {
  if (!row.stats) return undefined;
  const { whitePct, drawPct, blackPct, games } = row.stats;
  return (
    `White wins ${Math.round(whitePct)}% · draws ${Math.round(drawPct)}% · ` +
    `black wins ${Math.round(blackPct)}% (${formatCount(games)} games)`
  );
}

/* The two figures on each row are coloured, not named, and the title that
   explained them never shows on touch. Named once per card, in the caption,
   in the swatch style of the win-rate legend above. */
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

const MoveRow: React.FC<{
  row: MergedMoveRow;
  ply: number;
  countLabel: string;
  plannedSide?: 'white' | 'black';
}> = ({ row, ply, countLabel, plannedSide }) => {
  const inner = (
    <>
      <span className={styles.rowTop}>
        <span className={styles.rowSan}>
          {getMoveNumber(ply)}
          {row.san}
        </span>
        {row.name === null && <span className={styles.offBookTag}>off-book</span>}
        <span className={styles.rowName}>{row.name ?? ''}</span>
        {plannedSide && <span className={styles.planTag}>{planTagLabel(plannedSide)}</span>}
      </span>
      <span className={styles.rowBottom}>
        {row.stats ? (
          <>
            <span className={styles.rowPctWhite}>{Math.round(row.stats.whitePct)}%</span>
            <span className={styles.rowBar} aria-hidden="true">
              <span className={styles.rowBarWhite} style={{ width: `${row.stats.whitePct}%` }} />
              <span className={styles.rowBarDraw} style={{ width: `${row.stats.drawPct}%` }} />
              <span className={styles.rowBarBlack} style={{ width: `${row.stats.blackPct}%` }} />
            </span>
            <span className={styles.rowPctBlack}>{Math.round(row.stats.blackPct)}%</span>
            <span className={styles.rowGames}>{formatCount(row.stats.games)} games</span>
          </>
        ) : (
          <span className={styles.rowGames}>
            {row.count > 0 ? `${formatCount(row.count)} ${countLabel}` : '—'}
          </span>
        )}
      </span>
    </>
  );

  if (row.fen === null) {
    return (
      <div className={`${styles.moveRow} ${styles.moveRowOffBook}`} title={rowStatsTitle(row)}>
        {inner}
      </div>
    );
  }
  return (
    <Link
      to={`/opening/${encodeURIComponent(row.fen)}`}
      state={EXPLORER_STEP}
      onClick={() => trackEvent('opening_nav', { via: 'explorer' })}
      className={styles.moveRow}
      title={rowStatsTitle(row)}
      aria-label={
        row.stats
          ? `${getMoveNumber(ply)}${row.san} ${row.name ?? ''} — ${rowStatsTitle(row)}`
          : undefined
      }
    >
      {inner}
    </Link>
  );
};

const MoveRowList: React.FC<{
  rows: MergedMoveRow[];
  ply: number;
  countLabel: string;
  planned?: Map<string, 'white' | 'black'>;
}> = ({ rows, ply, countLabel, planned }) => {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = rows.length > ROWS_COLLAPSED_LIMIT;
  const visible = canCollapse && !expanded ? rows.slice(0, ROWS_COLLAPSED_LIMIT) : rows;

  return (
    <>
      <div className={styles.rowList}>
        {visible.map((row) => (
          <MoveRow
            key={row.key}
            row={row}
            ply={ply}
            countLabel={countLabel}
            plannedSide={planned?.get(withoutCheckMark(row.san))}
          />
        ))}
      </div>
      {canCollapse && (
        <button type="button" className={styles.showMoreBtn} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : `Show ${rows.length - ROWS_COLLAPSED_LIMIT} more moves`}
        </button>
      )}
    </>
  );
};

export const MobileDataSurface: React.FC<MobileDataSurfaceProps> = ({
  fen,
  band,
  onBandChange,
  popularityStats,
  explorer,
  parentExplorer,
  treeData,
  planned,
}) => {
  const [crumbOpen, setCrumbOpen] = useState(false);
  const [alternativesOpen, setAlternativesOpen] = useState(false);
  const alternativesId = useId();

  // Hold the last live result while a band switch is loading so the stats
  // dim instead of flashing to a placeholder (design's loading treatment).
  // A new position drops the held result — stale numbers must never carry
  // across pages.
  const lastResultRef = useRef<{ fen: string; band: BandId; result: ExplorerResult } | null>(null);
  useEffect(() => {
    if (explorer.result && band) {
      lastResultRef.current = { fen, band, result: explorer.result };
    }
  }, [explorer.result, fen, band]);
  useEffect(() => {
    setCrumbOpen(false);
    setAlternativesOpen(false);
    if (lastResultRef.current && lastResultRef.current.fen !== fen) {
      lastResultRef.current = null;
    }
  }, [fen]);

  const heldResult =
    explorer.result ?? (lastResultRef.current?.fen === fen ? lastResultRef.current.result : null);

  const live = Boolean(band) && !explorer.failed;
  const snapshotView = snapshotStatsView(popularityStats);
  const liveView = heldResult ? liveStatsView(heldResult) : null;
  const statsView = live ? liveView : snapshotView;
  const loadingDim = explorer.loading;
  const tooFewGames = live && !explorer.loading && heldResult !== null && liveView === null;
  // Nothing left to wait for: the fetch failed and there is no snapshot behind
  // it. Without this the block fell through to the "Loading Lichess data…"
  // placeholder and stayed there for good, and the "showing a saved snapshot"
  // note is unreachable because it lives inside the statsView branch. Desktop's
  // WinRatePanel returns null in the same state.
  const noStatsAtAll = Boolean(band) && explorer.failed && snapshotView === null;

  // ── Opening book lists (same rules as the desktop OpeningNavigator) ──
  const current = treeData?.current ?? null;
  const ancestors = treeData?.ancestors ?? [];
  const children = treeData?.children ?? [];
  const siblings = treeData?.siblings ?? [];

  const pliesPlayed = current ? (pliesFromFen(current.fen) ?? ancestors.length + 1) : 0;
  const currentMoveIdx = pliesPlayed - 1;
  const breadcrumbAncestors = deduplicateAncestors(ancestors);

  const allNodes = [...children, ...siblings];
  const hasGamesData = allNodes.some((n) => (n.gamesPlayed || 0) > 0);
  const getCount = (node: { gamesPlayed?: number; descendantCount?: number }) =>
    hasGamesData ? node.gamesPlayed || 0 : node.descendantCount || 0;
  const countLabel = hasGamesData ? 'games' : 'lines';

  const childRows = mergeExplorerMoves(
    sortNodesByPopularity(children, getCount).map((child) => ({
      san: stripMoveNumber(child.move),
      name: child.name,
      fen: child.fen,
      count: getCount(child),
      snapshotStats: child.stats ?? null,
    })),
    explorer.result?.moves ?? null
  );
  const currentSan = current ? stripMoveNumber(current.move || '') : '';
  const siblingRows = mergeExplorerMoves(
    sortNodesByPopularity(siblings, getCount).map((sibling) => ({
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

  const alternativesLabel =
    currentSan && currentMoveIdx >= 0
      ? `Instead of ${getMoveNumber(currentMoveIdx)}${currentSan}`
      : 'Alternatives';

  // Collapsed breadcrumb: first crumb › … › last crumb › current move
  // (null is the ellipsis)
  const crumbSummary =
    breadcrumbAncestors.length > 2
      ? [breadcrumbAncestors[0], null, breadcrumbAncestors[breadcrumbAncestors.length - 1]]
      : breadcrumbAncestors;
  const currentShort = currentSan
    ? `${getMoveNumber(Math.max(currentMoveIdx, 0))}${currentSan}`
    : (current?.name ?? '');

  const hasBook = current !== null && (childRows.length > 0 || siblingRows.length > 0);
  if (!statsView && !loadingDim && !tooFewGames && !noStatsAtAll && !hasBook) return null;

  return (
    <div className={styles.surface}>
      <div className={styles.gradientStrip} aria-hidden="true" />

      <div className={styles.stickyHeader}>
        <div className={styles.headerTop}>
          <h2 className={styles.headerTitle}>Opening explorer</h2>
          <span className={styles.headerSource}>
            {explorerSourceLine(
              band,
              live,
              popularityStats?.analysis_date,
              popularityStats?.window
            )}
          </span>
        </div>
        <LevelLens band={band} onChange={onBandChange} scrollable />
      </div>

      <div
        className={`${styles.statsBlock} ${loadingDim ? styles.dimmed : ''}`}
        aria-busy={loadingDim || undefined}
      >
        {statsView ? (
          <>
            <div className={styles.statsHeader}>
              <span className={styles.statGroup}>
                <span className={styles.statLabel}>{gamesStatLabel(band, live)}</span>
                <span className={styles.statValue}>{statsView.games}</span>
              </span>
              {statsView.elo && (
                <span className={`${styles.statGroup} ${styles.statGroupRight}`}>
                  <span className={styles.statLabel}>Average Elo</span>
                  <span className={`${styles.statValue} ${styles.statValueElo}`}>
                    {statsView.elo}
                  </span>
                </span>
              )}
            </div>
            <div className={styles.resultBar} aria-hidden="true">
              <span className={styles.resultWhite} style={{ width: `${statsView.whitePct}%` }} />
              <span className={styles.resultDraw} style={{ width: `${statsView.drawPct}%` }} />
              <span className={styles.resultBlack} style={{ width: `${statsView.blackPct}%` }} />
            </div>
            <div className={styles.resultLegend}>
              <span className={styles.legendWhite}>White {statsView.whitePct}%</span>
              <span>Draws {statsView.drawPct}%</span>
              <span className={styles.legendBlack}>Black {statsView.blackPct}%</span>
            </div>
            {band && explorer.failed && (
              <div className={styles.statsNote} role="status">
                Live Lichess data isn't available right now — showing a saved snapshot instead.
              </div>
            )}
          </>
        ) : tooFewGames ? (
          <div className={styles.statsPlaceholder}>
            Not enough games at this level to show reliable numbers.
          </div>
        ) : noStatsAtAll ? (
          <div className={styles.statsPlaceholder} role="status">
            Live Lichess data isn&rsquo;t available right now, and there is no saved snapshot for
            this position.
          </div>
        ) : (
          <div className={styles.statsPlaceholder} role="status">
            Loading Lichess data…
          </div>
        )}
      </div>

      {hasBook && current && (
        <div className={`${styles.bookBlock} ${loadingDim ? styles.dimmed : ''}`}>
          {breadcrumbAncestors.length > 0 &&
            (crumbOpen ? (
              <div className={styles.crumbOpen}>
                <span className={styles.crumbPath}>
                  {breadcrumbAncestors.map((ancestor) => (
                    <span key={ancestor.fen} className={styles.crumbSegment}>
                      <Link
                        to={`/opening/${encodeURIComponent(ancestor.fen)}`}
                        className={styles.crumbLink}
                        state={EXPLORER_STEP}
                        onClick={() => trackEvent('opening_nav', { via: 'breadcrumb' })}
                      >
                        {ancestor.name}
                      </Link>
                      <span className={styles.crumbSep} aria-hidden="true">
                        ›
                      </span>
                    </span>
                  ))}
                  <span className={styles.crumbCurrent}>{current.name}</span>
                </span>
                <button
                  type="button"
                  className={styles.crumbToggle}
                  aria-expanded="true"
                  aria-label="Collapse opening hierarchy"
                  onClick={() => setCrumbOpen(false)}
                >
                  <ChevronDown size={14} className={styles.crumbChevronOpen} />
                </button>
              </div>
            ) : (
              // The crumbs are links even collapsed: Googlebot renders as a
              // phone and never opens the trail, so this row is all of the
              // breadcrumb it sees.
              <div className={styles.crumbClosed}>
                <span className={styles.crumbSummary}>
                  {crumbSummary.map((ancestor, i) => (
                    <React.Fragment key={ancestor?.fen ?? i}>
                      {ancestor ? (
                        <Link
                          to={`/opening/${encodeURIComponent(ancestor.fen)}`}
                          className={styles.crumbLink}
                          state={EXPLORER_STEP}
                          onClick={() => trackEvent('opening_nav', { via: 'breadcrumb' })}
                        >
                          {ancestor.name}
                        </Link>
                      ) : (
                        '…'
                      )}
                      <span className={styles.crumbSep} aria-hidden="true">
                        {' › '}
                      </span>
                    </React.Fragment>
                  ))}
                  <span className={styles.crumbCurrentMove}>{currentShort}</span>
                </span>
                <button
                  type="button"
                  className={styles.crumbToggle}
                  aria-expanded="false"
                  aria-label="Show opening hierarchy"
                  onClick={() => setCrumbOpen(true)}
                >
                  <ChevronDown size={14} className={styles.crumbChevron} />
                </button>
              </div>
            ))}

          {childRows.length > 0 && (
            <>
              <div className={styles.bookHeading}>Next moves</div>
              <div className={styles.bookSubheading}>
                <span>{movesCaption(band, live)}</span>
                {keyOnNext && <RowKey />}
              </div>
              <MoveRowList
                rows={childRows}
                ply={pliesPlayed}
                countLabel={countLabel}
                planned={planned}
              />
            </>
          )}

          {siblingRows.length > 0 && (
            <>
              <button
                type="button"
                className={`${styles.showMoreBtn} ${styles.alternativesToggle}`}
                aria-expanded={alternativesOpen}
                aria-controls={alternativesId}
                onClick={() => setAlternativesOpen(!alternativesOpen)}
              >
                {alternativesOpen
                  ? 'Hide alternatives'
                  : alternativesToggleLabel(alternativesLabel, siblingRows.length)}
              </button>
              {/* Closed, not removed: the rows and their links stay in the DOM. */}
              <div id={alternativesId} hidden={!alternativesOpen}>
                <div className={`${styles.bookHeading} ${styles.bookHeadingAlt}`}>
                  {alternativesLabel}
                </div>
                <div className={styles.bookSubheading}>
                  <span>{alternativesCaption(band, live)}</span>
                  {keyOnAlternatives && <RowKey />}
                </div>
                <MoveRowList rows={siblingRows} ply={currentMoveIdx} countLabel={countLabel} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MobileDataSurface;
