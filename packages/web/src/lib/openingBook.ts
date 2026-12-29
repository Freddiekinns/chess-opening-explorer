/**
 * Router state for the board's own steps. `ScrollToTop` leaves the offset alone
 * for these: walking a line is one task on one page, not a new page.
 */
export const EXPLORER_STEP = { explorerStep: true } as const;

export function isExplorerStep(state: unknown): boolean {
  return (state as { explorerStep?: boolean } | null)?.explorerStep === true;
}
