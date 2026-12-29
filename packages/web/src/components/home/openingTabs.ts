import type { BoardOpening } from '../../lib/boardPosition';
import { pageComponent } from '../../lib/pageComponent';

/** Videos and studies on show before "Show more". */
export const SHELF_FIRST = 3;

export const PlansTab = pageComponent(() => import('./PlansTab'));
export const Shelf = pageComponent(() => import('./Shelf'));
export const MasterGames = pageComponent(() => import('./MasterGames'));

/** The code under the board or behind the tabs, and the plans read, so that
 *  neither is waited for. */
export function preloadTabs({ fen, common_plans }: BoardOpening) {
  PlansTab.preload()
    .then(() => import('../../lib/readPlans'))
    .then(({ readPlansAhead }) => readPlansAhead(fen, common_plans))
    .catch(() => {});
  Shelf.preload().catch(() => {});
  MasterGames.preload().catch(() => {});
}

// It needs chess.js, which isn't wanted on arrival.
export const PlayThrough = pageComponent(() => import('../detail/PlayThrough'));
