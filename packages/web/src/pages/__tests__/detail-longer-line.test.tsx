/**
 * @fileoverview Practice on a short named line goes on past the name
 * (`?lab=longer`). Without it "King's Pawn Game" is one move and over.
 */

import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import OpeningDetailPage from '../OpeningDetailPage';
import { setMyLevel } from '../../lib/myLevel';
import { mockOpeningDataSimple } from '../../test/fixtures/openingData';

const mockFetch = vi.fn();
global.fetch = mockFetch;

const short = {
  ...mockOpeningDataSimple,
  name: "King's Pawn Game",
  eco: 'B00',
  moves: '1.e4',
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
};
const long = {
  ...short,
  name: 'Ruy Lopez: Morphy Defense',
  moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6',
  fen: 'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5',
};
const LINE = {
  moves: ['e5', 'Nf3', 'Nc6'],
  end: { fen: 'f', name: "King's Knight Opening: Normal Variation" },
  next: null,
  testFen: 'f',
};

const respond = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

let opening = short;
let practiceLine: () => Promise<unknown>;
const calls = (part: string) =>
  mockFetch.mock.calls.map(([url]) => String(url)).filter((url) => url.includes(part));

const openPractice = async (search: string) => {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[`/opening/${encodeURIComponent(opening.fen)}${search}`]}>
        <Routes>
          <Route path="/opening/:fen" element={<OpeningDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
  const [button] = await screen.findAllByRole('button', { name: /Practice/ });
  await act(async () => button.click());
};
/** The line practice asked the shares for: one position per move, and the start. */
const pliesPractised = () =>
  decodeURIComponent(calls('/line-bands')[0].split('fens=')[1]).split('|').length - 1;

describe('Practice on a short line', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    opening = short;
    practiceLine = () => respond({ success: true, data: LINE });
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('/sounds/'))
        return Promise.resolve({
          ok: true,
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
        });
      if (url.includes('/practice-line/')) return practiceLine();
      if (url.includes('/api/openings/page/'))
        return respond({
          success: true,
          data: {
            opening,
            stats: null,
            videos: [],
            courses: { courses: [], searchLinks: null },
            tree: null,
          },
        });
      return respond({ success: true, data: [] });
    });
  });

  test('plays on past the name, and says where to and whose moves they are', async () => {
    await openPractice('?lab=longer');
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    expect(document.body).toHaveTextContent(
      "It goes on into the King's Knight Opening: Normal Variation, with popular moves at Intermediate level."
    );
    expect(pliesPractised()).toBe(4);
    // The test is the longer line's, not the one-move page's, which has none.
    expect(calls('/play-through/')).toEqual([expect.stringContaining('/play-through/f?')]);
  });

  test('without the flag, practises the named line and asks for nothing more', async () => {
    await openPractice('');
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    expect(calls('/practice-line/')).toHaveLength(0);
    expect(pliesPractised()).toBe(1);
  });

  test('leaves a line that is long enough as it is', async () => {
    opening = long;
    await openPractice('?lab=longer');
    await screen.findByRole('region', { name: /Practise Ruy Lopez/ });
    expect(calls('/practice-line/')).toHaveLength(0);
    expect(pliesPractised()).toBe(8);
  });

  test('a failed request leaves the named line, not a page without practice', async () => {
    practiceLine = () => Promise.reject(new Error('offline'));
    await openPractice('?lab=longer');
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    expect(pliesPractised()).toBe(1);
  });

  test('a level picked while practising does not change the line under the learner', async () => {
    await openPractice('?lab=longer');
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    await act(async () => setMyLevel('2200'));
    expect(calls('/practice-line/')).toHaveLength(1);
    expect(document.body).toHaveTextContent('with popular moves at Intermediate level');
  });

  test('pressing Practice while the line is on its way waits for it, and asks once', async () => {
    let arrive = () => {};
    practiceLine = () =>
      new Promise((resolve) => {
        arrive = () => resolve({ ok: true, json: async () => ({ success: true, data: LINE }) });
      });
    await openPractice('?lab=longer');
    expect(screen.queryByRole('region', { name: /Practise/ })).toBeNull();
    await act(async () => arrive());
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    expect(pliesPractised()).toBe(4);
    expect(calls('/practice-line/')).toHaveLength(1);
  });

  // Critic, night 13: a new level's line landed under an open practice, whose
  // surprises belonged to the old one, and the page crashed on an illegal move.
  test('a line that arrives after practice opens does not replace the one in hand', async () => {
    await openPractice('?lab=longer');
    await screen.findByRole('region', { name: /Practise King's Pawn Game/ });
    await act(async () => screen.getByRole('button', { name: 'Close practice' }).click());
    let arrive = () => {};
    practiceLine = () =>
      new Promise((resolve) => {
        const data = { ...LINE, moves: ['c5', 'Nf3'], end: { fen: 'g', name: 'Sicilian Defense' } };
        arrive = () => resolve({ ok: true, json: async () => ({ success: true, data }) });
      });
    await act(async () => setMyLevel('2200'));
    const [button] = await screen.findAllByRole('button', { name: /Practice/ });
    await act(async () => button.click());
    await act(async () => arrive());
    expect(document.body).not.toHaveTextContent('Sicilian Defense');
    expect(document.body).toHaveTextContent('Intermediate level');
  });
});
