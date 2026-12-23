/**
 * Builds the prototype's data from the site's own files. Run from the repo root:
 *
 *   node docs/prototypes/move-explorer/build-data.mjs
 *
 * Writes positions.json and pieces.json. Both are ignored
 * by Git because this script can always make them again (about 30 seconds,
 * nearly all of it reading the moves out of the plans).
 *
 * common-positions.json holds the unnamed positions. They were counted once
 * from 400,000 games of August 2021 and are for the prototype only.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';
import { classifyPlan, parsePlan } from '../../../packages/web/src/lib/planReferences.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const styleTags = require(path.join(root, 'packages/api/src/services/style-tags-service.js'));

const BANDS = ['u1400', '1400', '1800', '2200'];
const MIN_GAMES = 50_000;
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const key = (fen) => fen.split(' ').slice(0, 4).join(' ');
const lines = (rows) => `[\n${rows.map((row) => JSON.stringify(row)).join(',\n')}\n]`;
const counts = (band) => (band ? [band.g, band.w, band.d] : 0);
const total = (cells) => cells.reduce((sum, cell) => sum + (cell ? cell[0] : 0), 0);
const plainTitle = (title) =>
  title
    .replace(
      /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{E0020}-\u{E007F}\uFE0F\u200D*]/gu,
      ''
    )
    .replace(/\s+/g, ' ')
    .trim();

const eco = {};
for (const file of fs.readdirSync(path.join(root, 'api/data/eco'))) {
  if (file.endsWith('.json')) Object.assign(eco, read(`api/data/eco/${file}`));
}
const videos = Object.fromEntries(
  Object.values(read('api/data/video-index.json').positions).map((entry) => [
    entry.opening.id,
    entry.videos,
  ])
);
const studies = read('api/data/courses.json');

/**
 * A plan as text and the references in it, as the opening page draws them:
 * "Play ", { t: "...c5", a: ["c7c5"], d: "Black plays the pawn to c5" }, " early".
 * b: moves it follows. h, r: squares and pieces to mark. k: a square, not a move.
 */
function planParts(fen, plan) {
  const parsed = parsePlan(fen, plan);
  const parts = [];
  for (const segment of parsed.segments) {
    const part =
      typeof segment === 'string'
        ? segment
        : segment.status !== 'invalid' &&
            segment.arrows.length + segment.highlight.length + segment.rings.length
          ? {
              t: segment.text,
              a: segment.arrows.map((arrow) => arrow.from + arrow.to),
              ...(segment.before?.length && {
                b: segment.before.map((arrow) => arrow.from + arrow.to),
              }),
              ...(segment.highlight.length && { h: segment.highlight }),
              ...(segment.rings.length && { r: segment.rings }),
              ...(segment.kind === 'square' && { k: 1 }),
              ...(segment.status === 'later' && { l: 1 }),
              d: british(segment.description),
            }
          : segment.text;
    if (typeof part === 'string' && typeof parts.at(-1) === 'string') {
      parts[parts.length - 1] += part;
    } else parts.push(part);
  }
  return [parsed.side || classifyPlan(plan).side, parts];
}

/**
 * Sample copy in the voice proposed for the page, written from the researched
 * notes in tools/data/style-briefs/. Everything else keeps the site's own text
 * with the filler cut by rule, so the two can be compared.
 */
const samples = new Map(
  JSON.parse(fs.readFileSync(path.join(here, 'copy-samples.json'), 'utf8')).map((sample) => {
    const game = new Chess();
    sample.line.split(' ').forEach((san) => game.move(san));
    return [key(game.fen()), sample];
  })
);
const FILLER =
  /\b(perfect|ideal|suitable|excellent|great|good|best suited|appeals?|suits?)\b[^.]*\b(for|to|choice)\b|\bone of the (most|oldest|many)|highly respected|renowned|ultimate weapon|testament|gateway|thrive|embrace/i;
const BRITISH = [
  [/\bcenter(s|ed)?\b/g, 'centre$1'],
  [/\bCenter\b/g, 'Centre'],
  [
    /\b(neutrali|reali|capitali|minimi|maximi|mobili|utili|characteri|recogni|stabili|emphasi|organi|analy)z/g,
    '$1s',
  ],
  [/\bmaneuver/g, 'manoeuvre'],
  [/manoeuvreing/g, 'manoeuvring'],
  [/\b(fav|behavi|col|end[e]av)or/g, '$1our'],
  [/\bdefense\b/g, 'defence'],
];
const british = (text) => BRITISH.reduce((t, [from, to]) => t.replace(from, to), text);
/** At most two sentences, leaving out the ones that say nothing about the moves. */
function trim(text) {
  const all = text.match(/.*?[^\d.\s][.!?](?=\s+[A-Z'"]|$)/gs)?.map((s) => s.trim()) || [];
  const kept = all.filter((sentence) => !FILLER.test(sentence));
  return british((kept.length ? kept : all.slice(0, 1)).slice(0, 2).join(' '));
}

const positions = [];
const seen = new Set();
const firstMoves = [];
for (const file of fs.readdirSync(path.join(root, 'api/data/position-stats'))) {
  for (const [fen, entry] of Object.entries(read(`api/data/position-stats/${file}`).positions)) {
    const opening = eco[fen];
    if (!opening || !entry.bands.all) continue;
    const line = opening.moves
      .replace(/\d+\.(\.\.)?/g, ' ')
      .trim()
      .split(/\s+/);
    if (line.length === 1) firstMoves.push([line[0], ...BANDS.map((b) => counts(entry.bands[b]))]);
    if (entry.bands.all.g < MIN_GAMES || seen.has(key(fen))) continue;
    seen.add(key(fen));
    const moves = {};
    BANDS.forEach((band, i) => {
      for (const move of entry.bands[band]?.moves || []) {
        (moves[move.san] ??= [0, 0, 0, 0])[i] = counts(move);
      }
    });
    const analysis = opening.analysis_json || {};
    const sample = samples.get(key(fen));
    positions.push({
      k: key(fen),
      f: fen,
      n: opening.name,
      l: line,
      d: sample ? sample.d : trim(analysis.description || ''),
      w: sample ? 1 : 0,
      q: (sample?.plans || (analysis.common_plans || []).slice(0, 6).map(british)).map((plan) =>
        planParts(fen, plan)
      ),
      t: styleTags.profileFor(fen)?.words.map((word) => word.label) || [],
      v: (videos[fen] || []).slice(0, 4).map((v) => [v.id, v.title, v.channel, v.duration]),
      c: (studies[fen] || [])
        .slice(0, 4)
        .map((s) => [plainTitle(s.study_title), s.chapter_url, s.author, s.likes]),
      s: BANDS.map((band) => counts(entry.bands[band])),
      m: Object.entries(moves)
        .map(([san, cells]) => [san, ...cells])
        .sort((a, b) => total(b.slice(1)) - total(a.slice(1)))
        .slice(0, 9),
    });
  }
}

// The stats have no entry for the starting position, so add up the first moves.
firstMoves.sort((a, b) => total(b.slice(1)) - total(a.slice(1)));
positions.unshift({
  k: key(new Chess().fen()),
  n: '',
  s: BANDS.map((_, i) =>
    firstMoves.reduce(
      (sum, row) => sum.map((n, j) => n + (row[i + 1] ? row[i + 1][j] : 0)),
      [0, 0, 0]
    )
  ),
  m: firstMoves.slice(0, 9),
});

const named = positions.length - 1;
for (const common of JSON.parse(
  fs.readFileSync(path.join(here, 'common-positions.json'), 'utf8')
)) {
  const game = new Chess();
  common.line.forEach((san) => game.move(san));
  if (seen.has(key(game.fen()))) continue;
  seen.add(key(game.fen()));
  const cell = ([white, draw, black], least) => {
    const games = white + draw + black;
    return games >= least ? [games, white, draw] : 0;
  };
  positions.push({
    k: key(game.fen()),
    x: 1,
    s: common.s.map((level) => cell(level, 20)),
    m: common.m.map(([san, levels]) => [
      new Chess(game.fen()).move(san).san,
      ...levels.map((level) => cell(level, 1)),
    ]),
  });
}
fs.writeFileSync(path.join(here, 'positions.json'), lines(positions));

const source = fs.readFileSync(
  path.join(root, 'packages/web/src/components/shared/pieceSvgs.ts'),
  'utf8'
);
const pieces = [...source.matchAll(/\b([wb][PNBRQK]):\s*(['"`])([\s\S]*?)\2,/g)].map((m) => ({
  k: m[1],
  v: m[3],
}));
fs.writeFileSync(path.join(here, 'pieces.json'), lines(pieces));

console.log(
  `${named} named openings, ${positions.length - named - 1} unnamed positions, ${pieces.length} pieces`
);
