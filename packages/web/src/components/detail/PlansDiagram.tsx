import React, { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';
import { positionCaption } from '../../lib/openingBook';
import type { PlanReference } from '../../lib/planReferences';
import styles from './PlansDiagram.module.css';

interface PlansDiagramProps {
  /** The page's own position — the one the plans describe. */
  fen: string;
  /** The line's moves in SAN, without numbers, as the page's move list holds them. */
  moves: string[];
  /** The plan reference to draw, if one is picked or previewed. */
  reference?: PlanReference | null;
  /** Whether to invite a tap on the plans' references (phone only: the
   *  desktop says it beside the section heading). */
  invite?: boolean;
  /** The small board under a plan: the position goes under the description. */
  compact?: boolean;
  /** Shown beside the caption while a reference is pinned: unpins it. */
  onClear?: () => void;
  /** Starts the caption with the reference's own words, for when they can
   *  scroll out of sight (under the phone's sticky board). */
  echo?: boolean;
  /** The side at the bottom, following the main board's flip. */
  orientation?: 'white' | 'black';
  className?: string;
}

const ANNOTATION_FALLBACK = '#9bb26a';

/** Arrows are SVG attributes, which can't read a CSS variable, so resolve it. */
function annotationColour(): string {
  if (typeof document === 'undefined') return ANNOTATION_FALLBACK;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-annotation')
    .trim();
  return value || ANNOTATION_FALLBACK;
}

/** The same colour, lighter, for the moves a reference follows. Half
 *  opacity disappeared on the light squares, so this keeps about 70%. */
function fainter(hex: string): string {
  return /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}b3` : hex;
}

/**
 * A flat, printed-looking diagram of the final position beside Common plans
 * (#230), so the squares a plan names can be read with the position in view.
 * It has no controls and can't be moved: it is a picture, not a second board.
 * Always the page's final position, because that is what the plans describe —
 * stepping back through the line moves only the main board.
 */
export const PlansDiagram: React.FC<PlansDiagramProps> = ({
  fen,
  moves,
  reference = null,
  invite = false,
  compact = false,
  onClear,
  echo = false,
  orientation = 'white',
  className = '',
}) => {
  const position = positionCaption(moves);

  const { arrows, squareStyles } = useMemo(() => {
    if (!reference) return { arrows: [], squareStyles: {} };
    const colour = annotationColour();
    const squareStyles: Record<string, React.CSSProperties> = {};
    for (const sq of reference.highlight) {
      squareStyles[sq] = {
        background: 'color-mix(in srgb, var(--color-annotation) 65%, transparent)',
      };
    }
    for (const sq of reference.rings) {
      squareStyles[sq] = {
        ...squareStyles[sq],
        boxShadow: 'inset 0 0 0 3px var(--color-annotation)',
        borderRadius: '50%',
      };
    }
    // The moves it follows first and fainter, then the reference itself, so
    // "Bg2" after "g3" reads as the second step of one plan. A reference only
    // possible later, with none of those moves drawn, is fainter too: nothing
    // on the board shows what it waits for.
    const waiting = reference.status === 'later' && !reference.before?.length;
    return {
      arrows: [
        ...(reference.before ?? []).map((a) => ({
          startSquare: a.from,
          endSquare: a.to,
          color: fainter(colour),
        })),
        ...reference.arrows.map((a) => ({
          startSquare: a.from,
          endSquare: a.to,
          color: waiting ? fainter(colour) : colour,
        })),
      ],
      squareStyles,
    };
  }, [reference]);

  const caption = reference
    ? echo
      ? `${reference.text}: ${reference.description}`
      : reference.description
    : invite
      ? `${position}. Tap an underlined move or square to see it here.`
      : position;

  return (
    <figure
      className={`${styles.diagram} ${onClear ? styles.withClear : ''} ${className}`}
      aria-label={position}
    >
      {/* Every piece would otherwise be a focusable, unnamed "button". */}
      <div inert>
        <Chessboard
          options={{
            id: 'plans-diagram',
            position: fen,
            boardOrientation: orientation,
            allowDragging: false,
            allowDrawingArrows: false,
            showNotation: true,
            arrows,
            squareStyles,
            boardStyle: { borderRadius: '0' },
          }}
        />
      </div>
      <figcaption className={styles.caption} aria-live="polite">
        {compact && reference ? (
          <>
            <span>{caption}</span>
            <span className={styles.position}>{position}</span>
          </>
        ) : (
          caption
        )}
      </figcaption>
      {onClear && (
        <button type="button" className={`btn btn--secondary ${styles.clear}`} onClick={onClear}>
          Clear
        </button>
      )}
    </figure>
  );
};

export default PlansDiagram;
