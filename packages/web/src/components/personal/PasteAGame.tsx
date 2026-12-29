import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadFullSearchIndex } from '../../lib/searchIndex';
import styles from './PasteAGame.module.css';

// It parses games, so it needs chess.js.
const PGNInputModal = lazy(() =>
  import('../shared/PGNInputModal').then((m) => ({ default: m.PGNInputModal }))
);

/** One game rather than an account's: a line under Analyse, for the few who want it. */
export const PasteAGame: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<Awaited<ReturnType<typeof loadFullSearchIndex>>>([]);
  useEffect(() => {
    if (!open || index.length > 0) return;
    let live = true;
    void loadFullSearchIndex().then((openings) => live && setIndex(openings));
    return () => {
      live = false;
    };
  }, [open, index.length]);

  return (
    <div className={styles.line}>
      Only have one game?{' '}
      <button type="button" onClick={() => setOpen(true)}>
        Paste a game
      </button>{' '}
      to find its opening.
      {open && (
        <Suspense fallback={null}>
          <PGNInputModal
            isOpen={open}
            onClose={() => setOpen(false)}
            onOpeningFound={(fen) => navigate(`/opening/${encodeURIComponent(fen)}`)}
            openingsData={index}
          />
        </Suspense>
      )}
    </div>
  );
};

export default PasteAGame;
