import { useLayoutEffect } from 'react';
import { createRequire } from 'node:module';
import { render, waitFor } from '@testing-library/react';
import { Chess } from 'chess.js';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { useBoardLine } from '../useBoardLine';

const require = createRequire(import.meta.url);
const ECOService = require('../../../../api/src/services/eco-service.js');
const PositionService = require('../../../../api/src/services/position-service.js');
const positions = new PositionService(new ECOService());
// The first lookup reads the whole book, which on a busy machine is longer than
// `waitFor` waits.
positions.pageIndex();

let pressed = false;

/** Presses Practice in the instant an opening is drawn, before anything React
 *  leaves until after. A visitor's press lands there about once in 200. */
function QuickPress() {
  const { opening, state, restate } = useBoardLine(Chess, false);
  useLayoutEffect(() => {
    if (opening && !pressed) {
      pressed = true;
      restate({ practising: true }, { push: true });
    }
  }, [opening, restate]);
  return <p>{state.practising ? 'Practising' : opening?.name}</p>;
}

it('keeps a press made before an old link has moved to its opening', async () => {
  vi.stubGlobal('fetch', async (url: string) => {
    const key = decodeURIComponent(url.split('/position/')[1]);
    return { ok: true, json: async () => ({ success: true, data: positions.lookup(key) }) };
  });
  const router = createMemoryRouter(
    [
      { path: '/', element: <QuickPress /> },
      { path: '/opening/:fen', element: <QuickPress /> },
    ],
    { initialEntries: ['/#e4-e6-black'] }
  );
  render(<RouterProvider router={router} />);
  await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/opening\//));
  await waitFor(() => expect(router.state.location.state).toMatchObject({ practising: true }));
});
