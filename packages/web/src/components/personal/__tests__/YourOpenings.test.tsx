import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import type { DashboardData, OpeningAgg } from '../personalStatsLib';
import { YourOpenings, type YourOpeningsProps } from '../YourOpenings';

const row = (
  name: string,
  moves: string,
  family_id: string | undefined,
  games: number,
  win: number,
  draw: number,
  loss: number
): OpeningAgg => ({
  fen: `fen ${name}`,
  name,
  eco: 'B00',
  moves,
  family_id,
  games,
  win,
  draw,
  loss,
});

const SICILIAN = row('Sicilian Defense', '1. e4 c5', 'sicilian', 4, 2, 1, 1);
const NAJDORF = row(
  'Sicilian Defense: Najdorf Variation',
  '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6',
  'sicilian',
  3,
  1,
  0,
  2
);
const RUY = row('Ruy Lopez', '1. e4 e5 2. Nf3 Nc6 3. Bb5', 'ruy-lopez', 1, 1, 0, 0);
const RUY_A6 = row('Ruy Lopez: 3...a6', '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6', 'ruy-lopez', 1, 0, 1, 0);
const VIENNA = row('Vienna Game', '1. e4 e5 2. Nc3', 'vienna', 1, 1, 0, 0);
const BIRD = row('Bird Opening', '1. f4', 'bird', 1, 0, 0, 1);

const dashboardOf = (asWhite: OpeningAgg[]): DashboardData => ({
  totalGames: 11,
  classifiedGames: 11,
  unclassifiedGames: 0,
  whiteGames: asWhite.reduce((s, o) => s + o.games, 0),
  whiteWin: 0,
  whiteDraw: 0,
  whiteLoss: 0,
  blackGames: 0,
  blackWin: 0,
  blackDraw: 0,
  blackLoss: 0,
  asWhite,
  asBlack: [],
  whiteTree: {},
  blackTree: {},
});

const families = {
  sicilian: { id: 'sicilian', display_name: 'Sicilian Defense' },
  'ruy-lopez': { id: 'ruy-lopez', display_name: 'Ruy Lopez' },
  vienna: { id: 'vienna', display_name: 'Vienna Game' },
  bird: { id: 'bird', display_name: 'Bird Opening' },
};

const renderList = (props: Partial<YourOpeningsProps> = {}) => {
  const handlers = {
    onGroup: vi.fn(),
    onSort: vi.fn(),
    onToggle: vi.fn(),
    onPick: vi.fn(),
  };
  render(
    <YourOpenings
      dashboard={dashboardOf([SICILIAN, NAJDORF, RUY, RUY_A6, VIENNA, BIRD])}
      side="white"
      familiesDict={families}
      group="family"
      sort="frequency"
      open={new Set()}
      currentSans={[]}
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

/** Each row says its games in its label: "Sicilian Defense: 7 games, won …". */
const rowsOf = () =>
  within(screen.getByRole('list', { name: 'Your openings' }))
    .getAllByRole('button')
    .filter((b) => / games?, won/.test(b.getAttribute('aria-label') ?? ''));
const gamesIn = (b: HTMLElement) =>
  Number(/: (\d+) games?/.exec(b.getAttribute('aria-label')!)![1]);

describe('YourOpenings', () => {
  it('shows families by default, and their games add up to the side', () => {
    renderList();
    const rows = rowsOf();
    expect(rows.map((b) => b.getAttribute('aria-label')!.split(':')[0])).toEqual([
      'Sicilian Defense',
      'Ruy Lopez',
      'Played once',
    ]);
    expect(rows.reduce((s, b) => s + gamesIn(b), 0)).toBe(11);
  });

  it('gathers two or more families met once into Played once', () => {
    renderList();
    expect(screen.getByText('2 families, one game each')).toBeInTheDocument();
    expect(gamesIn(rowsOf()[2])).toBe(2);
  });

  it('leaves a lone one-game family as a family', () => {
    render(
      <YourOpenings
        dashboard={dashboardOf([SICILIAN, VIENNA])}
        side="white"
        familiesDict={families}
        group="family"
        sort="frequency"
        open={new Set()}
        currentSans={[]}
        onGroup={() => {}}
        onSort={() => {}}
        onToggle={() => {}}
        onPick={() => {}}
      />
    );
    expect(screen.queryByText(/Played once/)).toBeNull();
    expect(screen.getByRole('button', { name: /^Vienna Game: 1 game/ })).toBeInTheDocument();
  });

  it('lists each opening once in the Openings view, adding up to the side', () => {
    renderList({ group: 'variation' });
    const rows = rowsOf();
    expect(rows).toHaveLength(6);
    expect(rows.reduce((s, b) => s + gamesIn(b), 0)).toBe(11);
  });

  it('sorts by the site labels, and puts thin rows after the rest', () => {
    const { onSort } = renderList({ group: 'variation', sort: 'worst' });
    const options = within(screen.getByRole('combobox', { name: 'Sort' })).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Most played',
      'Highest win rate',
      'Lowest win rate',
    ]);
    expect(rowsOf()[0].getAttribute('aria-label')).toMatch(/^Sicilian Defense: Najdorf/);
    expect(
      screen.getByText('Anything with fewer than 3 games comes after the rest.')
    ).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort' }), { target: { value: 'best' } });
    expect(onSort).toHaveBeenCalledWith('best');
  });

  it('opens a family to its start and its lines', () => {
    const { onToggle, onPick } = renderList({ open: new Set(['sicilian', 'ruy-lopez']) });
    fireEvent.click(screen.getByRole('button', { name: /^Sicilian Defense: 7 games/ }));
    expect(onToggle).toHaveBeenCalledWith('sicilian');

    expect(screen.getAllByRole('button', { name: /^Main line/ })).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /^Najdorf Variation/ }));
    expect(onPick).toHaveBeenCalledWith(
      NAJDORF.moves,
      expect.objectContaining({ name: NAJDORF.name, fen: NAJDORF.fen, games: 3, loss: 2 })
    );

    const starts = screen.getAllByRole('button', { name: /Show on the board/ });
    fireEvent.click(starts[0]);
    expect(onPick).toHaveBeenLastCalledWith('1.e4 c5');

    // A name that is only moves is shown as its moves, once.
    expect(screen.getAllByText('1.e4 e5 2.Nf3 Nc6 3.Bb5 a6')).toHaveLength(1);
  });

  it('names families from their id when the names never load', () => {
    renderList({ familiesDict: {} });
    expect(screen.getByRole('button', { name: /^Sicilian: 7 games/ })).toBeInTheDocument();
  });

  it('marks the family the board is in', () => {
    renderList({ currentSans: ['e4', 'c5', 'Nf3'], currentFamily: 'sicilian' });
    expect(screen.getByRole('button', { name: /^Sicilian Defense: 7 games/ })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  it('marks no family when the board’s position is in none of them', () => {
    // 1.e4 e5 is on the way to the Ruy Lopez and the Vienna, but in neither yet;
    // a family whose lines share only 1.e4 must not light up either.
    const pirc = [
      row('Pirc Defense', '1. e4 d6', 'pirc', 2, 2, 0, 0),
      row('Modern Defense', '1. e4 g6', 'pirc', 2, 1, 0, 1),
    ];
    render(
      <YourOpenings
        dashboard={dashboardOf([...pirc, RUY, VIENNA])}
        side="white"
        familiesDict={{ ...families, pirc: { id: 'pirc', display_name: 'Pirc & Modern Defense' } }}
        group="family"
        sort="frequency"
        open={new Set()}
        currentSans={['e4', 'e5']}
        onGroup={() => {}}
        onSort={() => {}}
        onToggle={() => {}}
        onPick={() => {}}
      />
    );
    for (const b of screen.getAllByRole('button', { expanded: false })) {
      expect(b).not.toHaveAttribute('aria-current');
    }
  });
});

describe('YourOpenings lines in a family named for something else', () => {
  it('keeps the opening’s own name when the family does not say it', () => {
    const lines = [
      row('Nimzo-Larsen Attack: Indian Variation', '1. b3 Nf6', 'irregular', 3, 3, 0, 0),
      row('Nimzo-Larsen Attack', '1. b3', 'irregular', 2, 1, 0, 1),
    ];
    render(
      <YourOpenings
        dashboard={dashboardOf(lines)}
        side="white"
        familiesDict={{ irregular: { id: 'irregular', display_name: 'Irregular Openings' } }}
        group="family"
        sort="frequency"
        open={new Set(['irregular'])}
        currentSans={[]}
        onGroup={() => {}}
        onSort={() => {}}
        onToggle={() => {}}
        onPick={() => {}}
      />
    );
    expect(
      screen.getByRole('button', { name: /^Nimzo-Larsen Attack: Indian Variation: 3 games/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Nimzo-Larsen Attack: 2 games/ })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Main line/ })).toBeNull();
  });
});
