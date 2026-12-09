// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';

const EMPTY_WORKSPACES = [
  ['/schedule', 'Start with an event plan.'],
  ['/checklist', 'Your team checklist will appear here.'],
  ['/budget', 'Your event budget will live here.'],
  ['/vendors', 'Build your vendor list as you plan.'],
  ['/reviews', 'Agent reviews appear with your event plan.'],
  ['/reports', 'Event reports follow your plan.'],
] as const;

beforeEach(() => {
  localStorage.clear();
});

describe('empty event workspaces', () => {
  it.each(EMPTY_WORKSPACES)('shows a useful first step on %s', (path, title) => {
    window.history.replaceState(null, '', path);
    render(<App />);

    expect(screen.getByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Plan an event' })).toHaveAttribute('href', '/planner');
  });
});
