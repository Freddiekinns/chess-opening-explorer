import React, { Suspense, useEffect, useRef, useState } from 'react';
import type { Chess as ChessClass } from 'chess.js';
import { trackEvent } from '../../lib/analytics';
import { numbered, sansFromMoves, type Side } from '../../lib/boardLine';
import type { BoardOpening } from '../../lib/boardPosition';
import type { BandId } from '../../lib/lichessExplorer';
import { pageComponent } from '../../lib/pageComponent';
import { practiceLine, type PracticeLine } from '../../lib/practiceLine';
import styles from './BoardPractice.module.css';

// It needs chess.js, which isn't wanted on arrival.
export const PlayThrough = pageComponent(() => import('../detail/PlayThrough'));

interface BoardPracticeProps {
  Chess: typeof ChessClass | null;
  opening: BoardOpening;
  side: Side;
  onSideChange: (side: Side) => void;
  band: BandId;
  onBandChange: (band: BandId) => void;
  /** Where the steps go on a computer: beside the board. */
  slot: HTMLElement | null;
  onClose: () => void;
  onPlans?: () => void;
  /** Leads on to the opening the line goes into next. */
  onNext: (sans: string[], side: Side) => void;
}

/** Practice, in the page board's place and at its size. */
export const BoardPractice: React.FC<BoardPracticeProps> = (props) => {
  const { Chess, opening, side, band, slot, onNext } = props;
  // The line is worked out when practice opens. Not again when the level is
  // changed inside it: that would swap the line under the learner. A switch of
  // sides needs a line of its own.
  const [drill, setDrill] = useState<(PracticeLine & { from: string }) | null>(null);
  const from = `${opening.fen} ${side}`;
  const { moves } = opening;
  const drillBand = useRef(band);
  drillBand.current = band;
  useEffect(() => {
    if (!Chess) return;
    let live = true;
    void practiceLine(Chess, sansFromMoves(moves), side, drillBand.current).then(
      (found) => live && setDrill({ ...found, from })
    );
    return () => {
      live = false;
    };
  }, [Chess, moves, side, from]);

  const loading = (
    <p className={styles.loading} role="status">
      Loading practice…
    </p>
  );
  if (drill?.from !== from) return loading;
  const { next } = drill;
  return (
    <Suspense fallback={loading}>
      <PlayThrough
        key={opening.fen}
        name={opening.name}
        family={opening.family_id ?? undefined}
        fen={opening.fen}
        moves={drill.moves}
        band={band}
        onBandChange={props.onBandChange}
        onClose={props.onClose}
        panelSlot={slot}
        next={
          next && {
            name: next.name,
            move: numbered(drill.moves.length, next.san),
            onGo: (chosen) => {
              trackEvent('playthrough_next');
              onNext([...drill.moves, next.san], chosen);
            },
          }
        }
        initialSide={side}
        onSideChange={props.onSideChange}
        onPlans={props.onPlans}
      />
    </Suspense>
  );
};
