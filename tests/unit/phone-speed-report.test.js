const { summarise } = require('../../scripts/phone-speed-report');

const run = (score, lcp) => ({
  categories: { performance: { score } },
  audits: { 'largest-contentful-paint': { numericValue: lcp } },
});

const REFERENCE = { 'landing page': { score: 95, lcp: 2800 } };

it('reports the median, so one bad run does not move it', () => {
  const { markdown, warnings } = summarise(
    { 'landing page': [run(0.95, 2784), run(0.66, 9000), run(0.95, 2790)] },
    REFERENCE
  );

  expect(markdown).toContain('| landing page | 95 (was 95) | 2.79 s (was 2.80 s) |');
  expect(warnings).toEqual([]);
});

it('warns when the main content appears more than 5% later than the reference', () => {
  const runs = { 'landing page': [run(0.9, 2950), run(0.9, 2950), run(0.9, 2950)] };

  expect(summarise(runs, REFERENCE).warnings).toEqual([
    'The landing page shows its main content in 2.95 s on a simulated phone, up from 2.80 s.',
  ]);
});

it('says a page was not measured when Lighthouse produced no result', () => {
  const failed = { categories: { performance: { score: null } }, audits: {} };

  const { markdown, warnings } = summarise({ 'landing page': [failed, failed] }, REFERENCE);

  expect(markdown).toContain('| landing page | not measured | not measured |');
  expect(warnings).toEqual(['The landing page could not be measured.']);
});
