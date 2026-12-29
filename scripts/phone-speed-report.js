/**
 * Writes CI's phone speed table from Lighthouse JSON reports.
 *
 *   node scripts/phone-speed-report.js <dir>
 *
 * <dir> holds `landing-1.json`, `opening-1.json` and so on. It reports and
 * warns, and never fails the job. Only the score and largest contentful paint
 * are shown: total blocking time and speed index varied up to threefold between
 * runs of the same code (2026-12-22, 60 runs on GitHub's runners).
 */
const fs = require('fs');
const path = require('path');

/** Medians on 2026-12-29. Update them when a page is meant to get slower or has
 *  become faster. Five runners' medians were within 3% of each
 *  other, so 5% is a real change. */
const REFERENCE = {
  'landing page': { score: 98, lcp: 780 },
  'opening page': { score: 94, lcp: 2550 },
};
const TOLERANCE = 1.05;

const FILES = { 'landing page': 'landing', 'opening page': 'opening' };

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const seconds = (ms) => `${(ms / 1000).toFixed(2)} s`;

function summarise(runs, reference) {
  const warnings = [];
  const rows = Object.entries(runs).map(([page, reports]) => {
    const was = reference[page];
    // A run that failed inside Lighthouse still writes a report, scored null.
    const good = reports.filter((report) => report.categories.performance.score !== null);
    if (!good.length) {
      warnings.push(`The ${page} could not be measured.`);
      return `| ${page} | not measured | not measured |`;
    }
    const score = Math.round(median(good.map((r) => r.categories.performance.score)) * 100);
    const lcp = median(good.map((r) => r.audits['largest-contentful-paint'].numericValue));
    if (lcp > was.lcp * TOLERANCE) {
      warnings.push(
        `The ${page} shows its main content in ${seconds(lcp)} on a slowed phone, ` +
          `up from ${seconds(was.lcp)}.`
      );
    }
    return `| ${page} | ${score} (was ${was.score}) | ${seconds(lcp)} (was ${seconds(was.lcp)}) |`;
  });
  const markdown = [
    '### Phone speed (slowed phone, does not block)',
    '',
    '| Page | Lighthouse score | Largest contentful paint |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
  return { markdown, warnings };
}

function main(dir) {
  const names = fs.readdirSync(dir);
  const runs = Object.fromEntries(
    Object.entries(FILES).map(([page, prefix]) => [
      page,
      names
        .filter((name) => name.startsWith(`${prefix}-`))
        .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'))),
    ])
  );
  const { markdown, warnings } = summarise(runs, REFERENCE);
  console.log(markdown);
  // Shown as a warning on the run's summary page.
  for (const warning of warnings) console.log(`::warning title=Phone speed::${warning}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
}

if (require.main === module) main(process.argv[2]);

module.exports = { summarise };
