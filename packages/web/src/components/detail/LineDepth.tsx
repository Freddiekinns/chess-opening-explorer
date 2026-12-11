import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Chess } from 'chess.js';
import { BANDS, type BandId } from '../../lib/lichessExplorer';
import { lineReach, moveLabel } from '../../lib/lineReach';
import { trackEvent } from '../../lib/analytics';
import type { TreeContext, TreeNode } from '../../hooks/useOpeningTree';
import { defaultSide } from './blackFamilies';
import styles from './LineDepth.module.css';

/**
 * How deep to learn this line at your level (experiment, idea 12; spike 32):
 * of the opponents who enter the opening, how many play on to this position,
 * and where most of them leave. Behind `?lab=depth`. Reads the play-through's
 * `/line-bands`, so it needs no new data.
 */

type Props = {
  moves: string[];
  name: string;
  family?: string;
  band: BandId | null;
  tree: TreeContext | null;
};

type LineBands = {
  bands: Record<
    string,
    { totalGames: number; moves: { san: string; games: number }[] } | null
  > | null;
};

// Board, side and castling: the en passant field can differ between chess.js and the book.
const key = (fen: string) => fen.split(' ').slice(0, 3).join(' ');

function oneIn(reach: number): string {
  if (reach >= 0.95) return 'nearly all';
  if (reach >= 0.25) return `about ${Math.round(reach * 10)} in 10`;
  if (reach >= 0.095) return `about 1 in ${Math.round(1 / reach)}`;
  // One significant figure: the shares are upper bounds, not a count.
  const n = 1 / reach;
  const unit = 10 ** Math.floor(Math.log10(n));
  if (reach >= 0.001) return `about 1 in ${(Math.round(n / unit) * unit).toLocaleString('en-GB')}`;
  return 'under 1 in 1,000';
}

// A move label never breaks after its "…" (cold tester, night 4).
const Move = ({ ply, san }: { ply: number; san: string }) => (
  <span className={styles.move}>{moveLabel(ply, san)}</span>
);

const pct = (share: number) => `${Math.round(share * 100)}%`;

export function LineDepth({ moves: movesProp, name, family, band, tree }: Props) {
  // The page passes a new array on every render: keyed on the moves themselves,
  // so a re-render doesn't refetch the line (code review, night 4).
  const movesKey = movesProp.join(' ');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const moves = useMemo(() => movesProp, [movesKey]);
  // Masters has no level stats: Expert's stand in, as in the play-through.
  const level = band === 'masters' ? '2200' : (band ?? 'all');
  const levelInfo = BANDS.find((b) => b.id === level);
  const side = defaultSide(name, family);
  // The link keeps ?lab=depth, so the next page shows its card too.
  const { search } = useLocation();

  const fens = useMemo(() => {
    const g = new Chess();
    const out = [g.fen()];
    try {
      for (const san of moves) {
        g.move(san);
        out.push(g.fen());
      }
    } catch {
      return null; // an unplayable line: no card, rather than a broken page
    }
    return out;
  }, [moves]);

  const [bands, setBands] = useState<LineBands[] | null>(null);
  useEffect(() => {
    // The route takes at most 40 positions; past that the card stays hidden.
    if (!fens || moves.length < 7 || fens.length > 40) return;
    let alive = true;
    fetch(`/api/openings/line-bands?fens=${encodeURIComponent(fens.join('|'))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => alive && setBands(body?.data ?? []))
      .catch(() => alive && setBands([]));
    return () => {
      alive = false;
    };
  }, [fens, moves.length]);

  const result = useMemo(
    () =>
      bands ? lineReach({ moves, bands: bands.map((b) => b?.bands), side, band: level }) : null,
    [bands, moves, side, level]
  );

  // The named page where most opponents leave, if the tree knows it.
  const leavePage = useMemo<TreeNode | null>(() => {
    if (!result?.leave || !tree) return null;
    if (!fens) return null;
    const g = new Chess(fens[result.leave.ply]);
    g.move(result.leave.played);
    const target = key(g.fen());
    const nodes = [
      ...tree.ancestors.flatMap((a) => [a, ...a.siblings]),
      ...tree.siblings,
      ...tree.children,
    ];
    return nodes.find((n) => key(n.fen) === target) ?? null;
  }, [result, tree, fens]);

  const shown = useRef(false);
  useEffect(() => {
    if (result && !shown.current) {
      shown.current = true;
      trackEvent('depth_view', { band: level, reach: Math.round(result.reach * 1000) / 10 });
    }
  }, [result, level]);

  if (!result) return null;

  const who =
    level === 'all'
      ? 'rated players'
      : `${levelInfo?.label ?? level}${levelInfo?.range ? ` (${levelInfo.range})` : ''} opponents`;
  const enter = moveLabel(result.enterPly - 1, moves[result.enterPly - 1]);
  const { leave, thin } = result;

  return (
    <section className={styles.card} aria-labelledby="line-depth-title">
      <h2 id="line-depth-title" className={styles.title}>
        How deep to learn this as {side === 'white' ? 'White' : 'Black'}
      </h2>
      <p className={styles.lead}>
        After <span className={styles.move}>{enter}</span>, <strong>{oneIn(result.reach)}</strong>{' '}
        {who} play on into this line.
      </p>
      {leave && (
        <p className={styles.leave}>
          The commonest move off the line is <Move ply={leave.ply} san={leave.played} /> (
          {pct(leave.share)}), against {pct(leave.lineShare)} for{' '}
          <Move ply={leave.ply} san={moves[leave.ply]} />.{' '}
          {leavePage && (
            <Link
              className={styles.link}
              to={`/opening/${encodeURIComponent(leavePage.fen)}${search}`}
              onClick={() => trackEvent('depth_follow', { band: level })}
            >
              Learn {leavePage.name} first →
            </Link>
          )}
        </p>
      )}
      {!leave && thin && (
        <p className={styles.leave}>
          The biggest drop is at <Move ply={thin.ply} san={moves[thin.ply]} />:{' '}
          {pct(thin.lineShare)} of these opponents play it. Know the line to there well before going
          deeper.
        </p>
      )}
      <p className={styles.note}>
        Rated Lichess games{level === 'all' ? '' : ' at this level'}. Where a position has no stats,
        everyone is counted as staying in, so the true number may be lower.
      </p>
    </section>
  );
}
