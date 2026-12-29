import React, { useMemo } from 'react';
import { classifyPlan, type PlanSide } from '../../lib/planSide';
import styles from './CommonPlans.module.css';

interface CommonPlansProps {
  /** The opening's own common_plans. Plans must belong to the exact position
   *  being viewed — never fall back to ECO-bucket data, which mixes in sibling
   *  openings' plans (see docs/proposals/2026-06-12-common-plans-provenance.md). */
  plans: string[];
  /** 'byColour' stacks White, Black, then Both sides, each in a card.
   *  'plain' is bullets under each side's name, with nothing boxed or folded. */
  layout: 'byColour' | 'plain';
  /** Renders a plan's text in place of the plain string: how the board makes
   *  references clickable. */
  renderPlanText?: (raw: string, text: string) => React.ReactNode;
}

const SIDES: { side: PlanSide; label: string }[] = [
  { side: 'white', label: 'White' },
  { side: 'black', label: 'Black' },
  { side: 'general', label: 'Both sides' },
];

export const CommonPlans: React.FC<CommonPlansProps> = ({
  plans,
  layout,
  renderPlanText = (_raw, text) => text,
}) => {
  const groups = useMemo(() => {
    const classified = plans.map((raw) => ({ ...classifyPlan(raw), raw }));
    return SIDES.map(({ side, label }) => ({
      side,
      label,
      plans: classified.filter((plan) => plan.side === side),
    })).filter((group) => group.plans.length > 0);
  }, [plans]);

  if (groups.length === 0) return null;

  if (layout === 'plain') {
    return (
      <div>
        {groups.map((group) => (
          <div key={group.side} className={`${styles.plain} ${styles[group.side]}`}>
            <h3>{group.label}</h3>
            <ul>
              {group.plans.map((plan, i) => (
                <li key={i}>{renderPlanText(plan.raw, plan.text)}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.byColour}>
      {groups.map((group) => (
        <div key={group.side} className={`${styles.sideCard} ${styles[group.side]}`}>
          <div className={styles.sideCardTitle}>{group.label}</div>
          <div className={styles.sideCardBody}>
            {group.plans.map((plan, i) => (
              <p key={i}>{renderPlanText(plan.raw, plan.text)}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
