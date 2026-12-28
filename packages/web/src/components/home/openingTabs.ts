import type { BoardOpening } from '../../lib/boardPosition';
import { pageComponent } from '../../lib/pageComponent';

export const PlansTab = pageComponent(() => import('./PlansTab'));
export const ResourcesTab = pageComponent(() => import('./ResourcesTab'));

/** The other tabs' code, and the plans read, so that opening one doesn't wait. */
export function preloadTabs({ fen, common_plans }: BoardOpening) {
  PlansTab.preload()
    .then(() => import('../../lib/readPlans'))
    .then(({ readPlansAhead }) => readPlansAhead(fen, common_plans))
    .catch(() => {});
  ResourcesTab.preload().catch(() => {});
}
