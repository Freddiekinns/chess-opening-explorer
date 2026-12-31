import React, { useMemo } from 'react';
import { ChevronRight, LayoutGrid } from 'lucide-react';
import { sansFromMoves } from '../../lib/boardLine';
import { groupByFamily, type SortMode } from './familyAggregation';
import { ResultBar } from './ResultBar';
import type { FamiliesDict } from './useFamilyRollups';
import {
  SORT_LABELS,
  SORT_ORDER,
  toAggInput,
  type DashboardData,
  type GroupBy,
  type OpeningAgg,
} from './personalStatsLib';
import styles from './YourOpenings.module.css';

type Side = 'white' | 'black';

export interface YourOpeningsProps {
  dashboard: DashboardData;
  side: Side;
  familiesDict: FamiliesDict;
  group: GroupBy;
  sort: SortMode;
  /** Expanded families, by id. */
  open: Set<string>;
  /** The line on the board, to mark the family and the line it is in. */
  currentSans: string[];
  /** The family of the opening the board is on, from the position tree. */
  currentFamily?: string;
  /** A phone repeats the side cards' choice where the list is. */
  onSide?: (side: Side) => void;
  onGroup: (group: GroupBy) => void;
  onSort: (sort: SortMode) => void;
  onToggle: (familyId: string) => void;
  /** Puts these moves ("1. e4 c5") on the board, with the opening's own
   *  record when a row was picked: its position may be too rare for the tree. */
  onPick: (moves: string, opening?: PickedOpening) => void;
  /** A computer pins the head under the tabs and scrolls the body. */
  part?: 'head' | 'body' | 'all';
}

/** A list row's opening, as the board shows it once that row is picked. */
export interface PickedOpening {
  name: string;
  eco: string;
  /** Its full FEN: the opening page's address. */
  fen: string;
  games: number;
  win: number;
  draw: number;
  loss: number;
}

interface Row {
  key: string;
  name: string;
  eco?: string;
  moves: string;
  games: number;
  win: number;
  draw: number;
  loss: number;
}

interface Family extends Row {
  lines: Row[];
}

const ENOUGH = 3;
const ONCE = '__once';
const NO_FAMILY = 'uncategorised';

const winRate = (r: Row) => (r.games ? r.win / r.games : 0);
const games = (n: number) => `${n} ${n === 1 ? 'game' : 'games'}`;
const label = (name: string, r: Row) =>
  `${name}: ${games(r.games)}, won ${r.win}, drew ${r.draw}, lost ${r.loss}`;

/** Most played, or by win rate with anything under three games after the rest. */
function sortRows<T extends Row>(rows: T[], sort: SortMode): T[] {
  const enough = (r: Row) => (r.games >= ENOUGH ? 1 : 0);
  return [...rows].sort((a, b) =>
    sort === 'frequency'
      ? b.games - a.games || winRate(b) - winRate(a)
      : enough(b) - enough(a) ||
        (sort === 'best' ? winRate(b) - winRate(a) : winRate(a) - winRate(b)) ||
        b.games - a.games
  );
}

/** "1. e4 c5 2. Nf3" → "1.e4 c5 2.Nf3". */
const movesText = (sans: string[]) =>
  sans.map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}.${san}` : san)).join(' ');

/** The moves every line of a family shares: where the family starts. */
function commonStart(lines: Row[]): string[] {
  const all = lines.map((l) => sansFromMoves(l.moves));
  if (!all.length) return [];
  let n = 0;
  while (all[0][n] && all.every((s) => s[n] === all[0][n])) n += 1;
  return all[0].slice(0, n);
}

/** Whether an opening's own name is the family's ("Sicilian Defense" in "Sicilian Defense"). */
function sharesName(openingFamily: string, familyTitle: string): boolean {
  const a = openingFamily.replace(/:$/, '').trim().toLowerCase();
  const b = familyTitle.trim().toLowerCase();
  return a.startsWith(b) || b.startsWith(a);
}

const toRow = (o: OpeningAgg): Row => ({
  key: o.fen,
  name: o.name,
  eco: o.eco,
  moves: o.moves,
  games: o.games,
  win: o.win,
  draw: o.draw,
  loss: o.loss,
});

/** "Sicilian Defense: Najdorf Variation" → its family half and its variation half. */
function split(name: string): [string, string] {
  const at = name.indexOf(':');
  return at < 0 ? [name, ''] : [name.slice(0, at + 1), name.slice(at + 1).trim()];
}

/** The player's openings, one side at a time: by family, or each opening. */
export const YourOpenings: React.FC<YourOpeningsProps> = ({
  dashboard,
  side,
  familiesDict,
  group,
  sort,
  open,
  currentSans,
  currentFamily,
  onSide,
  onGroup,
  onSort,
  onToggle,
  onPick,
  part = 'all',
}) => {
  const openings = side === 'white' ? dashboard.asWhite : dashboard.asBlack;
  const sideGames = side === 'white' ? dashboard.whiteGames : dashboard.blackGames;

  const families = useMemo((): Family[] => {
    const { rows } = groupByFamily(openings.map(toAggInput), familiesDict, 'frequency');
    const out: Family[] = rows.map((f) => ({
      key: f.family_id,
      name: f.display_name,
      moves: '',
      games: f.games,
      win: f.wins,
      draw: f.draws,
      loss: f.losses,
      lines: f.variations.map((v) => ({
        key: v.key,
        name: v.name,
        eco: v.eco,
        moves: v.moves ?? '',
        games: v.games,
        win: v.wins,
        draw: v.draws,
        loss: v.losses,
      })),
    }));
    const loose = openings.filter((o) => !o.family_id || o.family_id === NO_FAMILY).map(toRow);
    if (loose.length) {
      const sum = (k: 'games' | 'win' | 'draw' | 'loss') => loose.reduce((s, r) => s + r[k], 0);
      out.push({
        key: NO_FAMILY,
        name: 'Not in a family',
        moves: '',
        games: sum('games'),
        win: sum('win'),
        draw: sum('draw'),
        loss: sum('loss'),
        lines: loose,
      });
    }
    return out;
  }, [openings, familiesDict]);

  const familyName = useMemo(() => {
    const names = new Map<string, string>();
    families.forEach((f) => f.lines.forEach((l) => names.set(l.key, f.name)));
    return names;
  }, [families]);

  const head = (
    <div className={styles.head}>
      <div className={styles.controls}>
        {onSide ? (
          <>
            <h2 className={styles.h2}>Your openings</h2>
            <span className={styles.seg} role="group" aria-label="Side">
              {(['white', 'black'] as const).map((s) => (
                <button key={s} type="button" aria-pressed={side === s} onClick={() => onSide(s)}>
                  As {s === 'white' ? 'White' : 'Black'}
                </button>
              ))}
            </span>
          </>
        ) : (
          <span className={styles.sideName}>
            As {side === 'white' ? 'White' : 'Black'}
            <small>{games(sideGames)}</small>
          </span>
        )}
        <span className={styles.seg} role="group" aria-label="Show">
          {(
            [
              ['family', 'Families'],
              ['variation', 'Openings'],
            ] as const
          ).map(([g, text]) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => onGroup(g)}>
              {text}
            </button>
          ))}
        </span>
        <select
          className={styles.sort}
          aria-label="Sort"
          value={sort}
          onChange={(e) => onSort(e.target.value as SortMode)}
        >
          {SORT_ORDER.map((s) => (
            <option key={s} value={s}>
              {SORT_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.columns} aria-hidden="true">
        <span>{group === 'family' ? 'Family' : 'Opening'}</span>
        <span className={styles.right}>Games</span>
        <span className={styles.key}>
          <b className={styles.kw}>Won</b>
          <b className={styles.kl}>Lost</b>
        </span>
      </div>
    </div>
  );

  /** `flat`: an opening on its own. `sub`: a line in its family. `once`: a family met once. */
  const line = (r: Row, mode: 'flat' | 'sub' | 'once', familyTitle = '') => {
    const inFamily = mode !== 'flat';
    const sans = sansFromMoves(r.moves);
    const [family, variation] = split(r.name);
    const moves = movesText(sans);
    let name: React.ReactNode;
    let spoken: string;
    let sub: React.ReactNode = null;
    if (mode === 'once') {
      name = r.name;
      spoken = r.name;
      sub = <span className={styles.mono}>{moves}</span>;
    } else if (mode === 'sub' && !sharesName(family || r.name, familyTitle)) {
      // "Nimzo-Larsen Attack: Indian Variation" under "Irregular Openings" needs its own name.
      name = variation ? (
        <>
          {family} <span className={styles.variation}>{variation}</span>
        </>
      ) : (
        r.name
      );
      spoken = r.name;
      sub = <span className={styles.mono}>{moves}</span>;
    } else if (!inFamily) {
      name = variation ? (
        <>
          {family} <span className={styles.variation}>{variation}</span>
        </>
      ) : (
        r.name
      );
      spoken = r.name;
      sub = <span className={styles.of}>{familyName.get(r.key) ?? 'Not in a family'}</span>;
    } else if (!variation) {
      name = 'Main line';
      spoken = 'Main line';
      sub = <span className={styles.mono}>{moves}</span>;
    } else if (/^\d/.test(variation)) {
      // A Lichess name that is only moves reads better as the moves themselves.
      name = <span className={styles.movesName}>{moves}</span>;
      spoken = moves;
    } else {
      name = variation;
      spoken = variation;
      sub = <span className={styles.mono}>{moves}</span>;
    }
    const here = sans.length > 0 && sans.join(' ') === currentSans.join(' ');
    return (
      <li key={r.key}>
        <button
          type="button"
          className={`${styles.row} ${inFamily ? styles.sub : styles.flat} ${r.games < 2 ? styles.few : ''}`}
          aria-label={label(spoken, r)}
          aria-current={here || undefined}
          onClick={() =>
            onPick(r.moves, {
              name: r.name,
              eco: r.eco ?? '',
              fen: r.key,
              games: r.games,
              win: r.win,
              draw: r.draw,
              loss: r.loss,
            })
          }
        >
          <span className={styles.name}>
            <span className={styles.title}>{name}</span>
            {sub}
          </span>
          <span className={styles.games}>{r.games}</span>
          <ResultBar win={r.win} draw={r.draw} loss={r.loss} />
        </button>
      </li>
    );
  };

  const familyBlock = (f: Family, meta: string, inner: React.ReactNode) => {
    const expanded = open.has(f.key);
    return (
      <li key={f.key} className={styles.family}>
        <button
          type="button"
          className={`${styles.row} ${f.games < 2 ? styles.few : ''}`}
          aria-expanded={expanded}
          aria-label={label(f.name, f)}
          aria-current={(currentFamily != null && f.key === currentFamily) || undefined}
          onClick={() => onToggle(f.key)}
        >
          <ChevronRight className={styles.chevron} aria-hidden="true" />
          <span className={styles.name}>
            <span className={styles.title}>{f.name}</span>
            <span className={styles.of}>{meta}</span>
          </span>
          <span className={styles.games}>{f.games}</span>
          <ResultBar win={f.win} draw={f.draw} loss={f.loss} />
        </button>
        {expanded && <ul className={styles.lines}>{inner}</ul>}
      </li>
    );
  };

  let body: React.ReactNode;
  let anyFew = false;
  if (openings.length === 0) {
    body = (
      <p className={styles.empty}>No openings to list as {side === 'white' ? 'White' : 'Black'}.</p>
    );
  } else if (group === 'variation') {
    const rows = sortRows(openings.map(toRow), sort);
    anyFew = rows.some((r) => r.games < 2);
    body = (
      <ul className={styles.list} aria-label="Your openings">
        {rows.map((r) => line(r, 'flat'))}
      </ul>
    );
  } else {
    let once = families.filter((f) => f.games < 2 || f.key === NO_FAMILY);
    if (once.length < 2) once = [];
    const many = sortRows(
      families.filter((f) => !once.includes(f)),
      sort
    );
    anyFew = many.some((f) => f.games < 2);
    const blocks = many.map((f) => {
      const start = commonStart(f.lines);
      const lines = sortRows(f.lines, sort);
      return familyBlock(
        f,
        `${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`,
        <>
          {start.length > 0 && (
            <li>
              <button
                type="button"
                className={styles.start}
                onClick={() => onPick(movesText(start))}
              >
                <LayoutGrid aria-hidden="true" />
                Show on the board <span className={styles.mono}>{movesText(start)}</span>
              </button>
            </li>
          )}
          {lines.map((l) => line(l, 'sub', f.name))}
        </>
      );
    });
    if (once.length) {
      const sum = (k: 'games' | 'win' | 'draw' | 'loss') => once.reduce((s, f) => s + f[k], 0);
      const playedOnce: Family = {
        key: ONCE,
        name: 'Played once',
        moves: '',
        games: sum('games'),
        win: sum('win'),
        draw: sum('draw'),
        loss: sum('loss'),
        lines: [],
      };
      const loose = once.some((f) => f.key === NO_FAMILY);
      const n = loose ? once.length - 1 : once.length;
      const meta = loose
        ? `${n} ${n === 1 ? 'family' : 'families'} and openings with no family`
        : `${n} families, one game each`;
      const inner = once.flatMap((f) =>
        f.key === NO_FAMILY
          ? f.lines.map((l) => line(l, 'flat'))
          : [line({ ...f.lines[0], name: f.name }, 'once')]
      );
      blocks.push(familyBlock(playedOnce, meta, inner));
    }
    body = (
      <ul className={styles.list} aria-label="Your openings">
        {blocks}
      </ul>
    );
  }

  const foot = (
    <>
      {sort !== 'frequency' && openings.length > 0 && (
        <p className={styles.foot}>Anything with fewer than 3 games comes after the rest.</p>
      )}
      {anyFew && <p className={styles.foot}>Quieter rows were played in only one game.</p>}
    </>
  );

  if (part === 'head') return head;
  if (part === 'body')
    return (
      <div>
        {body}
        {foot}
      </div>
    );
  return (
    <section className={styles.section}>
      {head}
      {body}
      {foot}
    </section>
  );
};
