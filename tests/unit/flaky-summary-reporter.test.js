const fs = require('fs');
const os = require('os');
const path = require('path');

const FlakySummaryReporter = require('../e2e/utils/flakySummaryReporter');

const testCase = (outcome, title, attempts) => ({
  outcome: () => outcome,
  titlePath: () => ['', 'chromium', 'landing.spec.ts', title],
  results: Array(attempts).fill({}),
});

let summary;

beforeEach(() => {
  summary = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'flaky-')), 'summary.md');
  process.env.GITHUB_STEP_SUMMARY = summary;
});

afterEach(() => {
  delete process.env.GITHUB_STEP_SUMMARY;
  fs.rmSync(path.dirname(summary), { recursive: true, force: true });
});

function run(tests) {
  const reporter = new FlakySummaryReporter();
  reporter.onBegin({}, { allTests: () => tests });
  reporter.onEnd();
}

it('names a test that failed and then passed on a retry', () => {
  run([testCase('expected', 'steady', 1), testCase('flaky', 'opens the filter', 2)]);

  const text = fs.readFileSync(summary, 'utf8');
  expect(text).toContain('1 flaky browser test');
  expect(text).toContain('landing.spec.ts › opens the filter (passed on attempt 2)');
  expect(text).not.toContain('steady');
});

it('says so when nothing was flaky', () => {
  run([testCase('expected', 'steady', 1), testCase('unexpected', 'broken', 3)]);

  expect(fs.readFileSync(summary, 'utf8')).toBe('No flaky browser tests.\n');
});

it('writes nothing outside GitHub Actions', () => {
  delete process.env.GITHUB_STEP_SUMMARY;

  run([testCase('flaky', 'opens the filter', 2)]);

  expect(fs.existsSync(summary)).toBe(false);
});
