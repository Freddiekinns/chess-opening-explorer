import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { openingPath, sansFromMoves, sideFor, type Side } from '../lib/boardLine';
import { homeBoard } from '../lib/homeSwitch';
import type { LineState } from './useBoardLine';

export interface OpenableOpening {
  fen: string;
  name?: string;
  eco?: string;
  moves?: string;
  family_id?: string | null;
}

/** Where an opening was chosen; reported, with nothing about which. */
export type OpenedFrom =
  'pick' | 'other' | 'parent' | 'card' | 'search' | 'surprise' | 'repertoire';

/**
 * Opens an opening's page. The board's page is told what the caller already
 * knows, the moves and the side to see them from, so it can draw at once.
 */
export function useOpenOpening() {
  const navigate = useNavigate();
  return useCallback(
    (opening: OpenableOpening, from: OpenedFrom, side?: Side) => {
      const { fen, name = '', moves, family_id } = opening;
      if (!homeBoard) {
        navigate(openingPath(fen));
        return;
      }
      trackEvent('board_open', { from });
      const state: LineState = {
        chosen: true,
        side: side ?? (name ? sideFor(name, family_id) : undefined),
        ...(moves && { line: sansFromMoves(moves) }),
      };
      navigate(openingPath(fen), { state });
    },
    [navigate]
  );
}
