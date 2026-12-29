import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import homeBoard from 'virtual:home-board';
import { MiniBoard } from '../shared/MiniBoard';
import { PICK_COLUMNS, PICK_KINDS, sideOf, type Pick, type PickKind } from '../../lib/homePicks';
import { sideFor, type Side } from '../../lib/boardLine';
import { plainClick } from '../../lib/plainClick';
import styles from './HomePicks.module.css';

interface TileProps {
  opening: { fen: string; name: string; label?: string };
  side: Side;
  caption?: string;
  onOpen: () => void;
}

/** An opening's board and name. A link to its page, so a new tab and a crawler
 *  get one; a plain click plays it on the board instead. */
export const Tile: React.FC<TileProps> = ({ opening, side, caption, onOpen }) => (
  <Link
    to={`/opening/${encodeURIComponent(opening.fen)}`}
    className={styles.tile}
    onClick={(e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      onOpen();
    }}
  >
    {caption && <span className={styles.caption}>{caption}</span>}
    <MiniBoard fen={opening.fen} side={side} className={styles.board} />
    <span className={styles.tileName}>{opening.label ?? opening.name}</span>
  </Link>
);

const picksOf = (kind: string) => homeBoard.picks.filter((pick) => pick.kind === kind);

interface KindTabsProps {
  kind: string;
  onKind: (kind: string) => void;
}

const KindTabs: React.FC<KindTabsProps & { saved?: boolean; shown?: boolean }> = (props) => {
  const { kind, onKind, saved, shown } = props;
  const row = useRef<HTMLDivElement>(null);
  // The one on show can start past the edge, once "Your repertoire" is before it.
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row.current || !on) return;
    const past = on.getBoundingClientRect().right - row.current.getBoundingClientRect().right;
    if (past > 0) row.current.scrollLeft += past;
  }, [kind, saved, shown]);
  return (
    <div className={styles.chips} ref={row}>
      {[...(saved ? [SAVED] : []), ...PICK_KINDS].map(({ id, title }) => (
        <button
          key={id}
          type="button"
          aria-pressed={kind === id}
          className={`${styles.chip} ${kind === id ? styles.chipOn : ''}`}
          onClick={() => onKind(id)}
        >
          {title}
        </button>
      ))}
    </div>
  );
};

/** Beside the kinds of pick, once something is saved. */
const SAVED = { id: 'saved', title: 'Your repertoire' };
/** Tiles in a row: the last few saved, or one pick for each job. */
const TILES = 3;

interface SavedOpening {
  fen: string;
  name: string;
  moves: string;
  color?: Side;
}

interface HomePicksProps {
  phone: boolean;
  /** Not behind an opening, where nothing has a width. */
  shown: boolean;
  saved: SavedOpening[];
  /** The kind on show; null until one is chosen, when what's saved comes first. */
  kind: string | null;
  onKind: (kind: string) => void;
  onPick: (pick: Pick) => void;
  onSaved: (opening: SavedOpening, side: Side) => void;
  onSeeAll: (style: string) => void;
}

/**
 * Three openings to start from: the visitor's own once they have saved some,
 * and until then one for each job, with a tab for every other kind. A computer
 * has them all in the page, hidden by CSS, so their links are there to crawl. A
 * phone draws the one on show, and hides the line about it where the ways on
 * below would be off the screen.
 */
export const HomePicks: React.FC<HomePicksProps> = (props) => {
  const { phone, shown, saved, onKind, onPick, onSaved, onSeeAll } = props;
  const hasSaved = saved.length > 0;
  const kind =
    props.kind && (props.kind !== SAVED.id || hasSaved)
      ? props.kind
      : hasSaved
        ? SAVED.id
        : PICK_KINDS[0].id;

  const seeAllSaved = saved.length > TILES && (
    <Link to="/repertoire" className={styles.seeAll}>
      See all {saved.length} saved
    </Link>
  );
  const savedTiles = saved.slice(0, TILES).map((opening) => {
    const side = opening.color ?? sideFor(opening.name);
    return (
      <Tile key={opening.fen} opening={opening} side={side} onOpen={() => onSaved(opening, side)} />
    );
  });
  const pickTiles = (id: string) =>
    PICK_COLUMNS.map((column) => {
      const pick = picksOf(id).find((p) => p.column === column.id)!;
      return (
        <Tile
          key={column.id}
          opening={pick}
          side={sideOf(pick)}
          caption={column.label}
          onOpen={() => onPick(pick)}
        />
      );
    });

  return (
    <div className={styles.home}>
      {!hasSaved && <h2 className={styles.title}>First openings to try</h2>}
      <KindTabs kind={kind} onKind={onKind} saved={hasSaved} shown={shown} />
      {kind === SAVED.id && (
        <section aria-label={SAVED.title}>
          {!phone && seeAllSaved && (
            <div className={styles.about}>
              <p>The last three you saved</p>
              {seeAllSaved}
            </div>
          )}
          <div className={styles.row}>{savedTiles}</div>
        </section>
      )}
      {/* index.html's first screen (homeShell.tsx) has only the kind on show. */}
      {PICK_KINDS.filter(({ id }) => id === kind || !(phone || import.meta.env.SSR)).map(
        ({ id, title, blurb, style }: PickKind) => (
          <section key={id} className={id === kind ? undefined : styles.off} aria-label={title}>
            <div className={styles.about}>
              <p>{blurb}</p>
              {!phone && style && (
                <button type="button" className={styles.seeAll} onClick={() => onSeeAll(style)}>
                  See all {homeBoard.counts[style].toLocaleString('en-GB')}
                </button>
              )}
            </div>
            <div className={styles.row}>{pickTiles(id)}</div>
          </section>
        )
      )}
    </div>
  );
};

interface OtherOpeningsProps extends KindTabsProps {
  /** On the board now, so not offered. */
  fen?: string;
  onPick: (pick: Pick) => void;
}

/** Under an opening: somewhere else to go, one kind at a time. */
export const OtherOpenings: React.FC<OtherOpeningsProps> = ({ fen, kind, onKind, onPick }) => {
  const picks = picksOf(kind).filter((pick) => pick.fen !== fen);
  return (
    <section className={`${styles.wrap} ${styles.others}`} aria-labelledby="other-openings">
      <h2 id="other-openings">Other openings</h2>
      <KindTabs kind={kind} onKind={onKind} />
      <div className={styles.shelf}>
        {picks.map((pick) => (
          <Tile key={pick.fen} opening={pick} side={sideOf(pick)} onOpen={() => onPick(pick)} />
        ))}
      </div>
    </section>
  );
};
