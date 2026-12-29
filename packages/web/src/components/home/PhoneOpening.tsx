import React, { Suspense, useEffect, useRef, useState } from 'react';
import { CommonPlans } from '../detail/CommonPlans';
import { useSettled } from '../../hooks/useSettled';
import { trackEvent } from '../../lib/analytics';
import { numbered, sansFromMoves } from '../../lib/boardLine';
import type { BoardOpening } from '../../lib/boardPosition';
import type { BandId } from '../../lib/lichessExplorer';
import type { PlanReference } from '../../lib/planReferences';
import { ExplorerBoard } from './ExplorerBoard';
import { OpeningMoves, type OpeningMovesProps } from './OpeningMoves';
import { MasterGames, PlansTab, Shelf, SHELF_FIRST } from './openingTabs';
import { SearchLinks } from './SearchLinks';
import { Overview } from './Overview';
import { Results } from './Results';
import styles from './PhoneOpening.module.css';

const NAMES: Record<string, string> = {
  overview: 'Overview',
  moves: 'Moves',
  plans: 'Plans',
  videos: 'Videos',
  studies: 'Studies',
  masters: 'Masters',
};

/** Room for the bar itself, and a little above the heading under it. */
const BAR = 48;

interface JumpBarProps {
  sections: string[];
  body: React.RefObject<HTMLElement | null>;
  board: React.RefObject<HTMLElement | null>;
}

/** Once the board has scrolled away, the way back to it and to every section
 *  takes the top bar's place (TopBar.module.css hides that). */
const JumpBar: React.FC<JumpBarProps> = ({ sections, body, board }) => {
  const [at, setAt] = useState<string | null>(null);
  // Known only once Lichess has answered, further down the page.
  const [masters, setMasters] = useState(false);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const look = () => {
      const boardEnd = board.current?.getBoundingClientRect().bottom ?? Infinity;
      if (boardEnd > BAR) return setAt(null);
      const found = [...(body.current?.querySelectorAll<HTMLElement>('[data-section]') ?? [])];
      const passed = found.filter((el) => el.getBoundingClientRect().top <= BAR + 24);
      const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setMasters(found.some((el) => el.dataset.section === 'masters'));
      setAt((last ? found : passed).pop()?.dataset.section ?? 'board');
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    // Sections fill in while the page is still, which moves the one in view.
    const grown = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(look);
    if (body.current) grown?.observe(body.current);
    return () => {
      grown?.disconnect();
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
  }, [body, board]);
  const up = at !== null;
  useEffect(() => {
    document.body.toggleAttribute('data-jump-bar', up);
    return () => document.body.removeAttribute('data-jump-bar');
  }, [up]);

  // The bar is a little wider than a small phone.
  useEffect(() => {
    const here = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (!here || !bar.current) return;
    bar.current.scrollLeft = here.offsetLeft - (bar.current.clientWidth - here.offsetWidth) / 2;
  }, [at, masters]);

  const jump = (section: string) => {
    const to = body.current?.querySelector(`[data-section="${section}"]`);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: to ? to.getBoundingClientRect().top + window.scrollY - BAR : 0,
      behavior: still ? 'auto' : 'smooth',
    });
  };
  return (
    <nav
      ref={bar}
      className={`${styles.jump} ${up ? styles.jumpUp : ''}`}
      aria-label="On this page"
    >
      {['board', ...sections, ...(masters ? ['masters'] : [])].map((section) => (
        <button
          key={section}
          type="button"
          aria-current={section === at ? 'location' : undefined}
          onClick={() => {
            trackEvent('board_tab', { tab: section });
            jump(section);
          }}
        >
          {NAMES[section] ?? 'Board'}
        </button>
      ))}
    </nav>
  );
};

/** The plans, with a board of their own that stays while they scroll past it:
 *  the page's is out of sight by the time anyone reads them. */
const PhonePlans: React.FC<{ opening: BoardOpening; side: 'white' | 'black' }> = (props) => {
  const { opening, side } = props;
  const [plan, setPlan] = useState<PlanReference | null>(null);
  const [readable, setReadable] = useState(false);
  // Reading them for moves is work a phone would feel, so they are words first.
  const [readFor, setReadFor] = useState<string | null>(null);
  const settled = useSettled(opening.fen);
  useEffect(() => {
    if (settled !== opening.fen) return;
    let live = true;
    PlansTab.preload()
      .then(() => import('../../lib/readPlans'))
      .then(({ readPlansAhead }) =>
        readPlansAhead(opening.fen, opening.common_plans, () => live && setReadFor(opening.fen))
      )
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [settled, opening]);
  const words = <CommonPlans plans={opening.common_plans} layout="plain" />;
  const moves = sansFromMoves(opening.moves);
  return (
    <>
      <div className={styles.planBoard}>
        <div inert>
          <ExplorerBoard
            fen={opening.fen}
            side={side}
            arrows={[]}
            legal={() => []}
            onMove={() => {}}
            plan={plan}
          />
        </div>
        <p aria-live="polite">
          {plan
            ? plan.description
            : `Position after ${numbered(moves.length - 1, moves[moves.length - 1])}. ${
                readable ? 'Tap an underlined move or square.' : ''
              }`}
        </p>
      </div>
      {readFor === opening.fen ? (
        <Suspense fallback={words}>
          <PlansTab
            fen={opening.fen}
            plans={opening.common_plans}
            phone
            onReference={setPlan}
            onReadable={setReadable}
          />
        </Suspense>
      ) : (
        words
      )}
    </>
  );
};

interface PhoneOpeningProps extends OpeningMovesProps {
  band: BandId;
  onBandChange: (band: BandId) => void;
  side: 'white' | 'black';
  board: React.RefObject<HTMLElement | null>;
}

/**
 * Everything about an opening, under the board, in the order a learner needs it:
 * what it is, how it scores, what comes next, then what to do in it and where to
 * learn more. One page to scroll, with nothing pinned but the way around it.
 */
export const PhoneOpening: React.FC<PhoneOpeningProps> = (props) => {
  const { opening, here, band, onBandChange, side, board, ...moves } = props;
  const body = useRef<HTMLDivElement>(null);
  const settled = useSettled(opening.fen);
  const shelfFen = settled === opening.fen ? opening.fen : null;
  const loading = (
    <p className={styles.note} role="status">
      Loading…
    </p>
  );
  const sections = Object.keys(NAMES).filter(
    (name) =>
      name !== 'masters' &&
      (name !== 'overview' || opening.description) &&
      (name !== 'plans' || opening.common_plans.length > 0)
  );
  return (
    <div ref={body} className={styles.opening} data-testid="opening-panel">
      <JumpBar sections={sections} body={body} board={board} />
      {opening.description && (
        <section data-section="overview" aria-label="Overview">
          <Overview text={opening.description} />
        </section>
      )}
      <section data-section="moves" aria-label="Moves">
        <Results view={here.view} band={band} onBandChange={onBandChange} />
        <OpeningMoves {...moves} opening={opening} here={here} />
      </section>
      {opening.common_plans.length > 0 && (
        <section data-section="plans" className={styles.part} tabIndex={-1}>
          <h2>Common plans</h2>
          <PhonePlans key={opening.fen} opening={opening} side={side} />
        </section>
      )}
      {(['videos', 'studies'] as const).map((kind) => (
        <section key={kind} data-section={kind} className={styles.part}>
          <Suspense fallback={loading}>
            <Shelf fen={shelfFen} name={opening.name} kind={kind} first={SHELF_FIRST} heading />
          </Suspense>
        </section>
      ))}
      <Suspense fallback={null}>
        {shelfFen && (
          <div className={styles.masters}>
            <MasterGames key={shelfFen} fen={shelfFen} section />
          </div>
        )}
      </Suspense>
      <SearchLinks fen={shelfFen} name={opening.name} />
    </div>
  );
};
