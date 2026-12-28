import { useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fetchPosition, usePosition } from '../boardPosition';
import ResourcesTab from '../../components/home/ResourcesTab';
import { fetchResources } from '../boardResources';

/**
 * An answer can land after the panel has drawn "Loading…" and before its effect
 * runs. The effect found it in the cache and did nothing, so nothing drew the
 * panel again: it said "Loading…" until the visitor went somewhere else. It
 * needs React's own timing, so these render without `act`.
 */
const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
let root: Root;
let host: HTMLElement;
let respond: () => void;

beforeEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = false;
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  vi.stubGlobal('fetch', (url: string) => {
    const data = url.includes('/position/')
      ? { key: 'late', opening: { name: 'Late Opening' }, bands: null, named: {} }
      : { videos: [], courses: null };
    return new Promise((resolve) => {
      respond = () => resolve({ ok: true, json: async () => ({ success: true, data }) });
    });
  });
});
afterEach(() => {
  root.unmount();
  host.remove();
  vi.unstubAllGlobals();
  env.IS_REACT_ACT_ENVIRONMENT = true;
});

/** Answers the request once this is on screen, before any effect has run. */
const AnswerNow = () => {
  useLayoutEffect(() => respond(), []);
  return null;
};

it('shows a position that arrives between the render and its effect', async () => {
  const Panel = () => <p>{usePosition('late').position?.opening?.name ?? 'Loading…'}</p>;
  void fetchPosition('late');
  root.render(
    <>
      <Panel />
      <AnswerNow />
    </>
  );
  await vi.waitFor(() => expect(host.textContent).toBe('Late Opening'));
});

it('shows videos that arrive between the render and their effect', async () => {
  void fetchResources('late');
  root.render(
    <>
      <ResourcesTab fen="late" name="Late Opening" kind="videos" />
      <AnswerNow />
    </>
  );
  await vi.waitFor(() => expect(host.textContent).toMatch(/No videos for this opening yet/));
});
