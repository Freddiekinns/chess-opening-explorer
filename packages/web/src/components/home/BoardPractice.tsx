import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Chess as ChessClass } from 'chess.js';
import { trackEvent } from '../../lib/analytics';
import type { OnwardPractice } from '../../hooks/useBoardLine';
import { numbered, positionKey, sansFromMoves, type Side } from '../../lib/boardLine';
import { fetchPosition, type BoardOpening } from '../../lib/boardPosition';
import type { BandId } from '../../lib/lichessExplorer';
import { practiceLine, type PracticeLine } from '../../lib/practiceLine';
import { isLineEndOn } from '../../lib/waysOn';
import { PlayThrough } from './openingTabs';
import styles from './BoardPractice.module.css';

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
  onNext: (sans: string[], side: Side, practice?: OnwardPractice) => void;
  /** Set when the learner came here from the end of another line. */
  cameFrom?: OnwardPractice;
}

interface OnwardWay {
  fen: string;
  line: string[];
  side: Side;
  from: number;
  kind: 'on' | 'branch';
  rank: number;
}

/** Practice, in the page board's place and at its size. */
export const BoardPractice: React.FC<BoardPracticeProps> = (props) => {
  const { Chess, opening, side, band, slot, onNext } = props;
  // The line is worked out when practice opens. Not again when the level is
  // changed inside it: that would swap the line under the learner. A switch of
  // sides needs a line of its own.
  const [drill, setDrill] = useState<(PracticeLine & { from: string }) | null>(null);
  const from = `${opening.fen} ${side}`;
  const { cameFrom } = props;
  const start = useMemo(
    () => cameFrom?.line ?? sansFromMoves(opening.moves),
    [cameFrom, opening.moves]
  );
  const drillBand = useRef(band);
  drillBand.current = band;
  useEffect(() => {
    if (!Chess) return;
    let live = true;
    void practiceLine(Chess, start, side, drillBand.current).then(
      (found) => live && setDrill({ ...found, from })
    );
    return () => {
      live = false;
    };
  }, [Chess, start, side, from]);

  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => void (here.current = false);
  }, []);

  // One list for as long as the line is the same: PlayThrough looks again on a new one.
  const practised = useMemo(
    () => [...(cameFrom?.practised ?? []), ...(drill ? [drill.moves] : [])],
    [cameFrom, drill]
  );

  const loading = (
    <p className={styles.loading} role="status">
      Loading practice…
    </p>
  );
  if (drill?.from !== from) return loading;
  const { next } = drill;
  const onward = isLineEndOn()
    ? {
        practised,
        end: drill.end,
        next,
        onGo: (way: OnwardWay) => {
          trackEvent('playthrough_next', { kind: way.kind, rank: way.rank });
          const go = () => {
            if (!here.current) return;
            onNext(way.line, way.side, { line: way.line, from: way.from, practised });
          };
          // In hand first, or the page shows between the two lines.
          fetchPosition(positionKey(way.fen)).then(go, go);
        },
      }
    : undefined;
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
        onward={onward}
        from={cameFrom?.from}
        initialSide={side}
        onSideChange={props.onSideChange}
        onPlans={props.onPlans}
      />
    </Suspense>
  );
};
