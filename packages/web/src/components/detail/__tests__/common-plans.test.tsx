import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';

import { CommonPlans } from '../CommonPlans';

describe('CommonPlans', () => {
  test('renders plans from props grouped by side', () => {
    render(
      <CommonPlans
        layout="plain"
        plans={[
          'White: control the center and develop quickly',
          'Black: counterattack on the queenside',
          'Castle early to secure the king',
        ]}
      />
    );

    expect(screen.getByText('Control the center and develop quickly')).toBeInTheDocument();
    expect(screen.getByText('Counterattack on the queenside')).toBeInTheDocument();
    expect(screen.getByText('Castle early to secure the king')).toBeInTheDocument();

    // Side labels for white, black, and shared plans
    expect(screen.getByText('White')).toBeInTheDocument();
    expect(screen.getByText('Black')).toBeInTheDocument();
    expect(screen.getByText('Both sides')).toBeInTheDocument();
  });

  test('byColour layout stacks White, then Black, then Both sides, with no count of its plans', () => {
    render(
      <CommonPlans
        layout="byColour"
        plans={[
          'Castle early to secure the king',
          'Black: counterattack on the queenside',
          'White: control the center',
        ]}
      />
    );

    const labels = ['White', 'Black', 'Both sides'].map((name) => screen.getByText(name));
    expect(screen.queryByText(/^d+ plans?$/)).toBeNull();
    expect(
      labels[0].compareDocumentPosition(labels[1]) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      labels[1].compareDocumentPosition(labels[2]) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test('renders nothing when there are no plans', () => {
    const { container } = render(<CommonPlans plans={[]} layout="plain" />);
    expect(container).toBeEmptyDOMElement();
  });

  test('does not fetch — plans come exclusively from the page payload', () => {
    // Guards the provenance fix: the component must never request
    // /api/openings/eco-analysis/:code, which served sibling openings' plans.
    const calls: string[] = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = ((input: RequestInfo | URL) => {
      calls.push(String(input));
      return Promise.resolve(new Response('{}'));
    }) as typeof fetch;

    try {
      render(<CommonPlans plans={['White: push the d-pawn']} layout="plain" />);
    } finally {
      globalThis.fetch = originalFetch;
    }

    expect(calls).toEqual([]);
  });
});
