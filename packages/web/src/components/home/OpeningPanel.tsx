import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpDown, ChevronDown, ChevronRight, Share2, Star } from 'lucide-react';
import { ResultBar } from '../shared/ResultBar';
import { StyleTags } from '../shared/StyleTags';
import { levelEcho } from '../../lib/explorerStats';
import { LEVEL_OPTIONS, levelName, type BandId } from '../../lib/lichessExplorer';
import type { PlanReference } from '../../lib/planReferences';
import { numbered, replyName, type PanelTab } from '../../lib/boardLine';
import {
  shareText,
  winRate,
  type BoardOpening,
  type BoardPosition,
  type MovesView,
} from '../../lib/boardPosition';
import { PlansTab, ResourcesTab } from './openingTabs';
import styles from './OpeningPanel.module.css';

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'moves', label: 'Next moves' },
  { id: 'plans', label: 'Plans' },
  { id: 'videos', label: 'Videos' },
  { id: 'studies', label: 'Studies' },
];

/** Rows before "Show more": as many as fit beside the board on a laptop. */
const ROWS = 5;

interface OpeningPanelProps {
  /** Null while it loads. */
  position: BoardPosition | null;
  /** The opening's name when the last position already gave it. */
  expectedName?: string;
  /** The name on a suggested opening's tile, where that isn't the site's. */
  label?: string;
  failed: boolean;
  onRetry: () => void;
  /** Moves played to get here. */
  ply: number;
  /** Every move of the line, including any ahead of this position. */
  line: string[];
  view: MovesView | null;
  /** The last named opening on the way, for a position with no name. */
  lastNamed: { ply: number; position: BoardPosition; view: MovesView | null } | null;
  band: BandId;
  onBandChange: (band: BandId) => void;
  phone: boolean;
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  onPlay: (san: string) => void;
  /** Goes back to a point on the line, and plays another move from there. */
  onBackTo: (ply: number, san?: string) => void;
  onPlan: (reference: PlanReference | null) => void;
  saved: boolean;
  onSave: (opening: BoardOpening) => void;
  onShare: () => void;
  onFullPage: () => void;
}

const mover = (ply: number) => (ply % 2 === 0 ? 'White' : 'Black');

/** "10 million", "4.2 million", "380,000": words, as the copy guide has it. */
function gamesText(count: number): string {
  if (count >= 1e9) return `${(count / 1e9).toFixed(1)} billion`;
  if (count >= 1e6) {
    const millions = count / 1e6;
    return `${millions < 10 ? millions.toFixed(1).replace(/\.0$/, '') : Math.round(millions)} million`;
  }
  return count.toLocaleString('en-GB');
}

const Title: React.FC<{ name: string }> = ({ name }) => {
  const colon = name.indexOf(':');
  if (colon < 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, colon + 1)}
      <span className={styles.variation}>{name.slice(colon + 1)}</span>
    </>
  );
};

/** The replies from here, with how often each is played and how it scores. */
const NextMoves: React.FC<{
  position: BoardPosition;
  view: MovesView | null;
  ply: number;
  onPlay: (san: string) => void;
  /** Set when a row was pressed with the keyboard, whose focus goes with it. */
  byKeyboard: React.RefObject<boolean>;
}> = ({ position, view, ply, onPlay, byKeyboard }) => {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    first.current?.focus();
  }, [byKeyboard]);
  const [sort, setSort] = useState<'played' | 'wins'>('played');
  const [all, setAll] = useState(false);
  const side = ply % 2 === 0 ? 'white' : 'black';
  const parent = position.opening?.name;

  const counted = (view?.result.moves ?? []).map((move) => ({
    san: move.san,
    share: shareText(move.games, view!.result.totalGames),
    wins: winRate(move, side),
  }));
  // Named replies too rare to have a number still lead somewhere.
  const rare = Object.keys(position.named)
    .filter((san) => !counted.some((row) => row.san === san))
    .map((san) => ({ san, share: null, wins: null }));
  const ranked =
    sort === 'wins'
      ? [
          ...counted.filter((r) => r.wins != null).sort((a, b) => b.wins! - a.wins!),
          ...counted.filter((r) => r.wins == null),
        ]
      : counted;
  const rows = [...ranked, ...rare];
  if (rows.length === 0) {
    return (
      <p className={styles.note}>The book stops here. Go back a move, or play on from the board.</p>
    );
  }
  const shown = all ? rows : rows.slice(0, ROWS);
  const sorter = (id: 'played' | 'wins', label: string) => (
    <button
      type="button"
      className={`${styles.sorter} ${sort === id ? styles.sorted : ''}`}
      aria-pressed={sort === id}
      onClick={() => setSort(id)}
    >
      {label}
      {sort === id ? <ArrowDown size={13} /> : <ArrowUpDown size={13} />}
    </button>
  );

  return (
    <>
      <div className={styles.moveHead}>
        <h3 className={styles.moveTitle}>{mover(ply)} to move</h3>
        {counted.length > 0 && (
          <>
            {sorter('played', 'Played')}
            {sorter('wins', `${mover(ply)} wins`)}
          </>
        )}
      </div>
      <ul className={styles.moves}>
        {shown.map(({ san, share, wins }, i) => {
          const child = position.named[san];
          const name = child && replyName(parent, child.name);
          // Some lines are named after their move: "Elephant Gambit: 3.exd5".
          const label = name === numbered(ply, san) ? null : name;
          return (
            <li key={san}>
              <button
                ref={i === 0 ? first : undefined}
                type="button"
                className={styles.move}
                onClick={(e) => {
                  byKeyboard.current = e.detail === 0;
                  onPlay(san);
                }}
              >
                <span className={styles.san}>{numbered(ply, san)}</span>
                <span className={styles.moveName}>{label}</span>
                <span className={styles.share}>{share ?? 'Rare'}</span>
                <span className={styles.wins}>{wins == null ? '' : `${wins}%`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {rows.length > ROWS && (
        <button type="button" className={styles.textButton} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show ${rows.length - ROWS} more`}
        </button>
      )}
    </>
  );
};

/** The board before a move, on a phone: its home page leads here. */
export const StartPanel: React.FC<{
  position: BoardPosition;
  view: MovesView | null;
  onPlay: (san: string) => void;
}> = (props) => {
  const byKeyboard = useRef(false);
  return (
    <div className={styles.panel}>
      <h1 className={styles.name} tabIndex={-1}>
        Find an opening by its moves
      </h1>
      <NextMoves {...props} ply={0} byKeyboard={byKeyboard} />
    </div>
  );
};

/** What to say, and where to go, when the position has no name. */
const ShareButton: React.FC<{ phone: boolean; onShare: () => void }> = ({ phone, onShare }) => (
  <button
    type="button"
    className={styles.save}
    aria-label="Share this position"
    title="Share this position"
    onClick={onShare}
  >
    <Share2 size={phone ? 20 : 18} aria-hidden="true" />
  </button>
);

const OutOfBook: React.FC<
  Pick<
    OpeningPanelProps,
    'phone' | 'onShare' | 'position' | 'ply' | 'line' | 'lastNamed' | 'onPlay' | 'onBackTo'
  >
> = ({ position, ply, line, lastNamed, onPlay, onBackTo, phone, onShare }) => {
  const ways = Object.entries(position?.named ?? {});
  const from = lastNamed?.position;
  const leftAt = lastNamed ? lastNamed.ply : 0;
  // The move that left, which can be some way before the last one.
  const left = line[leftAt] && numbered(leftAt, line[leftAt]);
  const instead = (lastNamed?.view?.result.moves ?? [])
    .filter((move) => move.san !== line[leftAt])
    .slice(0, 3);
  return (
    <>
      <div className={styles.head}>
        <h2 className={styles.name} tabIndex={-1}>
          Out of book
        </h2>
        <div className={styles.actions}>
          <ShareButton phone={phone} onShare={onShare} />
        </div>
      </div>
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
          <h3 className={styles.moveTitle}>Moves that lead back to the book</h3>
          <ul className={styles.moves}>
            {ways.slice(0, 6).map(([san, child]) => (
              <li key={san}>
                <button type="button" className={styles.move} onClick={() => onPlay(san)}>
                  <span className={styles.san}>{numbered(ply, san)}</span>
                  <span className={styles.moveName}>{child.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {instead.length > 0 && (
        <>
          <h3 className={styles.moveTitle}>
            {leftAt === 0 ? 'Most popular first moves' : `Most popular alternatives to ${left}`}
          </h3>
          <ul className={styles.moves}>
            {instead.map((move) => (
              <li key={move.san}>
                <button
                  type="button"
                  className={styles.move}
                  onClick={() => onBackTo(leftAt, move.san)}
                >
                  <span className={styles.san}>{numbered(leftAt, move.san)}</span>
                  <span className={styles.moveName}>
                    {from?.named[move.san] &&
                      replyName(from.opening?.name, from.named[move.san].name)}
                  </span>
                  <span className={styles.share}>
                    {shareText(move.games, lastNamed!.view!.result.totalGames)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

/**
 * The opening on the home page's board: its name, what it's about, how it
 * scores, and four tabs. On a phone it scrolls under a pinned board, so the
 * result bar and its rating sit under the name, the overview is cut short, and
 * the games count goes below the moves.
 */
export const OpeningPanel: React.FC<OpeningPanelProps> = (props) => {
  const { position, expectedName, failed, onRetry, ply, view, band, phone, tab, onTab } = props;
  const [open, setOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const opening = position?.opening ?? null;
  const byKeyboard = useRef(false);

  if (position && !opening) {
    return (
      <div className={styles.panel} data-testid="opening-panel">
        <OutOfBook {...props} />
      </div>
    );
  }

  const name = opening?.name ?? expectedName;
  if (!opening) {
    return (
      <div className={styles.panel} data-testid="opening-panel">
        {name && (
          <h2 className={styles.name} tabIndex={-1}>
            <Title name={name} />
          </h2>
        )}
        {failed ? (
          <p className={styles.note}>
            This position didn&rsquo;t load.{' '}
            <button type="button" className={styles.textButton} onClick={onRetry}>
              Try again
            </button>
          </p>
        ) : (
          <p className={styles.note} role="status">
            Loading…
          </p>
        )}
      </div>
    );
  }

  const result = view?.result;
  const pct = (n: number) => Math.round((n / result!.totalGames) * 100);
  const rating = (
    <select
      aria-label="Player rating"
      value={band}
      onChange={(e) => props.onBandChange(e.target.value as BandId)}
    >
      {LEVEL_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.detail ? `${option.label}, ${option.detail}` : option.label}
        </option>
      ))}
    </select>
  );
  const thin = view?.thin && (
    <p className={styles.small}>
      Under 100 games at {levelEcho(band)}, so these are from players of every rating.
    </p>
  );
  const bar = result && (
    <ResultBar
      aside={
        phone && (
          // The numbers' own rating, which is every rating when the chosen one
          // has too few games.
          <span className={styles.ratingMenu}>
            <span aria-hidden="true">{levelName(view.band)}</span>
            <ChevronDown size={15} aria-hidden="true" />
            {rating}
          </span>
        )
      }
      stats={{
        white: pct(result.white),
        draw: pct(result.draws),
        black: pct(result.black),
      }}
    />
  );
  const results = (
    <div className={styles.results}>
      <div className={styles.resultsHead}>
        <span className={styles.source}>
          {result
            ? `${gamesText(result.totalGames)} Lichess games`
            : 'Too few games to show results'}
        </span>
        {!phone && (
          <label className={styles.level}>
            <span>Player rating</span>
            {rating}
          </label>
        )}
      </div>
      {!phone && bar}
      {!phone && thin}
    </div>
  );

  const onTabKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length];
    onTab(next.id);
    tabsRef.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };

  return (
    <div className={styles.panel} data-testid="opening-panel">
      <div className={styles.head}>
        <h2 className={styles.name} tabIndex={-1}>
          <Title name={props.label ?? opening.name} />
        </h2>
        <div className={styles.actions}>
          <ShareButton phone={phone} onShare={props.onShare} />
          <button
            type="button"
            className={styles.save}
            aria-pressed={props.saved}
            aria-label={props.saved ? 'Remove from repertoire' : 'Save to repertoire'}
            onClick={() => props.onSave(opening)}
          >
            <Star size={20} className={props.saved ? styles.starOn : ''} aria-hidden="true" />
            {!phone && <span>{props.saved ? 'Saved' : 'Save'}</span>}
          </button>
        </div>
      </div>

      {phone && bar && (
        <>
          <div className={styles.phoneBar} data-result-bar>
            {bar}
          </div>
          {thin}
        </>
      )}

      {opening.description && (
        <div className={styles.overview}>
          <p className={open ? undefined : styles.clamped}>{opening.description}</p>
          {open && <StyleTags profile={opening.style_profile} showPlans size="sm" />}
          <button
            type="button"
            className={`${styles.textButton} ${styles.more}`}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span>{open ? 'Read less' : 'Read more'}</span>
            <ChevronDown size={15} className={open ? styles.up : ''} aria-hidden="true" />
          </button>
        </div>
      )}

      {!phone && results}

      <div className={styles.tabs} role="tablist" ref={tabsRef} onKeyDown={onTabKey}>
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
          {tab === 'moves' && (
            <>
              <NextMoves
                key={position!.key}
                position={position!}
                view={view}
                ply={ply}
                onPlay={props.onPlay}
                byKeyboard={byKeyboard}
              />
              {phone && results}
            </>
          )}
          {tab === 'plans' &&
            (opening.common_plans.length > 0 ? (
              <PlansTab
                fen={opening.fen}
                plans={opening.common_plans}
                phone={phone}
                onReference={props.onPlan}
              />
            ) : (
              <p className={styles.note}>No plans written for this opening yet.</p>
            ))}
          {(tab === 'videos' || tab === 'studies') && (
            <ResourcesTab fen={opening.fen} name={opening.name} kind={tab} />
          )}
        </Suspense>
      </div>

      <Link
        to={`/opening/${encodeURIComponent(opening.fen)}`}
        className={styles.fullPage}
        data-full-page
        onClick={props.onFullPage}
      >
        <span>
          <strong>Open the full page</strong>
          <span>Every variation in a tree, and master games to play through.</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
};
