import { createRequire } from 'node:module';
import type { Plugin } from 'vite';
import { PICK_COLUMNS, PICK_KINDS, type Pick } from '../src/lib/homePicks';
import { HOME_BOARD_ON } from '../src/lib/homeSwitch';

const HOME_BOARD = 'virtual:home-board';

/** Whether a build's `/` is the board: everyone's once it is on, and previews. */
export const homeBoardOn = () => HOME_BOARD_ON || process.env.VERCEL_ENV === 'preview';

/** Replies kept for the starting position: more than the board draws. */
const START_MOVES = 8;

/**
 * What the board home page knows before it asks anything: the starting position
 * and its picks, from the service that answers /api/openings/position, so a
 * first visit draws the board and its arrows without a request. A pick whose
 * line has no page fails the build.
 */
export function readHomeBoard() {
  const require = createRequire(import.meta.url);
  const ECOService = require('../../api/src/services/eco-service.js');
  const PositionService = require('../../api/src/services/position-service.js');
  const BrowseService = require('../../api/src/services/browse-service.js');
  const { Chess } = require('chess.js');
  const positions = new PositionService(new ECOService());

  const start = positions.lookup(new Chess().fen());
  for (const band of Object.values(start.bands) as ({ moves: unknown[] } | null)[]) {
    if (band) band.moves = band.moves.slice(0, START_MOVES);
  }

  const picks: Pick[] = PICK_KINDS.flatMap((kind) =>
    PICK_COLUMNS.flatMap(({ id: column }) =>
      kind.lines[column].map(([line, idea, label]) => {
        const chess = new Chess();
        const sans = line.split(' ');
        sans.forEach((san) => chess.move(san));
        const { opening } = positions.lookup(chess.fen());
        if (!opening) throw new Error(`homePicks.ts: "${line}" has no opening page`);
        const { fen, name, eco } = opening;
        return { kind: kind.id, column, sans, fen, name, eco, idea, label };
      })
    )
  );

  const styles: { value: string; count: number }[] = new BrowseService().browse({}).facets.style;
  const counts = Object.fromEntries(styles.map(({ value, count }) => [value, count]));
  for (const { style } of PICK_KINDS) {
    if (style && !counts[style]) throw new Error(`homePicks.ts: no "${style}" style filter`);
  }
  return { start, picks, counts };
}

export function homeBoard(): Plugin {
  return {
    name: 'home-board',
    resolveId(id) {
      if (id === HOME_BOARD) return `\0${HOME_BOARD}`;
    },
    load(id) {
      if (id === `\0${HOME_BOARD}`) return `export default ${JSON.stringify(readHomeBoard())};`;
    },
  };
}
