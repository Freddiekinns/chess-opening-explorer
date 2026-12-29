import { useCallback, useEffect, useState } from 'react';
import { fetchExplorer, rankNotableGames, type ExplorerTopGame } from '../lib/lichessExplorer';

const RANKED_CAP = 8;

interface MasterGamesAnswer {
  fen: string;
  games: ExplorerTopGame[];
  /** Lichess couldn't be asked, which is not the same as there being none. */
  failed: boolean;
}

/** The games for one position, null until they are here: never the last one's. */
export function useMasterGames(fen: string, wanted: boolean) {
  const [answer, setAnswer] = useState<MasterGamesAnswer | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!wanted || !fen) return;
    let alive = true;
    (async () => {
      let games: ExplorerTopGame[] = [];
      let failed = false;
      try {
        const masters = await fetchExplorer(fen, 'masters');
        games = rankNotableGames(masters.topGames, RANKED_CAP);
      } catch {
        // Band failures are already beaconed by useExplorerQuery.
        failed = true;
      }
      if (alive) setAnswer({ fen, games, failed });
    })();
    return () => {
      alive = false;
    };
  }, [wanted, fen, tries]);
  const retry = useCallback(() => {
    setAnswer(null);
    setTries((n) => n + 1);
  }, []);
  return { answer: answer?.fen === fen ? answer : null, retry };
}
