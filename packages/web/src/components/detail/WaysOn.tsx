import type { FinishBranch } from '../../lib/finishBranch';
import type { WayOn } from '../../lib/waysOn';
import styles from './WaysOn.module.css';

interface Props {
  /** The line just practised. */
  moves: string[];
  side: 'white' | 'black';
  ways: WayOn[];
  branch: FinishBranch | null;
  /** The opponent's most played move from here, said when no way on starts with it. */
  usual: { san: string; share: number } | null;
  /** The shares are the learner's own level's, not all levels'. */
  ownLevel: boolean;
  onGo: (way: { fen: string; from: number; kind: 'on' | 'branch'; rank: number }) => void;
}

const label = (ply: number, san: string) =>
  `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? '.' : '...'}${san}`;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Moves written as in a book, from any ply: "3...c5 4.c3 Nc6". */
const written = (from: number, sans: string[]) =>
  sans.map((san, i) => ((from + i) % 2 === 0 || i === 0 ? label(from + i, san) : san)).join(' ');

/**
 * The end of a practice line, where the learner picks what comes next: a named
 * line that goes on from here, or a common move this one doesn't answer
 * (experiment, `?lab=lineend`). The owner, trying a version that simply carried
 * on, didn't notice that it had.
 */
export default function WaysOn({ moves, side, ways, branch, usual, ownLevel, onGo }: Props) {
  const end = moves.length;
  const mover = end % 2 === 0 ? 'white' : 'black';
  const opp = side === 'white' ? 'Black' : 'White';
  const games = (share: number) => `${pct(share)}${ownLevel ? ' at your level' : ' of games'}`;
  // A way can be missing because it is short, rare or never arrived, so this says
  // where practice stops and never that no named line exists.
  const note =
    usual && !ways.some((w) => w.moves[0] === usual.san)
      ? `${opp}'s most common move here is ${label(end, usual.san)} (${games(usual.share)}). Practice stops before it.`
      : ways.length === 0 && !branch
        ? "That's as far as practice goes from here."
        : null;
  return (
    <>
      {(ways.length > 0 || branch) && (
        <ul className={styles.list}>
          {ways.map((way, i) => (
            <li key={way.fen}>
              <button
                type="button"
                className={styles.way}
                onClick={() =>
                  onGo({
                    fen: way.fen,
                    from: way.sameOrder ? end : 0,
                    kind: 'on',
                    rank: i + 1,
                  })
                }
              >
                <span className={styles.move}>
                  {mover === side ? 'You play' : `If ${opp} plays`}{' '}
                  <strong>{label(end, way.moves[0])}</strong>
                  {way.share !== null && ` · ${games(way.share)}`}
                </span>
                <span className={styles.name}>
                  {way.name} <span aria-hidden="true">→</span>
                </span>
                {(way.moves.length > 1 || !way.sameOrder) && (
                  <span className={styles.move}>
                    {[
                      way.moves.length > 1 && `then ${written(end + 1, way.moves.slice(1))}`,
                      !way.sameOrder && 'from move 1 in another order',
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                )}
              </button>
            </li>
          ))}
          {branch && (
            <li>
              <button
                type="button"
                className={styles.way}
                onClick={() =>
                  onGo({
                    fen: branch.line.fen,
                    from: branch.ply,
                    kind: 'branch',
                    rank: ways.length + 1,
                  })
                }
              >
                <span className={styles.move}>
                  What if {opp} plays <strong>{label(branch.ply, branch.san)}</strong>, not{' '}
                  {label(branch.ply, moves[branch.ply])}? · {games(branch.share)}
                </span>
                <span className={styles.name}>
                  {branch.line.name} <span aria-hidden="true">→</span>
                </span>
                <span className={styles.move}>
                  then {written(branch.ply + 1, branch.line.moves.slice(branch.ply + 1))}
                </span>
              </button>
            </li>
          )}
        </ul>
      )}
      {note && <p className={styles.note}>{note}</p>}
    </>
  );
}
