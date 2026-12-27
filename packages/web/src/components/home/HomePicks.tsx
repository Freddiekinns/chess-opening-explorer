import React from 'react';
import { Link } from 'react-router-dom';
import homeBoard from 'virtual:home-board';
import { MiniBoard } from '../shared/MiniBoard';
import { PICK_COLUMNS, PICK_KINDS, sideOf, type Pick, type PickKind } from '../../lib/homePicks';
import type { Side } from '../../lib/boardLine';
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

const KindTabs: React.FC<KindTabsProps> = ({ kind, onKind }) => (
  <div className={styles.chips}>
    {PICK_KINDS.map(({ id, title }: PickKind) => (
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

interface HomePicksProps extends KindTabsProps {
  onPick: (pick: Pick) => void;
  onSeeAll: (style: string) => void;
}

/**
 * "What should I play?": a row for each kind of opening, a column for each job.
 * Where it is narrow, one kind at a time, or the filters end up three screens
 * down. The rest are hidden by CSS, so their links are still there to crawl.
 */
export const HomePicks: React.FC<HomePicksProps> = ({ kind: chosen, onKind, onPick, onSeeAll }) => (
  <div className={`${styles.wrap} ${styles.home}`}>
    <KindTabs kind={chosen} onKind={onKind} />
    <div className={styles.kinds}>
      <div className={styles.columns} aria-hidden="true">
        <span />
        {PICK_COLUMNS.map(({ id, label }) => (
          <span key={id}>{label}</span>
        ))}
      </div>
      {PICK_KINDS.map((kind) => (
        <section
          key={kind.id}
          className={`${styles.kind} ${kind.id === chosen ? styles.kindOn : ''}`}
          aria-labelledby={`kind-${kind.id}`}
        >
          <div className={styles.about}>
            <h2 id={`kind-${kind.id}`}>{kind.title}</h2>
            <p>{kind.blurb}</p>
            {kind.style && (
              <button type="button" className={styles.seeAll} onClick={() => onSeeAll(kind.style!)}>
                See all {homeBoard.counts[kind.style].toLocaleString('en-GB')}
              </button>
            )}
          </div>
          {PICK_COLUMNS.map(({ id, label }) => {
            const pick = picksOf(kind.id).find((p) => p.column === id)!;
            return (
              <Tile
                key={id}
                opening={pick}
                side={sideOf(pick)}
                caption={label}
                onOpen={() => onPick(pick)}
              />
            );
          })}
        </section>
      ))}
    </div>
  </div>
);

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
