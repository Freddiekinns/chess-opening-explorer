import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { PlansWithDiagram } from '../PlansWithDiagram';

type BoardOptions = {
  arrows?: { startSquare: string; endSquare: string; color: string }[];
  squareStyles?: Record<string, unknown>;
};
let lastOptions: BoardOptions | undefined;
vi.mock('react-chessboard', () => ({
  Chessboard: ({ options }: { options: BoardOptions }) => {
    lastOptions = options;
    return <div data-testid="diagram-board" />;
  },
}));

const GIUOCO = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5';
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'];
const PLANS = ['White: the Italian maneuver Nbd2-f1-g3', 'Black: play Qh7 at once'];

const caption = () => screen.getByRole('figure').querySelector('figcaption')?.textContent;

describe('PlansWithDiagram', () => {
  beforeEach(() => {
    lastOptions = undefined;
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  const renderIt = (props: Partial<React.ComponentProps<typeof PlansWithDiagram>> = {}) =>
    render(
      <PlansWithDiagram fen={GIUOCO} moves={MOVES} plans={PLANS} variant="desktop" {...props} />
    );

  test('references that pass the check are buttons; ones that fail are text', () => {
    renderIt();
    expect(screen.getByRole('button', { name: 'Nbd2-f1-g3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Qh7' })).toBeNull();
    expect(screen.getByText(/Qh7/)).toBeInTheDocument();
  });

  test('at rest the desktop caption names the position; the hint beside the heading invites a pick', () => {
    renderIt({ heading: <h2>Common plans</h2> });
    expect(caption()).toBe('Position after 5.d3');
    expect(
      screen.getByText('Select an underlined move or square to see it on the board')
    ).toBeInTheDocument();
    expect(lastOptions?.arrows ?? []).toEqual([]);
  });

  test('at rest the phone caption names the position and invites a tap', () => {
    renderIt({ variant: 'mobile' });
    expect(caption()).toBe('Position after 5.d3. Tap an underlined move or square to see it here.');
  });

  test('a hover still waiting when the position changes draws nothing on the new one', () => {
    const { rerender } = renderIt();
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Nbd2-f1-g3' }));
    // Same plans on the next page (a transposition), so the stale id still resolves.
    rerender(
      <PlansWithDiagram
        fen={GIUOCO.replace(' 0 5', ' 0 6')}
        moves={MOVES}
        plans={PLANS}
        variant="desktop"
      />
    );
    act(() => vi.advanceTimersByTime(250));
    expect(caption()).toMatch(/^Position after/);
    expect(lastOptions?.arrows ?? []).toEqual([]);
  });

  test('hovering previews only after a 200ms pause', () => {
    renderIt();
    const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
    fireEvent.mouseEnter(ref);
    act(() => vi.advanceTimersByTime(150));
    expect(caption()).toMatch(/^Position after/);
    act(() => vi.advanceTimersByTime(60));
    expect(caption()).toBe('Knight from b1 to d2, then f1, then g3');
    expect(lastOptions?.arrows).toHaveLength(3);
    fireEvent.mouseLeave(ref);
    expect(caption()).toMatch(/^Position after/);
  });

  test('leaving before the pause shows nothing', () => {
    renderIt();
    const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
    fireEvent.mouseEnter(ref);
    act(() => vi.advanceTimersByTime(100));
    fireEvent.mouseLeave(ref);
    act(() => vi.advanceTimersByTime(300));
    expect(caption()).toMatch(/^Position after/);
  });

  test('click pins the reference, and a second click clears it', () => {
    renderIt();
    const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
    fireEvent.click(ref);
    expect(ref).toHaveAttribute('aria-pressed', 'true');
    expect(caption()).toBe('Knight from b1 to d2, then f1, then g3');
    expect(lastOptions?.arrows?.map((a) => [a.startSquare, a.endSquare])).toEqual([
      ['b1', 'd2'],
      ['d2', 'f1'],
      ['f1', 'g3'],
    ]);
    fireEvent.click(ref);
    expect(ref).toHaveAttribute('aria-pressed', 'false');
    expect(caption()).toMatch(/^Position after/);
  });

  test('Clear shows only while a reference is pinned, and unpins it', () => {
    renderIt();
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
    fireEvent.click(ref);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(ref).toHaveAttribute('aria-pressed', 'false');
    expect(caption()).toMatch(/^Position after/);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });

  test('Escape clears a pinned reference', () => {
    renderIt();
    const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
    fireEvent.click(ref);
    fireEvent.keyDown(ref, { key: 'Escape' });
    expect(ref).toHaveAttribute('aria-pressed', 'false');
    expect(caption()).toMatch(/^Position after/);
  });

  // Nothing on the board shows the castling the rook waits for, so its arrow is
  // drawn fainter than one that can be played now.
  test('a reference only possible later, with no earlier move drawn, is drawn fainter', () => {
    const SCOTCH_GAMBIT = 'r1bqkbnr/pppp1ppp/2n5/8/2BpP3/5N2/PPP2PPP/RNBQK2R b KQkq - 1 4';
    renderIt({
      fen: SCOTCH_GAMBIT,
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4'],
      plans: ['White: castle quickly and use the f-rook against f7.'],
    });
    fireEvent.click(screen.getByRole('button', { name: 'Castle' }));
    expect(lastOptions?.arrows?.[0].color).toBe('#9bb26a');
    fireEvent.click(screen.getByRole('button', { name: 'f-rook' }));
    expect(lastOptions?.arrows?.map((a) => [a.startSquare, a.endSquare, a.color])).toEqual([
      ['h1', 'f1', '#9bb26ab3'],
    ]);
  });

  test('focus previews at once, like hover', () => {
    renderIt();
    fireEvent.focus(screen.getByRole('button', { name: 'Nbd2-f1-g3' }));
    expect(caption()).toBe('Knight from b1 to d2, then f1, then g3');
  });

  test('not interactive: plain text and no invitation', () => {
    renderIt({ interactive: false });
    expect(screen.queryByRole('button', { name: 'Nbd2-f1-g3' })).toBeNull();
    expect(caption()).toBe('Position after 5.d3');
  });

  describe('mobile', () => {
    const NO_REFS = ['White: develop the pieces', 'Black: play Qh7 at once'];

    // One board above the plans that stays in view while they scroll: a tap
    // redraws it and moves nothing else, so the page never jumps.
    test('one board sits above the plans from the start, inviting a tap', () => {
      renderIt({ variant: 'mobile' });
      const figure = screen.getByRole('figure');
      expect(figure.className).toMatch(/mobileDiagram/);
      expect(caption()).toMatch(/Tap an underlined move or square/);
      expect(lastOptions?.arrows).toEqual([]);
    });

    // The tapped words can scroll under the sticky board, so the caption repeats them.
    test('a tap draws on that same board, captioned with the words tapped and the description', () => {
      renderIt({ variant: 'mobile' });
      const figure = screen.getByRole('figure');
      const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
      fireEvent.click(ref);
      expect(ref).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('figure')).toBe(figure);
      expect(caption()).toBe('Nbd2-f1-g3: Knight from b1 to d2, then f1, then g3');
      expect(lastOptions?.arrows).toHaveLength(3);
    });

    test('tapping a reference in another plan moves the drawing, not the board', () => {
      renderIt({ variant: 'mobile', plans: ['White: Nbd2-f1-g3', 'Black: ...Nf6 and ...d6'] });
      const figure = screen.getByRole('figure');
      fireEvent.click(screen.getByRole('button', { name: 'Nbd2-f1-g3' }));
      fireEvent.click(screen.getByRole('button', { name: '...d6' }));
      expect(screen.getAllByRole('figure')).toEqual([figure]);
      expect(screen.getByRole('button', { name: 'Nbd2-f1-g3' })).toHaveAttribute(
        'aria-pressed',
        'false'
      );
      expect(caption()).toBe('...d6: Black pawn from d7 to d6');
    });

    test('tapping the same reference again clears the drawing and keeps the board', () => {
      renderIt({ variant: 'mobile' });
      const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
      fireEvent.click(ref);
      fireEvent.click(ref);
      expect(ref).toHaveAttribute('aria-pressed', 'false');
      expect(lastOptions?.arrows).toEqual([]);
      expect(screen.getByRole('figure')).toBeInTheDocument();
    });

    test('Clear shows while a reference is pinned, as on desktop', () => {
      renderIt({ variant: 'mobile' });
      expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
      const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
      fireEvent.click(ref);
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(ref).toHaveAttribute('aria-pressed', 'false');
    });

    test('focus and hover change nothing: only the click does', () => {
      renderIt({ variant: 'mobile' });
      const ref = screen.getByRole('button', { name: 'Nbd2-f1-g3' });
      fireEvent.mouseEnter(ref);
      fireEvent.focus(ref);
      act(() => vi.advanceTimersByTime(500));
      expect(lastOptions?.arrows).toEqual([]);
    });

    test('a page with no references keeps the static diagram, captioned with the position', () => {
      renderIt({ variant: 'mobile', plans: NO_REFS.slice(0, 1) });
      expect(caption()).toBe('Position after 5.d3');
    });

    test('not interactive: plain text, the static diagram and no boards', () => {
      renderIt({ variant: 'mobile', interactive: false });
      expect(screen.queryByRole('button', { name: 'Nbd2-f1-g3' })).toBeNull();
      expect(caption()).toBe('Position after 5.d3');
    });
  });
});
