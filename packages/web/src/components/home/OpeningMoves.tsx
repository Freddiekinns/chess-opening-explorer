import React from 'react';
import {
  everyParent,
  type BoardOpening,
  type BoardPosition,
  type MovesView,
} from '../../lib/boardPosition';
import { Instead, NextMoves, Parents } from './NextMoves';

/** A position on the line, with the numbers for the chosen rating. */
export interface Seen {
  position: BoardPosition;
  view: MovesView | null;
}

export interface OpeningMovesProps {
  here: Seen;
  /** One move back, for what could have been played instead. */
  before: Seen | null;
  /** Moves played to get here. */
  ply: number;
  /** The last of them. */
  played?: string;
  /** The opening here, or the last one there was. */
  opening: BoardOpening;
  onPlay: (san: string) => void;
  onInstead: (san: string) => void;
  onParent: (parent: { fen: string; name: string }) => void;
}

/** Where to go from an opening: on, sideways or back. */
export const OpeningMoves: React.FC<OpeningMovesProps> = (props) => {
  const { here, before, ply, played, opening, onPlay, onInstead, onParent } = props;
  return (
    <>
      <NextMoves {...here} ply={ply} parent={opening.name} onPlay={onPlay} />
      {before && played && (
        <Instead
          key={before.position.key}
          {...before}
          ply={ply - 1}
          played={played}
          onPlay={onInstead}
        />
      )}
      <Parents
        key={opening.fen}
        trail={opening.trail.filter(({ name }) => name !== opening.name)}
        cut={opening.trail_cut}
        onAll={async () =>
          (await everyParent(opening.moves)).filter(({ name }) => name !== opening.name)
        }
        onOpen={onParent}
      />
    </>
  );
};
