import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parsePlan, type ParsedPlan, type PlanReference } from '../../lib/planReferences';
import { whenIdle } from '../../lib/staticData';
import { CommonPlans } from './CommonPlans';
import { PlansDiagram } from './PlansDiagram';
import styles from './PlansWithDiagram.module.css';

interface PlansWithDiagramProps {
  fen: string;
  moves: string[];
  plans: string[];
  variant: 'desktop' | 'mobile';
  /** False in Practice mode: the plans read as plain text. */
  interactive?: boolean;
  /** Desktop: the section heading, set in a row with the hint that the
   *  underlined words draw on the board. */
  heading?: React.ReactNode;
  /** The side at the bottom, following the main board's flip. */
  orientation?: 'white' | 'black';
  /** The page has a board of its own to draw on: it's told which reference is
   *  being read, and no diagram is drawn here. */
  onReference?: (reference: PlanReference | null) => void;
}

/** Hovering waits this long, so reading across the text doesn't flicker the board. */
const HOVER_DELAY_MS = 200;

/** Checking one opening's plans against its position is 20–100 ms of work on a
 *  laptop and several times that on a phone, so it's kept, and can be done early. */
const read = new Map<string, ParsedPlan>();
function readPlan(fen: string, raw: string): ParsedPlan {
  const key = `${fen}\n${raw}`;
  let plan = read.get(key);
  if (!plan) read.set(key, (plan = parsePlan(fen, raw)));
  return plan;
}

/** Reads plans while the browser is idle, one at a time so none of it is felt. */
export function readPlansAhead(fen: string, plans: string[]): void {
  if (plans.length === 0) return;
  whenIdle(() => {
    readPlan(fen, plans[0]);
    readPlansAhead(fen, plans.slice(1));
  });
}

/**
 * Common plans beside a diagram of the position (#228). On desktop the diagram
 * sits beside the plans and stays in view. Each move, route, square or piece in
 * a plan that passes the check against the position is a button: hover or focus
 * previews it on the diagram, click pins it, and the caption says it in plain
 * English. References that fail stay plain text, so nothing impossible is ever
 * drawn.
 *
 * On a phone one small board sits above the plans and sticks under the top bar
 * while they scroll, so a tap redraws it and nothing on the page moves. It used
 * to open under the tapped plan and close under the last one, which threw the
 * text up and down the screen. Only a tap changes it there: hover and focus
 * previews belong to a pointer.
 */
export const PlansWithDiagram: React.FC<PlansWithDiagramProps> = ({
  fen,
  moves,
  plans,
  variant,
  interactive = true,
  heading,
  orientation = 'white',
  onReference,
}) => {
  const parsed = useMemo(() => {
    const byRaw = new Map<string, ParsedPlan>();
    for (const raw of plans) byRaw.set(raw, readPlan(fen, raw));
    return byRaw;
  }, [fen, plans]);

  const references = useMemo(() => {
    const byId = new Map<string, PlanReference>();
    parsed.forEach((plan, raw) =>
      plan.segments.forEach((seg, i) => {
        if (typeof seg !== 'string' && seg.status !== 'invalid') byId.set(`${raw}#${i}`, seg);
      })
    );
    return byId;
  }, [parsed]);

  const [pinned, setPinned] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clearTimer, []);
  // A new position or Practice clears whatever was drawn, and a hover still
  // waiting on its delay.
  useEffect(() => {
    clearTimer();
    setPinned(null);
    setPreview(null);
  }, [fen, interactive]);

  const mobile = variant === 'mobile';
  const tapOnly = mobile && interactive && references.size > 0;
  const active = interactive ? (tapOnly ? pinned : (preview ?? pinned)) : null;
  const activeRef = active ? (references.get(active) ?? null) : null;

  useEffect(() => {
    onReference?.(activeRef);
  }, [activeRef, onReference]);
  useEffect(() => () => onReference?.(null), [onReference]);

  const renderPlanText = useCallback(
    (raw: string, text: string): React.ReactNode => {
      const plan = parsed.get(raw);
      if (!interactive || !plan) return text;
      return plan.segments.map((seg, i) => {
        if (typeof seg === 'string' || seg.status === 'invalid') {
          return (
            <React.Fragment key={i}>{typeof seg === 'string' ? seg : seg.text}</React.Fragment>
          );
        }
        const id = `${raw}#${i}`;
        const area = seg.kind === 'square';
        // "Castle", "the f-rook", "fianchetto": words, not notation.
        const words = /[a-z]{4,}/.test(seg.text);
        return (
          <button
            key={i}
            type="button"
            className={`${styles.reference} ${area ? styles.area : ''} ${words ? styles.words : ''} ${
              active === id ? styles.active : ''
            }`}
            aria-pressed={pinned === id}
            {...(tapOnly
              ? {}
              : {
                  onMouseEnter: () => {
                    clearTimer();
                    timer.current = setTimeout(() => setPreview(id), HOVER_DELAY_MS);
                  },
                  onMouseLeave: () => {
                    clearTimer();
                    setPreview(null);
                  },
                  onFocus: () => setPreview(id),
                  onBlur: () => setPreview(null),
                })}
            onClick={() => {
              clearTimer();
              setPreview(null);
              setPinned((current) => (current === id ? null : id));
            }}
          >
            {seg.text}
          </button>
        );
      });
    },
    [parsed, interactive, active, pinned, tapOnly]
  );

  const diagram = (
    <PlansDiagram
      fen={fen}
      moves={moves}
      reference={activeRef}
      orientation={orientation}
      // Desktop says this once, beside the heading; a phone has only the caption.
      invite={mobile && interactive && references.size > 0}
      onClear={interactive && pinned ? () => setPinned(null) : undefined}
      echo={mobile}
      className={mobile ? `${styles.mobileDiagram} ${tapOnly ? styles.stuck : ''}` : undefined}
    />
  );

  // Escape anywhere in the plans unpins, as Clear does.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || !pinned) return;
    clearTimer();
    setPreview(null);
    setPinned(null);
  };

  if (onReference) {
    return (
      <div onKeyDown={onKeyDown}>
        {references.size > 0 && (
          <p className={`${styles.hint} ${styles.hintAbove}`}>
            {mobile ? 'Tap' : 'Click'} an underlined move or square to see it on the board.
          </p>
        )}
        <CommonPlans plans={plans} layout="byColour" hideTitle renderPlanText={renderPlanText} />
      </div>
    );
  }

  if (mobile) {
    return (
      <div className={styles.mobilePlans} onKeyDown={onKeyDown}>
        {diagram}
        <CommonPlans
          plans={plans}
          layout="mobileGroups"
          hideTitle
          renderPlanText={renderPlanText}
        />
      </div>
    );
  }

  const hint = interactive && references.size > 0;
  return (
    <>
      {heading && (
        <div className={styles.header}>
          {heading}
          {hint && (
            <p className={styles.hint}>
              Select an underlined move or square to see it on the board
            </p>
          )}
        </div>
      )}
      <div className={styles.layout} onKeyDown={onKeyDown}>
        <div className={styles.diagramColumn}>{diagram}</div>
        <CommonPlans
          plans={plans}
          layout="byColour"
          hideTitle
          className={styles.plansText}
          renderPlanText={renderPlanText}
        />
      </div>
    </>
  );
};

export default PlansWithDiagram;
