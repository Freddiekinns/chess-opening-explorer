import React from 'react';
import { PlansWithDiagram } from '../detail/PlansWithDiagram';
import type { PlanReference } from '../../lib/planReferences';

interface PlansTabProps {
  fen: string;
  plans: string[];
  phone: boolean;
  onReference: (reference: PlanReference | null) => void;
}

const NO_MOVES: string[] = [];

/** Loaded when the tab opens: reading a plan's moves needs the rules of chess. */
const PlansTab: React.FC<PlansTabProps> = ({ fen, plans, phone, onReference }) => {
  return (
    <PlansWithDiagram
      fen={fen}
      moves={NO_MOVES}
      plans={plans}
      variant={phone ? 'mobile' : 'desktop'}
      onReference={onReference}
    />
  );
};

export default PlansTab;
