import React from 'react';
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

const KindTabs: React.FC<KindTabsProps & { saved?: boolean }> = ({ kind, onKind, saved }) => (
  <div className={styles.chips}>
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

/** Beside the kinds of pick, once something is saved. */
const SAVED = { id: 'saved', title: 'Your repertoire' };
/** Tiles in a row: the last few saved, or one pick for each job. */
const TILES = 3;

interface SavedOpening {
  fen: string;
  name: string;
  moves: string;
}

interface HomePicksProps {
  phone: boolean;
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
 * and until then one for each job. A computer has tabs for the other kinds,
 * hidden by CSS so their links are still there to crawl. A phone has the one
 * row, or the ways on below it would be off the screen.
 */
export const HomePicks: React.FC<HomePicksProps> = (props) => {
  const { phone, saved, onKind, onPick, onSaved, onSeeAll } = props;
  const hasSaved = saved.length > 0;
  const kind =
    props.kind && !phone && (props.kind !== SAVED.id || hasSaved)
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
    const side = sideFor(opening.name);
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

  if (phone) {
    return (
      <section className={styles.home} aria-labelledby="home-openings">
        <div className={styles.about}>
          <h2 id="home-openings">{hasSaved ? SAVED.title : 'Good first openings'}</h2>
          {seeAllSaved}
        </div>
        <div className={styles.row}>{hasSaved ? savedTiles : pickTiles(kind)}</div>
      </section>
    );
  }

  return (
    <div className={styles.home}>
      <KindTabs kind={kind} onKind={onKind} saved={hasSaved} />
      {kind === SAVED.id && (
        <section aria-label={SAVED.title}>
          {seeAllSaved && (
            <div className={styles.about}>
              <p>The last three you saved</p>
              {seeAllSaved}
            </div>
          )}
          <div className={styles.row}>{savedTiles}</div>
        </section>
      )}
      {/* index.html's first screen (homeShell.tsx) has only the kind on show. */}
      {PICK_KINDS.filter(({ id }) => !import.meta.env.SSR || id === kind).map(
        ({ id, title, blurb, style }: PickKind) => (
          <section key={id} className={id === kind ? undefined : styles.off} aria-label={title}>
            <div className={styles.about}>
              <p>{blurb}</p>
              {style && (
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
