import React, { useRef, useState } from 'react';
import { useInView } from '../../hooks/useInView';
import { useMasterGames } from '../../hooks/useMasterGames';
import { trackEvent } from '../../lib/analytics';
import type { ExplorerTopGame } from '../../lib/lichessExplorer';
import { ShowMore } from '../shared/ShowMore';
import styles from './MasterGames.module.css';

const FIRST = 3;

function resultText(winner: 'white' | 'black' | null): string {
  if (winner === 'white') return '1–0';
  if (winner === 'black') return '0–1';
  return '½–½';
}

const GameList: React.FC<{ games: ExplorerTopGame[] }> = ({ games }) => (
  <ul className={styles.list}>
    {games.map((game) => (
      <li key={game.id}>
        <a
          href={`https://lichess.org/${game.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.game}
          onClick={() => trackEvent('page_action', { what: 'master_game' })}
        >
          <span className={styles.players}>
            {game.white.name} – {game.black.name}
          </span>
          <span className={styles.result}>
            {resultText(game.winner)}
            {game.year ? ` · ${game.year}` : ''}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

interface MasterGamesProps {
  fen: string;
  /** A section of a phone's page, which is left out when there are none. In its
   *  own tab on a computer, someone asked, so it says so. */
  section?: boolean;
}

/** Over-the-board games to play through on Lichess. Asked for only when they
 *  are about to be seen: the source allows 25 requests a minute, for everyone. */
export const MasterGames: React.FC<MasterGamesProps> = ({ fen, section = false }) => {
  const box = useRef<HTMLDivElement>(null);
  const { answer, retry } = useMasterGames(fen, useInView(box));
  const games = answer?.games;
  const [allOf, setAllOf] = useState<string | null>(null);
  const all = allOf === fen;
  if (section && !games?.length) return <div ref={box} className={styles.probe} aria-hidden />;
  return (
    <div ref={box} className={styles.games} data-section={section ? 'masters' : undefined}>
      {section && <h2>Example master games</h2>}
      {!answer || !games ? (
        <p className={styles.note} role="status">
          Loading master games…
        </p>
      ) : answer.failed ? (
        <p className={styles.note}>
          Master games didn&rsquo;t load.{' '}
          <button type="button" onClick={retry}>
            Try again
          </button>
        </p>
      ) : games.length === 0 ? (
        <p className={styles.note}>No master games found for this position.</p>
      ) : (
        <>
          <p className={styles.note}>Over-the-board masters</p>
          <GameList games={all ? games : games.slice(0, FIRST)} />
          {games.length > FIRST && (
            <ShowMore
              all={all}
              more={games.length - FIRST}
              onChange={(next) => setAllOf(next ? fen : null)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default MasterGames;
