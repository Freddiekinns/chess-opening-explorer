import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import BottomTabBar from '../BottomTabBar';

const tabsAt = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomTabBar />
    </MemoryRouter>
  );
  return screen.getAllByRole('link');
};

// Search lives in the app bar, and what's saved on the home page.
it('offers two destinations', () => {
  expect(tabsAt('/').map((tab) => [tab.textContent, tab.getAttribute('href')])).toEqual([
    ['Explore', '/'],
    ['Analyse', '/analyse'],
  ]);
});

it.each(['/repertoire', '/opening/abc'])('marks Explore, which %s is reached from', (path) => {
  const [explore, analyse] = tabsAt(path);
  expect(explore.className).toMatch(/tabActive/);
  expect(analyse.className).not.toMatch(/tabActive/);
});
