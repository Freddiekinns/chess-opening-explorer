import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import MobileDataSurface from '../MobileDataSurface';
import type { ExplorerQuery } from '../../../../hooks/useExplorerResult';
import type { TreeContext, TreeNode, AncestorNode } from '../../../../hooks/useOpeningTree';
import type { ExplorerResult } from '../../../../lib/lichessExplorer';
import { trackEvent } from '../../../../lib/analytics';

vi.mock('../../../../lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

const FEN = 'rnbqkb1r/ppp1pppp/8/3N4/8/8/PPPP1PPP/R1BQKBNR b KQkq - 0 4';

const SNAPSHOT = {
  games_analyzed: 54321,
  white_win_rate: 0.5,
  black_win_rate: 0.45,
  draw_rate: 0.05,
  avg_rating: 2016,
  analysis_date: '2025-07-15',
};

function makeNode(overrides: Partial<TreeNode> = {}): TreeNode {
  return {
    fen: 'fen-test',
    name: 'Test Opening',
    eco: 'B02',
    move: '4. Nxd5',
    moves: '1. e4 Nf6 2. Nc3 d5 3. exd5 Nxd5 4. Nxd5',
    descendantCount: 10,
    gamesPlayed: 1000,
    hasChildren: false,
    ...overrides,
  };
}

function makeAncestor(overrides: Partial<AncestorNode> = {}): AncestorNode {
  return { ...makeNode(), siblings: [], ...overrides };
}

function makeTree(): TreeContext {
  return {
    current: makeNode({ fen: FEN, name: 'Alekhine: Scandinavian, Exchange, 4.Nxd5' }),
    ancestors: [
      makeAncestor({ fen: 'fen-a1', name: "King's Pawn Game", move: '1. e4' }),
      makeAncestor({ fen: 'fen-a2', name: 'Alekhine Defense', move: '1...Nf6' }),
      makeAncestor({ fen: 'fen-a3', name: 'Alekhine: Scandinavian, Exchange', move: '3. exd5' }),
    ],
    children: [
      makeNode({
        fen: 'fen-child',
        name: 'Exchange, 4...Qxd5',
        move: '4...Qxd5',
        gamesPlayed: 900,
      }),
    ],
    siblings: [
      makeNode({ fen: 'fen-sib', name: 'Exchange, 4.Bc4', move: '4. Bc4', gamesPlayed: 400 }),
    ],
  };
}

function explorerResult(overrides: Partial<ExplorerResult> = {}): ExplorerResult {
  return {
    totalGames: 1000,
    white: 420,
    draws: 60,
    black: 520,
    moves: [],
    topGames: [],
    averageRating: 1604,
    ...overrides,
  };
}

function query(overrides: Partial<ExplorerQuery> = {}): ExplorerQuery {
  return { result: null, loading: false, failed: false, ...overrides };
}

function renderSurface(props: Partial<React.ComponentProps<typeof MobileDataSurface>> = {}) {
  const defaults: React.ComponentProps<typeof MobileDataSurface> = {
    fen: FEN,
    band: '1400',
    onBandChange: vi.fn(),
    popularityStats: SNAPSHOT,
    explorer: query({ result: explorerResult() }),
    parentExplorer: null,
    treeData: makeTree(),
  };
  const merged = { ...defaults, ...props };
  return {
    onBandChange: merged.onBandChange,
    ...render(
      <MemoryRouter>
        <MobileDataSurface {...merged} />
      </MemoryRouter>
    ),
  };
}

describe('MobileDataSurface', () => {
  test('tags a Next moves row the plans name, and no alternatives row', () => {
    renderSurface({
      planned: new Map([
        ['Qxd5', 'black'],
        ['Bc4', 'white'],
      ]),
    });
    expect(screen.getByText("In Black's plan")).toBeInTheDocument();
    expect(screen.queryByText("In White's plan")).toBeNull();
  });

  test('a row the plans do not name carries no tag', () => {
    renderSurface({ planned: new Map([['Nf3', 'white']]) });
    expect(screen.queryByText(/plan$/)).toBeNull();
  });

  test('renders live level stats scoped and sourced to the active level', () => {
    renderSurface();
    expect(screen.getByRole('heading', { name: 'Opening explorer' })).toBeInTheDocument();
    expect(screen.getByText('Lichess · 1400–1800')).toBeInTheDocument();
    expect(screen.getByText('Games · 1400–1800')).toBeInTheDocument();
    expect(screen.getByText('1k')).toBeInTheDocument();
    expect(screen.getByText('Average Elo')).toBeInTheDocument();
    expect(screen.getByText('1,604')).toBeInTheDocument();
    expect(screen.getByText('White 42%')).toBeInTheDocument();
    expect(screen.getByText('Draws 6%')).toBeInTheDocument();
    expect(screen.getByText('Black 52%')).toBeInTheDocument();
  });

  /* live=false (the fetch failed) with no snapshot behind it satisfied neither
     the stats branch nor tooFewGames, so the block fell through to the loading
     placeholder and sat there for good. Desktop's WinRatePanel returns null in
     the same state; mobile still has the book to draw, so it says so instead. */
  test('says live data is unavailable rather than loading forever', () => {
    renderSurface({ explorer: query({ failed: true }), popularityStats: null });

    expect(screen.queryByText('Loading Lichess data…')).not.toBeInTheDocument();
    expect(screen.getByText(/no saved snapshot for this position/i)).toBeInTheDocument();
  });

  test('level pills call onBandChange', async () => {
    const user = userEvent.setup();
    const { onBandChange } = renderSurface();
    await user.click(screen.getByRole('button', { name: 'Masters' }));
    expect(onBandChange).toHaveBeenCalledWith('masters');
  });

  test('falls back to the snapshot with a note when the live fetch fails', () => {
    renderSurface({ explorer: query({ failed: true }) });
    expect(screen.getByText('Total games')).toBeInTheDocument();
    expect(screen.getByText('54.3k')).toBeInTheDocument();
    expect(screen.getByText(/showing a saved snapshot/)).toBeInTheDocument();
    expect(screen.getByText('Saved snapshot · updated 2025-07-15')).toBeInTheDocument();
  });

  test('the snapshot source line dates the Lichess games it covers', () => {
    renderSurface({
      explorer: query({ failed: true }),
      popularityStats: { ...SNAPSHOT, window: { since: '2026-07', until: '2026-09' } },
    });
    expect(screen.getByText('Lichess games, Jul–Sep 2026')).toBeInTheDocument();
  });

  test('says so when the level has too few games for reliable numbers', () => {
    renderSurface({ explorer: query({ result: explorerResult({ totalGames: 40 }) }) });
    expect(screen.getByText(/Not enough games at this level/)).toBeInTheDocument();
  });

  test('shows a loading state before the first live result', () => {
    renderSurface({ explorer: query({ loading: true }) });
    expect(screen.getByText('Loading Lichess data…')).toBeInTheDocument();
  });

  test('alternatives are closed by default, keep their rows hidden in the DOM, and toggle', async () => {
    renderSurface();
    const toggle = screen.getByRole('button', { name: 'Instead of 4.Nxd5 · 1 other move' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const region = document.getElementById(toggle.getAttribute('aria-controls') as string);
    expect(region).toHaveAttribute('hidden');
    expect(region?.querySelector('a[href="/opening/fen-sib"]')).not.toBeNull();
    expect(screen.queryByRole('link', { name: /4\.Bc4/ })).toBeNull();

    await userEvent.click(toggle);
    expect(screen.getByRole('link', { name: /4\.Bc4/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hide alternatives' }));
    expect(screen.queryByRole('link', { name: /4\.Bc4/ })).toBeNull();
  });

  test('renders continuations and anchored alternatives with book rows as links', async () => {
    renderSurface();
    await userEvent.click(screen.getByRole('button', { name: /^Instead of 4\.Nxd5/ }));
    expect(screen.getByText('Next moves')).toBeInTheDocument();
    expect(screen.getByText('Most popular at 1400–1800')).toBeInTheDocument();
    expect(screen.getByText('Instead of 4.Nxd5')).toBeInTheDocument();
    expect(screen.getByText('Most popular alternatives at 1400–1800')).toBeInTheDocument();

    const contLink = screen.getByRole('link', { name: /4\.\.\.Qxd5/ });
    expect(contLink).toHaveAttribute('href', `/opening/${encodeURIComponent('fen-child')}`);
    expect(screen.getByRole('link', { name: /4\.Bc4/ })).toBeInTheDocument();
  });

  test('marks popular unnamed explorer moves as off-book', () => {
    renderSurface({
      explorer: query({
        result: explorerResult({
          moves: [
            { san: 'Qxd5', games: 800, whitePct: 42, drawPct: 6, blackPct: 52 },
            { san: 'e6', games: 200, whitePct: 48, drawPct: 5, blackPct: 47 },
          ],
        }),
      }),
    });
    expect(screen.getByText('off-book')).toBeInTheDocument();
  });

  test('labels the two percentages, which the colour alone cannot explain', () => {
    renderSurface({
      explorer: query({
        result: explorerResult({
          moves: [{ san: 'Qxd5', games: 800, whitePct: 42, drawPct: 6, blackPct: 52 }],
        }),
      }),
    });
    expect(screen.getAllByText('White wins').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Black wins').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('link', { name: /4\.\.\.Qxd5.*white wins 42%.*black wins 52%/i })
    ).toBeInTheDocument();
  });

  test('breadcrumb collapses to one line and expands into ancestor links', async () => {
    const user = userEvent.setup();
    renderSurface();

    const closed = screen.getByRole('button', { name: 'Show opening hierarchy' });
    const row = closed.parentElement as HTMLElement;
    expect(row).toHaveTextContent("King's Pawn Game");
    expect(row).toHaveTextContent('4.Nxd5');
    // Middle crumbs collapse behind an ellipsis
    expect(row).toHaveTextContent('…');

    await user.click(closed);
    expect(screen.getByRole('link', { name: 'Alekhine Defense' })).toBeInTheDocument();
    expect(screen.getByText('Alekhine: Scandinavian, Exchange, 4.Nxd5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Collapse opening hierarchy' }));
    expect(screen.getByRole('button', { name: 'Show opening hierarchy' })).toBeInTheDocument();
  });

  // Googlebot renders as a phone and never taps the toggle, so the crumbs the
  // collapsed row shows must already be links: before this, every page's
  // rendered DOM had no link up the tree.
  test('collapsed breadcrumb links the crumbs it shows, without expanding', async () => {
    const user = userEvent.setup();
    renderSurface();
    vi.mocked(trackEvent).mockClear();

    expect(screen.getByRole('link', { name: "King's Pawn Game" })).toHaveAttribute(
      'href',
      '/opening/fen-a1'
    );
    expect(screen.getByRole('link', { name: 'Alekhine: Scandinavian, Exchange' })).toHaveAttribute(
      'href',
      '/opening/fen-a3'
    );
    // The middle crumb stays behind the ellipsis until expanded
    expect(screen.queryByRole('link', { name: 'Alekhine Defense' })).toBeNull();

    await user.click(screen.getByRole('link', { name: "King's Pawn Game" }));
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['opening_nav', { via: 'breadcrumb' }]]);
  });

  test('names the payload of the move reveal', () => {
    const tree = makeTree();
    tree.children = [
      makeNode({ fen: 'c1', name: 'A', move: '4...a', gamesPlayed: 900 }),
      makeNode({ fen: 'c2', name: 'B', move: '4...b', gamesPlayed: 800 }),
      makeNode({ fen: 'c3', name: 'C', move: '4...c', gamesPlayed: 700 }),
      makeNode({ fen: 'c4', name: 'D', move: '4...d', gamesPlayed: 600 }),
      makeNode({ fen: 'c5', name: 'E', move: '4...e', gamesPlayed: 500 }),
    ];
    renderSurface({ treeData: tree });
    expect(screen.getByRole('button', { name: 'Show 2 more moves' })).toBeInTheDocument();
  });

  test('renders nothing without stats or book data', () => {
    const { container } = renderSurface({
      popularityStats: null,
      band: null,
      explorer: query(),
      treeData: null,
    });
    expect(container.firstChild).toBeNull();
  });

  test('reports which link a visitor followed to another opening', async () => {
    const user = userEvent.setup();
    renderSurface();
    vi.mocked(trackEvent).mockClear();

    await user.click(screen.getByRole('link', { name: /4\.\.\.Qxd5/ }));
    await user.click(screen.getByRole('button', { name: 'Show opening hierarchy' }));
    await user.click(screen.getByRole('link', { name: 'Alekhine Defense' }));

    expect(vi.mocked(trackEvent).mock.calls).toEqual([
      ['opening_nav', { via: 'explorer' }],
      ['opening_nav', { via: 'breadcrumb' }],
    ]);
  });
});
