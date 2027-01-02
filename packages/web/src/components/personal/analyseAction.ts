import { trackEvent } from '../../lib/analytics';

/** What `analyse_action` reports: which control, never what was chosen. */
export type AnalyseAction =
  | 'move'
  | 'side'
  | 'tab'
  | 'group'
  | 'sort'
  | 'family'
  | 'line'
  | 'study'
  | 'another'
  | 'show_all'
  | 'weak_spot'
  | 'weak_back';

export const track = (what: AnalyseAction) => trackEvent('analyse_action', { what });
