// The real services from a checkout of the feature branch (OB=/path, default /home/user/ob).
const OB = process.env.OB || '/home/user/ob';
const R = OB + '/packages/api/src/services/';
const eco = require(R + 'eco-service.js');
const ecoData = (typeof eco === 'function' ? new eco() : eco).loadECOData();
const tree = require(R + 'tree-service.js');
const src = { tree: typeof tree === 'function' ? new tree() : tree, stats: require(R + 'position-stats-service.js'), ecoData };
const { waysOn } = require(R + 'practice-ways-service.js');
const pop = require(R + 'popularity-stats-service.js');
const { Chess } = require(OB + '/node_modules/chess.js');
const plies = (m) => (m || '').replace(/\d+\.+/g, ' ').trim().split(/\s+/).filter(Boolean);
const fensOf = (s) => { const g = new Chess(); return [g.fen(), ...s.map((m) => (g.move(m), g.fen()))]; };
const top = (n) => Object.keys(ecoData).map((f) => [f, pop.getStatsForFen(f)?.games_analyzed ?? 0]).sort((a, b) => b[1] - a[1]).slice(0, n);
module.exports = { ecoData, src, waysOn, plies, fensOf, top, Chess };
