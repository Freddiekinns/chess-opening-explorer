import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import App from '../App';
import * as analytics from '../lib/analytics';

vi.mock('../pages/RepertoirePage', () => ({
  default: () => {
    throw new TypeError('repertoire broke');
  },
}));
vi.mock('../pages/AnalyseGamesPage', () => ({ default: () => <h1>Analyse page</h1> }));

let navigate: ReturnType<typeof useNavigate> = () => {};
const CaptureNavigate = () => {
  navigate = useNavigate();
  return null;
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <CaptureNavigate />
      <App />
    </MemoryRouter>
  );

describe('a page that throws while rendering', () => {
  const trackEvent = vi.spyOn(analytics, 'trackEvent');

  beforeEach(() => {
    trackEvent.mockReset();
    // React logs every caught error; expected here.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.mocked(console.error).mockRestore();
  });

  it('shows a way out instead of a blank page, reports once, and clears on navigation', async () => {
    renderAt('/repertoire');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
    // The site's own navigation survives the crash.
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const crashes = trackEvent.mock.calls.filter(([event]) => event === 'client_error');
    expect(crashes).toHaveLength(1);
    expect(crashes[0][1]).toMatchObject({ error_name: 'TypeError', source: 'boundary' });

    await act(async () => {
      navigate('/analyse');
    });
    expect(await screen.findByRole('heading', { name: 'Analyse page' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
