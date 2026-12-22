import { describe, it, expect, vi } from 'vitest';

const init = vi.fn();
const capture = vi.fn();
vi.mock('posthog-js/dist/module.slim', () => ({ default: { init, capture } }));

// jsdom serves this file from localhost, which stands in for dev, tests and
// preview deployments.
describe('error reporting off the production host', () => {
  it('sends nothing and loads nothing', async () => {
    const { reportCrash, installErrorReporting } = await import('../errorReporting');
    const uninstall = installErrorReporting();
    reportCrash(new Error('boom'), 'boundary');
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('bang') }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    uninstall();

    expect(init).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  });
});
