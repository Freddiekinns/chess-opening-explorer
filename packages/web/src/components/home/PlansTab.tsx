import React from 'react';
import { PlansWithDiagram } from '../detail/PlansWithDiagram';
import type { PlanReference } from '../../lib/planReferences';

interface PlansTabProps {
  fen: string;
  plans: string[];
  phone: boolean;
  onReference: (reference: PlanReference | null) => void;
  onReadable?: (readable: boolean) => void;
}

const NO_MOVES: string[] = [];

/** Loaded when it is wanted: reading a plan's moves needs the rules of chess. */
const PlansTab: React.FC<PlansTabProps> = ({ phone, ...plans }) => (
  <PlansWithDiagram {...plans} moves={NO_MOVES} variant={phone ? 'mobile' : 'desktop'} />
);

export default PlansTab;
