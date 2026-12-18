import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Chess } from 'chess.js';
import { LineDepth } from '../LineDepth';
import type { TreeContext } from '../../../hooks/useOpeningTree';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));

// Ruy Lopez: Closed-ish, learned as White.
const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6'];
const fenAfter = (sans: string[]) => {
  const g = new Chess();
  sans.forEach((s) => g.move(s));
  return g.fen();
};
const band = (m: Record<string, number>) => ({
  u1400: {
    totalGames: Object.values(m).reduce((a, b) => a + b, 0),
    moves: Object.entries(m).map(([san, games]) => ({ san, games })),
  },
});

function mockLine() {
  const data = moves.concat('').map((_, i) => ({ fen: `f${i}`, bands: null as unknown }));
  data[5].bands = band({ Nf6: 40, a6: 20, Bc5: 40 });
  data[7].bands = band({ Nf6: 50, d6: 50 });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, json: async () => ({ success: true, data }) }))
  );
}

const berlin = fenAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6']);
const tree = {
  current: {},
  ancestors: [
    {
      fen: fenAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6']),
      name: 'Ruy Lopez: Morphy Defence',
      siblings: [{ fen: berlin, name: 'Ruy Lopez: Berlin Defence' }],
    },
  ],
  siblings: [],
  children: [],
} as unknown as TreeContext;

// A paragraph by its whole text: move labels are their own spans.
const para = (re: RegExp) =>
  screen.getByText((_, el) => el?.tagName === 'P' && re.test(el.textContent ?? ''));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('LineDepth', () => {
  it('says how many opponents at your level reach the line, and where most leave', async () => {
    mockLine();
    render(
      <MemoryRouter>
        <LineDepth moves={moves} name="Ruy Lopez: Closed" band="u1400" tree={tree} />
      </MemoryRouter>
    );
    expect(await screen.findByText('about 1 in 10')).toBeTruthy();
    expect(screen.getByRole('heading').textContent).toBe('How deep to learn this as White');
    expect(
      screen.getByText(
        (_, el) =>
          el?.tagName === 'P' &&
          /^After 2…Nc6, about 1 in 10 Beginner \(under 1400\) opponents play on/.test(
            el.textContent ?? ''
          )
      )
    ).toBeTruthy();
    expect(
      para(/^The commonest move off the line is 3…Nf6 \(40%\), against 20% for 3…a6\./)
    ).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Learn Ruy Lopez: Berlin Defence first →' });
    expect(link.getAttribute('href')).toBe(`/opening/${encodeURIComponent(berlin)}`);
  });

  it('fetches the line once when the page re-renders with an equal moves array', async () => {
    mockLine();
    const view = (m: string[]) => (
      <MemoryRouter>
        <LineDepth moves={m} name="Ruy Lopez: Closed" band="u1400" tree={tree} />
      </MemoryRouter>
    );
    const { rerender } = render(view([...moves]));
    await screen.findByText('about 1 in 10');
    rerender(view([...moves]));
    rerender(view([...moves]));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('rounds rare reaches to one figure', async () => {
    const data = moves.concat('').map((_, i) => ({ fen: `f${i}`, bands: null as unknown }));
    data[5].bands = band({ Nf6: 60, a6: 4, Bc5: 36 });
    data[7].bands = band({ Nf6: 11, d6: 89 }); // 0.04 × 0.11 = 1 in 227
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => ({ data }) }))
    );
    render(
      <MemoryRouter>
        <LineDepth moves={moves} name="Ruy Lopez: Closed" band="u1400" tree={tree} />
      </MemoryRouter>
    );
    expect(await screen.findByText('about 1 in 200')).toBeTruthy();
  });

  it('renders nothing for a short line, and asks for no stats', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(
      <MemoryRouter>
        <LineDepth moves={['e4', 'e5', 'Nf3']} name="King's Knight" band="u1400" tree={null} />
      </MemoryRouter>
    );
    expect(container.innerHTML).toBe('');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
