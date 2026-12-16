import { useEffect, useRef, useState } from 'react';
import type { PageBands } from '../../hooks/useExplorerResult';
import { BANDS, type BandId, type ExplorerResult } from '../../lib/lichessExplorer';
import { trackEvent } from '../../lib/analytics';
import { defaultSide } from './blackFamilies';
import styles from './GuessFirst.module.css';

type Level = Exclude<BandId, 'all' | 'masters'>;
const LEVELS: Level[] = ['u1400', '1400', '1800', '2200'];
/** Below this many games at the learner's level the shares are noise. */
const MIN_GAMES = 300;

interface Props {
  bands: PageBands | null | undefined;
  /** The learner's saved level; Intermediate when none is saved. */
  level: BandId | null;
  fen: string;
  /** The page's name and family, for the side the learner plays (as practice). */
  name: string;
  family?: string;
  /** Stockfish on a few moves here (api/data/engine-verdicts.json); null on most pages. */
  engine?: EngineVerdict | null;
  /** Opens practice of the page's line, as the side that guessed. */
  onPractise: (side: 'white' | 'black') => void;
}

export interface EngineVerdict {
  engine: string;
  depth: number;
  best: string;
  /** Centipawns each judged move gives away against the best, mover's side. */
  moves: Record<string, number>;
}

/** Within this the engine calls a move as good as its best. */
const SOUND_CP = 30;

/** "Stockfish 16 (depth 16): Nf6 is its best move; Nxd4 gives away 0.6 of a pawn." */
function engineLine(verdict: EngineVerdict | null | undefined, shown: string[]): string | null {
  if (!verdict) return null;
  const judged = shown
    .filter((san) => verdict.moves[san] != null)
    .sort((a, b) => verdict.moves[a] - verdict.moves[b]);
  if (judged.length === 0) return null;
  const parts = judged.map((san) => {
    const loss = verdict.moves[san];
    if (san === verdict.best) return `${san} is its best move`;
    if (loss < SOUND_CP) return `${san} is about as good as its best move`;
    const pawns = (loss / 100).toFixed(1);
    if (loss >= 1000) return `${san} loses heavily`;
    return loss < 100 ? `${san} gives away ${pawns} of a pawn` : `${san} gives away ${pawns} pawns`;
  });
  return `${verdict.engine} (depth ${verdict.depth}): ${parts.join('; ')}.`;
}

interface Row {
  san: string;
  share: number;
  score: number;
}

/** Each move's share and score for the side to move, most played first. */
function rowsOf(result: ExplorerResult | null | undefined, white: boolean): Row[] {
  if (!result || result.totalGames < MIN_GAMES) return [];
  return result.moves
    .filter((m) => m.games / result.totalGames >= 0.05)
    .map((m) => ({
      san: m.san,
      share: m.games / result.totalGames,
      score: ((white ? m.whitePct : m.blackPct) + m.drawPct / 2) / 100,
    }))
    .sort((a, b) => b.share - a.share);
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * Experiment (idea 9, `?lab=guess`): before the stats, "what would you play
 * here?", then what players at your level and at 2200 play and how it
 * scores, then practice. Says a move is better or worse only where the
 * engine's committed verdict does.
 */
export function GuessFirst({ bands, level, fen, name, family, engine, onPractise }: Props) {
  const white = fen.split(' ')[1] !== 'b';
  // The learner's side, as practice picks it; when the other side is to move,
  // the guess is what the opponent plays (critic, night 3: the Alapin page).
  const side = defaultSide(name, family);
  const mover = white ? 'White' : 'Black';
  const yours = (side === 'white') === white;
  const lv: Level = LEVELS.includes(level as Level) ? (level as Level) : '1400';
  const mine = rowsOf(bands?.[lv], white);
  const expert = rowsOf(bands?.['2200'], white);
  const [guess, setGuess] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(false);
  // After a guess the buttons are gone; focus the answer so keyboard and
  // screen-reader users land on it (cold tester, night 3).
  const answer = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (guess) answer.current?.focus();
  }, [guess]);
  if (mine.length < 2 || skipped) return null;

  const choices = mine.slice(0, 4);
  const label = BANDS.find((b) => b.id === lv)?.label ?? lv;
  const top = choices[0];

  if (!guess)
    return (
      <section className={styles.card} aria-label="Guess the move">
        <p className={styles.title}>
          {yours
            ? `What would you play here, as ${mover}?`
            : `Your opponent, ${mover}, is to move. What do they play?`}
        </p>
        <p className={styles.note}>The moves {label} players choose most.</p>
        <div className={styles.choices}>
          {[...choices]
            .sort((a, b) => a.san.localeCompare(b.san))
            .map((c) => (
              <button
                key={c.san}
                type="button"
                className={styles.choice}
                onClick={() => {
                  setGuess(c.san);
                  trackEvent('guess_pick', { match: c.san === top.san ? 1 : 0, level: lv });
                }}
              >
                {c.san}
              </button>
            ))}
        </div>
        <button
          type="button"
          className={styles.skip}
          onClick={() => {
            setSkipped(true);
            trackEvent('guess_skip');
          }}
        >
          Skip
        </button>
      </section>
    );

  const expertOf = new Map(expert.map((r) => [r.san, r]));
  const verdict = engineLine(
    engine,
    choices.map((c) => c.san)
  );
  return (
    <section className={styles.card} aria-label="Guess the move">
      <p className={styles.title} role="status" tabIndex={-1} ref={answer}>
        {guess === top.san
          ? `Yes: ${top.san} is the most played move at ${label}.`
          : `The most played move at ${label} is ${top.san}.`}
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Move</th>
            <th scope="col">Played at {label}</th>
            <th scope="col">Scores at {label}</th>
            {lv !== '2200' && <th scope="col">Played at Expert</th>}
          </tr>
        </thead>
        <tbody>
          {choices.map((c) => (
            <tr key={c.san} className={c.san === guess ? styles.picked : undefined}>
              <th scope="row">
                {c.san}
                {c.san === guess && <span className={styles.yours}> your pick</span>}
              </th>
              <td>{pct(c.share)}</td>
              <td>{pct(c.score)}</td>
              {lv !== '2200' && (
                <td>
                  {expertOf.has(c.san)
                    ? pct(expertOf.get(c.san)!.share)
                    : expert.length
                      ? '<5%'
                      : '—'}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>
        Score: wins plus half the draws for {mover}, in games on Lichess.
        {expert.length === 0 && ' A dash: too few Expert games here.'}
      </p>
      {verdict && <p className={styles.engine}>{verdict}</p>}
      <button
        type="button"
        className={styles.practise}
        onClick={() => {
          trackEvent('guess_practise', { level: lv });
          onPractise(side);
        }}
      >
        Practise this line
      </button>
    </section>
  );
}
