import type { FinishBranch } from '../../lib/finishBranch';
import type { WayOn } from '../../lib/waysOn';
import styles from './WaysOn.module.css';

interface Props {
  /** The line just practised. */
  name: string;
  moves: string[];
  side: 'white' | 'black';
  ways: WayOn[];
  branch: FinishBranch | null;
  /** The shares are the learner's own level's, so they can be called that. */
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
export default function WaysOn({ name, moves, side, ways, branch, ownLevel, onGo }: Props) {
  if (ways.length === 0 && !branch) return null;
  const end = moves.length;
  const mover = end % 2 === 0 ? 'white' : 'black';
  const opp = side === 'white' ? 'Black' : 'White';
  const games = (share: number) => ` · ${pct(share)} of games${ownLevel ? ' at your level' : ''}`;
  return (
    <div className={styles.root}>
      <p className={styles.ask}>Go on from here?</p>
      <ul className={styles.list}>
        {ways.map((way, i) => (
          <li key={way.fen}>
            <button
              type="button"
              className={styles.way}
              onClick={() => onGo({ fen: way.fen, from: end, kind: 'on', rank: i + 1 })}
            >
              <span className={styles.move}>
                {mover === side ? 'You play' : `If ${opp} plays`}{' '}
                <strong>{label(end, way.moves[0])}</strong>
                {way.share !== null && games(way.share)}
              </span>
              <span className={styles.name}>
                {way.name === name ? written(end, way.moves) : way.name}{' '}
                <span aria-hidden="true">→</span>
              </span>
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
                {label(branch.ply, moves[branch.ply])}?{games(branch.share)}
              </span>
              <span className={styles.name}>
                {branch.line.name} <span aria-hidden="true">→</span>
              </span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
