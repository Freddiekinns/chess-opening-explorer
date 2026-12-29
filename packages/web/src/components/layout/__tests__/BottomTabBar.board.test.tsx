import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import BottomTabBar from '../BottomTabBar';

vi.mock('../../../lib/homeSwitch', () => ({ homeBoard: true }));

it('leaves the repertoire to the home page, which it is reached from', () => {
  render(
    <MemoryRouter initialEntries={['/repertoire']}>
      <BottomTabBar />
    </MemoryRouter>
  );
  expect(screen.getAllByRole('link').map((tab) => tab.textContent)).toEqual(['Explore', 'Analyse']);
  expect(screen.getByRole('link', { name: 'Explore' }).className).toMatch(/tabActive/);
});
