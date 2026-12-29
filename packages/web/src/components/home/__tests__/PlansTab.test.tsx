import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { PlanReference } from '../../../lib/planReferences';
import PlansTab from '../PlansTab';

const GIUOCO = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5';
const PLANS = ['White: the Italian maneuver Nbd2-f1-g3', 'Black: play Qh7 at once'];
const ROUTE = 'Knight from b1 to d2, then f1, then g3';

const onReference = vi.fn<(reference: PlanReference | null) => void>();
const onReadable = vi.fn();
/** What the page's board has been told to draw. */
const drawn = () => onReference.mock.lastCall?.[0]?.description ?? null;
const tab = (props: Partial<React.ComponentProps<typeof PlansTab>> = {}) => (
  <PlansTab
    fen={GIUOCO}
    plans={PLANS}
    phone={false}
    onReference={onReference}
    onReadable={onReadable}
    {...props}
  />
);
const route = () => screen.getByRole('button', { name: 'Nbd2-f1-g3' });

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('the plans', () => {
  test('references that pass the check are buttons; ones that fail are text', () => {
    render(tab());
    expect(route()).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Qh7' })).toBeNull();
    expect(screen.getByText(/Qh7/)).toBeInTheDocument();
    expect(onReadable).toHaveBeenLastCalledWith(true);
  });

  test('invite a click only when there is something to click', () => {
    const { rerender } = render(tab());
    expect(screen.getByText(/Click an underlined move/)).toBeInTheDocument();
    rerender(tab({ plans: ['White: develop the pieces'] }));
    expect(screen.queryByText(/Click an underlined move/)).toBeNull();
    expect(onReadable).toHaveBeenLastCalledWith(false);
  });

  test('hovering previews only after a 200ms pause', () => {
    render(tab());
    fireEvent.mouseEnter(route());
    act(() => vi.advanceTimersByTime(150));
    expect(drawn()).toBeNull();
    act(() => vi.advanceTimersByTime(60));
    expect(drawn()).toBe(ROUTE);
    fireEvent.mouseLeave(route());
    expect(drawn()).toBeNull();
  });

  test('a hover still waiting when the position changes draws nothing on the new one', () => {
    const { rerender } = render(tab());
    fireEvent.mouseEnter(route());
    // Same plans on the next page (a transposition), so the stale id still resolves.
    rerender(tab({ fen: GIUOCO.replace(' 0 5', ' 0 6') }));
    act(() => vi.advanceTimersByTime(250));
    expect(drawn()).toBeNull();
  });

  test('focus previews at once', () => {
    render(tab());
    fireEvent.focus(route());
    expect(drawn()).toBe(ROUTE);
  });

  test('click pins the reference; a second click, or Escape, clears it', () => {
    render(tab());
    fireEvent.click(route());
    expect(route()).toHaveAttribute('aria-pressed', 'true');
    expect(drawn()).toBe(ROUTE);
    fireEvent.click(route());
    expect(route()).toHaveAttribute('aria-pressed', 'false');
    expect(drawn()).toBeNull();
    fireEvent.click(route());
    fireEvent.keyDown(route(), { key: 'Escape' });
    expect(drawn()).toBeNull();
  });

  test('leaving takes the drawing off the board', () => {
    const { unmount } = render(tab());
    fireEvent.click(route());
    unmount();
    expect(onReference).toHaveBeenLastCalledWith(null);
  });

  test('on a phone only a tap changes the board', () => {
    render(tab({ phone: true, plans: ['White: Nbd2-f1-g3', 'Black: ...Nf6 and ...d6'] }));
    fireEvent.mouseEnter(route());
    fireEvent.focus(route());
    act(() => vi.advanceTimersByTime(500));
    expect(drawn()).toBeNull();
    fireEvent.click(route());
    expect(drawn()).toBe(ROUTE);
    fireEvent.click(screen.getByRole('button', { name: '...d6' }));
    expect(route()).toHaveAttribute('aria-pressed', 'false');
    expect(drawn()).toBe('Black pawn from d7 to d6');
  });
});
