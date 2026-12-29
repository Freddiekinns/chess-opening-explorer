import { createRequire } from 'node:module';
import type { Page, Route } from '@playwright/test';

// The home board can reach any position, so its answers come from the real
// service over the real data. Loaded on the first request: most specs make none.
const requireFromHere = createRequire(__filename);
let positions: { lookup: (key: string) => unknown } | null = null;
function lookupPosition(key: string) {
  if (!positions) {
    const EcoService = requireFromHere('../../../packages/api/src/services/eco-service');
    const PositionService = requireFromHere('../../../packages/api/src/services/position-service');
    positions = new PositionService(new EcoService());
  }
  return positions!.lookup(key);
}

export type TestOpening = {
  fen: string;
  name: string;
  eco: string;
  moves: string;
  src: string;
  analysis_json?: {
    popularity?: number;
    complexity?: string;
  };
  common_plans?: string[];
  games_analyzed?: number;
};

export const testOpenings: TestOpening[] = [
  {
    fen: 'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',
    name: 'Sicilian Defense',
    eco: 'B50',
    moves: '1. e4 c5 2. Nf3 d6',
    src: 'mock',
    analysis_json: { popularity: 55, complexity: 'Intermediate' },
    common_plans: [
      'White: control the center and develop quickly',
      'Black: counterattack on the queenside',
      'White: open the centre with d4',
      'Black: develop with ...Nf6 and ...g6',
      'Fight for the d4 square',
    ],
    games_analyzed: 120000,
  },
  {
    fen: 'rnbqkbnr/ppp1pppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
    name: 'French Defense',
    eco: 'C00',
    moves: '1. e4 e6 2. d4 d5',
    src: 'mock',
    analysis_json: { popularity: 42, complexity: 'Beginner' },
    games_analyzed: 90000,
  },
  {
    fen: 'rnbqkbnr/ppp1pppp/3p4/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
    name: "Queen's Gambit",
    eco: 'D06',
    moves: '1. d4 d5 2. c4',
    src: 'mock',
    analysis_json: { popularity: 38, complexity: 'Advanced' },
    games_analyzed: 75000,
  },
];

const testVideos = [
  {
    id: 'vid-1',
    title: 'Sicilian Defense Basics',
    channel: 'Opening Lab',
    duration: 420,
    views: 12000,
    published: '2024-01-15',
    thumbnail: 'https://img.youtube.com/vi/abc123/default.jpg',
    url: 'https://www.youtube.com/watch?v=abc123',
    score: 0.9,
  },
];

// Schema v2, as the page payload returns it.
const testStudies = [
  {
    study_title: 'Sicilian Defense Essentials',
    chapter_title: 'Introduction',
    study_url: 'https://lichess.org/study/abc123',
    chapter_url: 'https://lichess.org/study/abc123/ch1',
    author: 'Study Author',
    platform: 'lichess',
    likes: 1200,
    chapters_matched: 1,
    curated: true,
    match: { score: 1, depth: 0, reason: 'covers-position' },
    discovered_at: '2024-01-10',
  },
];

const personalGamesByPlatform: Record<string, string[]> = {
  'chess.com': ['1. e4 c5 2. Nf3 d6', '1. e4 e6 2. d4 d5'],
  lichess: ['1. d4 d5 2. c4', '1. e4 c5 2. Nf3 d6'],
};

const FAMILIES: Record<string, string> = {
  'Sicilian Defense': 'sicilian',
  'French Defense': 'french',
  "Queen's Gambit": 'queens-gambit',
};

/** One /api/openings/browse page, honouring the family facet. The band only reorders. */
function buildBrowse(family: string | null) {
  const toItem = (opening: TestOpening) => ({
    fen: opening.fen,
    name: opening.name,
    eco: opening.eco,
    moves: opening.moves,
    family_id: FAMILIES[opening.name],
    family_name: opening.name,
    level: null,
    styles: [],
    games_analyzed: opening.games_analyzed ?? 0,
    white_win_rate: 0.45,
    draw_rate: 0.3,
    black_win_rate: 0.25,
    avg_rating: 1800,
  });
  const all = testOpenings.map(toItem);
  const items = all.filter((item) => !family || item.family_id === family);
  return {
    success: true,
    items,
    total: items.length,
    page: 1,
    pageSize: 12,
    offset: 0,
    remaining: 0,
    facets: {
      style: [],
      family: all.map((item) => ({
        value: item.family_id,
        label: item.family_name,
        count: 1,
        first_move: item.moves.startsWith('1. e4') ? 'e4' : 'd4',
      })),
    },
    applied: { style: null, family, sort: 'popular' },
  };
}

function fulfillJson(route: Route, payload: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(payload),
  });
}

export async function mockApiRoutes(page: Page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === '/api/openings/search-index') {
      return fulfillJson(route, { success: true, data: testOpenings });
    }

    if (path === '/api/openings/semantic-search') {
      const query = (url.searchParams.get('q') || '').toLowerCase();
      const results = testOpenings.filter((opening) => opening.name.toLowerCase().includes(query));
      return fulfillJson(route, {
        success: true,
        data: results,
        searchType: 'mock',
        totalResults: results.length,
      });
    }

    if (path === '/api/openings/browse') {
      return fulfillJson(route, buildBrowse(url.searchParams.get('family')));
    }

    if (path.startsWith('/api/openings/position/')) {
      const key = decodeURIComponent(path.replace('/api/openings/position/', ''));
      return fulfillJson(route, { success: true, data: lookupPosition(key) });
    }

    if (path === '/api/openings/random') {
      return fulfillJson(route, { success: true, data: testOpenings[1] });
    }

    // An opening's videos and studies
    if (path.startsWith('/api/openings/page/')) {
      const fen = decodeURIComponent(path.replace('/api/openings/page/', ''));
      const opening = testOpenings.find((entry) => entry.fen === fen);
      if (!opening) {
        return fulfillJson(route, { success: false, error: 'Opening not found' }, 404);
      }
      return fulfillJson(route, {
        success: true,
        data: {
          opening,
          videos: testVideos,
          courses: {
            courses: testStudies,
            searchLinks: {
              lichess: 'https://lichess.org/study',
              chessable: 'https://www.chessable.com',
            },
          },
        },
      });
    }

    if (path === '/api/personal/games') {
      const platform = url.searchParams.get('platform') || 'chess.com';
      const gamesPgn = personalGamesByPlatform[platform] || personalGamesByPlatform['chess.com'];
      return fulfillJson(route, { success: true, data: { gamesPgn } });
    }

    return fulfillJson(route, { success: false, error: 'Mock not found' }, 404);
  });
}
