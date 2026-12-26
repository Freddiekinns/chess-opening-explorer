import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { encodeLine, sansFromMoves, sideFor, type Side } from '../lib/boardLine';
import { homeBoard } from '../lib/homeSwitch';
import { recordRecentOpening } from '../lib/recentOpenings';

export interface OpenableOpening {
  fen: string;
  name?: string;
  eco?: string;
  moves?: string;
  family_id?: string | null;
}

/** Where an opening was chosen; reported, with nothing about which. */
export type OpenedFrom =
  'pick' | 'other' | 'card' | 'search' | 'surprise' | 'repertoire' | 'pasted-game';

/**
 * Opens an opening the way the current page does: the board home page plays it
 * on its board, every other page goes to the opening's own.
 */
export function useOpenOpening() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return useCallback(
    (opening: OpenableOpening, from: OpenedFrom, side?: Side) => {
      const { fen, name = '', eco = '', moves, family_id } = opening;
      if (!homeBoard || pathname !== '/' || !moves) {
        navigate(`/opening/${encodeURIComponent(fen)}`);
        return;
      }
      trackEvent('board_open', { from });
      recordRecentOpening({ fen, name, eco, moves });
      navigate(
        {
          pathname,
          search,
          hash: encodeLine({
            sans: sansFromMoves(moves),
            side: side ?? sideFor(name, family_id),
          }),
        },
        { state: { chosen: true } }
      );
    },
    [navigate, pathname, search]
  );
}
