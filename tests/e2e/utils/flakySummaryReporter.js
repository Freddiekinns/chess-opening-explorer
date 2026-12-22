const fs = require('fs');

/**
 * Lists tests that failed and then passed on a retry in the GitHub job summary.
 * CI retries twice, so without this a flaky test looks the same as a steady one.
 */
module.exports = class FlakySummaryReporter {
  onBegin(_config, suite) {
    this.suite = suite;
  }

  onEnd() {
    const file = process.env.GITHUB_STEP_SUMMARY;
    if (!file) return;

    const flaky = this.suite.allTests().filter((test) => test.outcome() === 'flaky');
    if (!flaky.length) {
      fs.appendFileSync(file, 'No flaky browser tests.\n');
      return;
    }
    const lines = flaky.map((test) => {
      // titlePath is root, project, file, then the describe and test titles.
      const name = test.titlePath().slice(2).join(' › ');
      return `- ${name} (passed on attempt ${test.results.length})`;
    });
    fs.appendFileSync(
      file,
      `### ${flaky.length} flaky browser test${flaky.length === 1 ? '' : 's'}\n\n` +
        `Failed, then passed on a retry:\n\n${lines.join('\n')}\n`
    );
  }
};
