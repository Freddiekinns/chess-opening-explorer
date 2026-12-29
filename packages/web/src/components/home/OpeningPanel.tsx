import React, { Suspense, useRef } from 'react';
import { numbered, replyName, type PanelTab } from '../../lib/boardLine';
import {
  shareText,
  type BoardOpening,
  type BoardPosition,
  type MovesView,
} from '../../lib/boardPosition';
import type { BandId } from '../../lib/lichessExplorer';
import type { PlanReference } from '../../lib/planReferences';
import { MoveRow, NextMoves } from './NextMoves';
import { OpeningMoves, type OpeningMovesProps } from './OpeningMoves';
import { MasterGames, PlansTab, Shelf, SHELF_FIRST } from './openingTabs';
import { Overview } from './Overview';
import { PositionTools } from './PositionTools';
import { Results } from './Results';
import styles from './OpeningPanel.module.css';

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'moves', label: 'Next moves' },
  { id: 'plans', label: 'Plans' },
  { id: 'videos', label: 'Videos' },
  { id: 'studies', label: 'Studies' },
  { id: 'masters', label: 'Master games' },
];

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h1 className={styles.name} tabIndex={-1}>
    {children}
  </h1>
);

interface StartPanelProps {
  /** The heading is above the board on a phone. */
  heading: boolean;
  position: BoardPosition;
  view: MovesView | null;
  band: BandId;
  onBandChange: (band: BandId) => void;
  onPlay: (san: string) => void;
}

/** The board before a move. */
export const StartPanel: React.FC<StartPanelProps> = (props) => {
  const { heading, position, view, band, onBandChange, onPlay } = props;
  return (
    <div className={styles.panel}>
      {heading && <Heading>{START_HEADING}</Heading>}
      <NextMoves position={position} view={view} ply={0} onPlay={onPlay} />
      <Results view={view} band={band} onBandChange={onBandChange} />
    </div>
  );
};

export const START_HEADING = 'Play moves on the board';

interface OutOfBookProps {
  position: BoardPosition;
  ply: number;
  /** Every move of the line, including any ahead of this position. */
  line: string[];
  /** The last named opening on the way. */
  lastNamed: { ply: number; position: BoardPosition; view: MovesView | null } | null;
  onPlay: (san: string) => void;
  /** Goes back to a point on the line, and plays another move from there. */
  onBackTo: (ply: number, san?: string) => void;
  /** Absent on a phone, whose name above the board says where this is. */
  tools?: React.ComponentProps<typeof PositionTools>;
}

/** What to say, and where to go, when the position has no name. */
export const OutOfBook: React.FC<OutOfBookProps> = (props) => {
  const { position, ply, line, lastNamed, onPlay, onBackTo } = props;
  const ways = Object.entries(position.named);
  const from = lastNamed?.position;
  const leftAt = lastNamed ? lastNamed.ply : 0;
  // The move that left, which can be some way before the last one.
  const left = line[leftAt] && numbered(leftAt, line[leftAt]);
  const instead = (lastNamed?.view?.result.moves ?? [])
    .filter((move) => move.san !== line[leftAt])
    .slice(0, 3);
  return (
    <div className={styles.panel} data-testid="opening-panel">
      {props.tools && (
        <div className={styles.head}>
          <Heading>Out of book</Heading>
          <PositionTools {...props.tools} />
        </div>
      )}
      <p className={styles.lead}>
        {lastNamed && left ? `${left} took you out of the book.` : 'This position has no name.'}
        {from?.opening && (
          <>
            {' '}
            Before that you were in the{' '}
            <button type="button" className={styles.inlineButton} onClick={() => onBackTo(leftAt)}>
              {from.opening.name}
            </button>
            .
          </>
        )}{' '}
        You can keep playing on the board.
      </p>
      {ways.length > 0 && (
        <>
          <h2 className={styles.listTitle}>Moves that lead back to the book</h2>
          <ul className={styles.list}>
            {ways.slice(0, 6).map(([san, page]) => (
              <MoveRow
                key={san}
                ply={ply}
                san={san}
                page={page}
                label={page.name}
                onPlay={onPlay}
              />
            ))}
          </ul>
        </>
      )}
      {instead.length > 0 && (
        <>
          <h2 className={styles.listTitle}>
            {leftAt === 0 ? 'Most popular first moves' : `Most popular alternatives to ${left}`}
          </h2>
          <ul className={styles.list}>
            {instead.map(({ san, games }) => {
              const page = from?.named[san];
              return (
                <MoveRow
                  key={san}
                  ply={leftAt}
                  san={san}
                  page={page}
                  label={page && replyName(from?.opening?.name, page.name, leftAt, san)}
                  share={shareText(games, lastNamed!.view!.result.totalGames)}
                  onPlay={(chosen) => onBackTo(leftAt, chosen)}
                />
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};

interface OpeningPanelProps extends OpeningMovesProps {
  opening: BoardOpening;
  /** The opening's name, and what to do with it. */
  head: React.ReactNode;
  band: BandId;
  onBandChange: (band: BandId) => void;
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  onPlan: (reference: PlanReference | null) => void;
}

/** The opening, beside the board on a computer: its name, what it's about, how
 *  it scores, and a tab for each thing to do next. A phone's is PhoneOpening. */
export const OpeningPanel: React.FC<OpeningPanelProps> = (props) => {
  const { head, band, onBandChange, tab, onTab, onPlan, ...moves } = props;
  const { opening, here } = moves;
  const tabs = useRef<HTMLDivElement>(null);

  const onTabKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length];
    onTab(next.id);
    tabs.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };

  return (
    <div className={styles.panel} data-testid="opening-panel">
      {head}
      {opening.description && <Overview text={opening.description} />}
      <Results view={here.view} band={band} onBandChange={onBandChange} />

      <div className={styles.tabs} role="tablist" ref={tabs} onKeyDown={onTabKey}>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="opening-tab"
            tabIndex={tab === id ? 0 : -1}
            className={`${styles.tab} ${tab === id ? styles.tabOn : ''}`}
            onClick={() => onTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="opening-tab" role="tabpanel" aria-labelledby={`tab-${tab}`} className={styles.body}>
        <Suspense
          fallback={
            <p className={styles.note} role="status">
              Loading…
            </p>
          }
        >
          {tab === 'moves' && <OpeningMoves {...moves} />}
          {tab === 'plans' &&
            (opening.common_plans.length > 0 ? (
              <PlansTab
                fen={opening.fen}
                plans={opening.common_plans}
                phone={false}
                onReference={onPlan}
              />
            ) : (
              <p className={styles.note}>No plans written for this opening yet.</p>
            ))}
          {(tab === 'videos' || tab === 'studies') && (
            <Shelf fen={opening.fen} name={opening.name} kind={tab} first={SHELF_FIRST} />
          )}
          {tab === 'masters' && <MasterGames key={opening.fen} fen={opening.fen} />}
        </Suspense>
      </div>
    </div>
  );
};
