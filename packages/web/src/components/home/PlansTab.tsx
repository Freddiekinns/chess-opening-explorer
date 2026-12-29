import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from '../../lib/analytics';
import type { ParsedPlan, PlanReference } from '../../lib/planReferences';
import { readPlan } from '../../lib/readPlans';
import { CommonPlans } from '../detail/CommonPlans';
import styles from './PlansTab.module.css';

interface PlansTabProps {
  fen: string;
  plans: string[];
  phone: boolean;
  /** Told which reference is being read, for the page's board to draw. */
  onReference: (reference: PlanReference | null) => void;
  /** Whether there is anything in the plans to draw. */
  onReadable?: (readable: boolean) => void;
}

/** Hovering waits this long, so reading across the text doesn't flicker the board. */
const HOVER_DELAY_MS = 200;

/**
 * The plans, with each move, route, square or piece that passes the check
 * against the position as a button (#228): hover or focus previews it on the
 * board, click pins it. References that fail stay plain text, so nothing
 * impossible is ever drawn. On a phone only a tap changes the board: hover and
 * focus previews belong to a pointer.
 *
 * Loaded when it is wanted: reading a plan's moves needs the rules of chess.
 */
const PlansTab: React.FC<PlansTabProps> = ({ fen, plans, phone, onReference, onReadable }) => {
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
  // A new position clears whatever was drawn, and a hover still waiting on its
  // delay.
  useEffect(() => {
    clearTimer();
    setPinned(null);
    setPreview(null);
  }, [fen]);

  const active = phone ? pinned : (preview ?? pinned);
  const activeRef = active ? (references.get(active) ?? null) : null;

  useEffect(() => {
    onReference(activeRef);
  }, [activeRef, onReference]);
  useEffect(() => () => onReference(null), [onReference]);
  const readable = references.size > 0;
  useEffect(() => {
    onReadable?.(readable);
  }, [readable, onReadable]);

  const renderPlanText = useCallback(
    (raw: string, text: string): React.ReactNode => {
      const plan = parsed.get(raw);
      if (!plan) return text;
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
            {...(phone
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
              if (pinned !== id) trackEvent('page_action', { what: 'plan' });
              setPinned((current) => (current === id ? null : id));
            }}
          >
            {seg.text}
          </button>
        );
      });
    },
    [parsed, active, pinned, phone]
  );

  // Escape anywhere in the plans unpins.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || !pinned) return;
    clearTimer();
    setPreview(null);
    setPinned(null);
  };

  return (
    <div onKeyDown={onKeyDown}>
      {/* A phone's board says it itself, in the caption under it. */}
      {!phone && readable && (
        <p className={styles.hint}>Click an underlined move or square to see it on the board.</p>
      )}
      <CommonPlans
        plans={plans}
        layout={phone ? 'plain' : 'byColour'}
        renderPlanText={renderPlanText}
      />
    </div>
  );
};

export default PlansTab;
