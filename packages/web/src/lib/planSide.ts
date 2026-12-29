// Apart from planReferences.ts, whose moves need chess.js: words alone don't.
export type PlanSide = 'white' | 'black' | 'general';

const WHITE_PREFIX =
  /^(?:(?:for\s+)?white[\s:,]|white's\s+(?:plan|primary|main|goal|key|long)|as\s+white[\s:,]|white\s+(?:aims|seeks|focuses|should|tries|typically|can|will|plays|often|may|must|needs?|plans|solidifies|completes|accepts|looks|develops|prepares))/i;

const BLACK_PREFIX =
  /^(?:(?:for\s+)?black[\s:,]|black's\s+(?:plan|primary|main|goal|key|long)|as\s+black[\s:,]|black\s+(?:aims|seeks|focuses|should|tries|typically|can|will|plays|often|may|must|needs?|plans|works|challenges|develops|looks|frequently|sacrifices))/i;

// Matches the label portion to strip from the display text
const STRIP_PREFIX =
  /^(?:(?:for\s+)?(?:white|black)[\s:,]+(?:the\s+plan\s+is\s+to\s+)?|(?:white|black)'s\s+plan(?:\s+is)?\s*[:.]?\s*|as\s+(?:white|black)[\s:,]+)/i;

export function capitaliseFirst(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Which side a plan is for, and its text with the side label taken off. */
export function classifyPlan(plan: string): { side: PlanSide; text: string } {
  const trimmed = plan.trim();
  const strip = (s: string) => capitaliseFirst(s.replace(STRIP_PREFIX, '').replace(/^[,:\s]+/, ''));
  if (WHITE_PREFIX.test(trimmed)) return { side: 'white', text: strip(trimmed) };
  if (BLACK_PREFIX.test(trimmed)) return { side: 'black', text: strip(trimmed) };
  return { side: 'general', text: capitaliseFirst(trimmed) };
}
