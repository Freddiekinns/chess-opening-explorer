import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { trackEvent } from '../../lib/analytics';
import { mover, numbered, openingPath, replyName } from '../../lib/boardLine';
import { shareText, winRate, type BoardPosition, type MovesView } from '../../lib/boardPosition';
import { plainClick } from '../../lib/plainClick';
import { ShowMore } from '../shared/ShowMore';
import styles from './NextMoves.module.css';

/** Rows before "Show more": as many as fit beside the board on a laptop. */
const ROWS = 5;

interface RowProps {
  ply: number;
  san: string;
  /** The page the move leads to, when it has one: then the row is a link to it. */
  page?: { fen: string; name: string };
  /** What its page's name adds. A move with no page leaves the book, and says so. */
  label?: string | null;
  share?: string | null;
  wins?: number | null;
  hidden?: boolean;
  onPlay: (san: string, byKeyboard: boolean) => void;
}

/** One move, where it leads, and how it does. */
export const MoveRow: React.FC<RowProps> = (props) => {
  const { ply, san, page, label, share, wins, hidden, onPlay } = props;
  const cells = (
    <>
      <span className={styles.san}>{numbered(ply, san)}</span>
      <span className={styles.name}>{page ? label : 'Out of book'}</span>
      {share !== undefined && <span className={styles.share}>{share ?? 'Rare'}</span>}
      {wins !== undefined && <span className={styles.wins}>{wins == null ? '–' : `${wins}%`}</span>}
    </>
  );
  return (
    <li hidden={hidden}>
      {page ? (
        <Link
          to={openingPath(page.fen)}
          className={styles.row}
          onClick={(e) => {
            if (!plainClick(e)) return;
            e.preventDefault();
            onPlay(san, e.detail === 0);
          }}
        >
          {cells}
        </Link>
      ) : (
        <button type="button" className={styles.row} onClick={(e) => onPlay(san, e.detail === 0)}>
          {cells}
        </button>
      )}
    </li>
  );
};

/** Every move from a position worth a row: the most played, then the named ones
 *  too rare to have a number, which still lead somewhere. */
function rowsFrom(position: BoardPosition, view: MovesView | null, ply: number) {
  const side = ply % 2 === 0 ? 'white' : 'black';
  const counted = (view?.result.moves ?? []).map((move) => ({
    san: move.san,
    share: shareText(move.games, view!.result.totalGames) as string | null,
    wins: winRate(move, side),
  }));
  const rare = Object.keys(position.named)
    .filter((san) => !counted.some((row) => row.san === san))
    .map((san) => ({ san, share: null, wins: null }));
  return { counted, rare };
}

interface NextMovesProps {
  position: BoardPosition;
  view: MovesView | null;
  ply: number;
  /** The opening whose name the replies' names needn't repeat. */
  parent?: string;
  onPlay: (san: string) => void;
}

/** A row was pressed with the keyboard, so focus belongs in the list that takes
 *  its place. */
let keyboard = false;

/** The replies from here, with how often each is played and how it scores. */
export const NextMoves: React.FC<NextMovesProps> = ({ position, view, ply, parent, onPlay }) => {
  const list = useRef<HTMLUListElement>(null);
  const [sort, setSort] = useState<'played' | 'wins'>('played');
  const [allOf, setAllOf] = useState<string | null>(null);
  const all = allOf === position.key;
  // As the list is drawn, so that it can't take up a press made in it.
  useLayoutEffect(() => {
    if (!keyboard) return;
    keyboard = false;
    list.current?.querySelector<HTMLElement>('a, button')?.focus();
  }, [position.key]);

  const { counted, rare } = rowsFrom(position, view, ply);
  const ranked =
    sort === 'wins' ? [...counted].sort((a, b) => (b.wins ?? -1) - (a.wins ?? -1)) : counted;
  const rows = [...ranked, ...rare];
  const sorter = (id: 'played' | 'wins', label: string) => (
    <button
      type="button"
      className={`${styles.sorter} ${sort === id ? styles.sorted : ''}`}
      aria-pressed={sort === id}
      onClick={() => {
        if (id !== sort) trackEvent('moves_sorted', { by: id });
        setSort(id);
      }}
    >
      {label}
      {sort === id ? <ArrowDown size={13} /> : <ChevronsUpDown size={13} />}
    </button>
  );

  return (
    <>
      <div className={styles.head}>
        <h2 className={styles.title}>{mover(ply)} to move</h2>
        {counted.length > 0 && (
          <>
            {sorter('played', 'Played')}
            {sorter('wins', `${mover(ply)} wins`)}
          </>
        )}
      </div>
      {rows.length === 0 ? (
        <p className={styles.note}>
          The book stops here. Go back a move, or play on from the board.
        </p>
      ) : (
        <ul ref={list} className={styles.rows}>
          {rows.map(({ san, share, wins }, i) => (
            <MoveRow
              key={san}
              ply={ply}
              san={san}
              page={position.named[san]}
              label={position.named[san] && replyName(parent, position.named[san].name, ply, san)}
              share={share}
              wins={wins}
              // In the page for a crawler to follow, out of sight until asked for.
              hidden={!all && i >= ROWS}
              onPlay={(chosen, byKeyboard) => {
                keyboard = byKeyboard;
                onPlay(chosen);
              }}
            />
          ))}
        </ul>
      )}
      {rows.length > ROWS && (
        <ShowMore
          all={all}
          more={rows.length - ROWS}
          onChange={(next) => setAllOf(next ? position.key : null)}
        />
      )}
    </>
  );
};

interface InsteadProps {
  /** The position before the last move. */
  position: BoardPosition;
  view: MovesView | null;
  /** How many moves had been made then. */
  ply: number;
  /** The move that was played from it. */
  played: string;
  onPlay: (san: string) => void;
}

/** The moves that could have been played in place of the last one. */
export const Instead: React.FC<InsteadProps> = ({ position, view, ply, played, onPlay }) => {
  const [open, setOpen] = useState(false);
  const { counted, rare } = rowsFrom(position, view, ply);
  const rows = [...counted, ...rare].filter(({ san }) => san !== played);
  if (rows.length === 0) return null;
  return (
    <div className={styles.instead}>
      <h2>
        <button
          type="button"
          className={styles.disclosure}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Instead of {numbered(ply, played)}
          <span>
            {rows.length} other {rows.length === 1 ? 'move' : 'moves'}
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </h2>
      <div hidden={!open}>
        {counted.length > 0 && (
          <div className={`${styles.head} ${styles.columns}`}>
            <span>Played</span>
            <span>{mover(ply)} wins</span>
          </div>
        )}
        <ul className={styles.rows}>
          {rows.map(({ san, share, wins }) => (
            <MoveRow
              key={san}
              ply={ply}
              san={san}
              page={position.named[san]}
              label={
                position.named[san] &&
                replyName(position.opening?.name, position.named[san].name, ply, san)
              }
              share={share}
              wins={wins}
              onPlay={onPlay}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

interface Parent {
  fen: string;
  name: string;
}

interface ParentsProps {
  trail: Parent[];
  /** There are more between the first and the others. */
  cut?: boolean;
  /** Finds them, once someone asks. */
  onAll: () => Promise<Parent[]>;
  onOpen: (parent: Parent) => void;
}

/** The openings this one grew out of: on a phone's one line, the first and the
 *  nearest. A computer has room for the one between. */
export const Parents: React.FC<ParentsProps> = ({ trail, cut, onAll, onOpen }) => {
  const [every, setEvery] = useState<Parent[] | null>(null);
  if (trail.length === 0) return null;
  const link = (parent: Parent, className?: string) => (
    <li key={parent.fen} className={className}>
      <Link
        to={openingPath(parent.fen)}
        onClick={(e) => {
          if (!plainClick(e)) return;
          e.preventDefault();
          onOpen(parent);
        }}
      >
        {parent.name}
      </Link>
    </li>
  );
  const folded = trail.length > 2 && !every;
  return (
    <nav className={styles.parents} aria-label="Parent openings">
      <h2>Comes from</h2>
      <ol className={every ? styles.every : undefined}>
        {folded ? (
          <>
            {link(trail[0])}
            <li className={cut ? styles.cut : styles.fold}>
              <button
                type="button"
                aria-label="Show every parent opening"
                onClick={() => {
                  setEvery(trail);
                  if (cut) onAll().then(setEvery, () => {});
                }}
              >
                …
              </button>
            </li>
            {trail.slice(1, -1).map((parent) => link(parent, styles.middle))}
            {link(trail[trail.length - 1])}
          </>
        ) : (
          (every ?? trail).map((parent) => link(parent))
        )}
      </ol>
    </nav>
  );
};
