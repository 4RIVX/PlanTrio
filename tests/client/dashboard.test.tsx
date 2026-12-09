// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import {
  loadActiveWorkspace,
  loadPlan,
  saveChecked,
  savePlan,
  updateWorkspace,
} from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

function openDashboard(): void {
  window.history.replaceState(null, '', '/dashboard');
  render(<App />);
}

beforeEach(() => {
  localStorage.clear();
});

describe('event command centre', () => {
  it('offers a clear first step when the browser has no saved event', () => {
    openDashboard();
    expect(
      screen.getByRole('heading', { name: 'Your next great event starts here.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Create your first plan' })).toHaveAttribute(
      'href',
      '/planner',
    );
  });

  it('derives budget utilisation, task progress and deadlines from the active event', async () => {
    savePlan(await samplePlan());
    const workspace = loadActiveWorkspace();
    if (!workspace) throw new Error('Expected a saved event');
    updateWorkspace(workspace.id, {
      actuals: [{ category: 'venue', amount: 2500, updatedAt: new Date().toISOString() }],
    });
    saveChecked([0]);
    openDashboard();

    expect(screen.getByRole('heading', { name: 'Birthday party' })).toBeInTheDocument();
    expect(screen.getByText('Budget utilisation')).toBeInTheDocument();
    expect(screen.getByText('10%')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: /tasks complete/ })).toHaveAccessibleName(
      /1 of \d+ tasks complete/,
    );
    expect(screen.getByRole('heading', { name: 'Up next' })).toBeInTheDocument();
  });

  it('switches to the selected saved event and opens its plan', async () => {
    const user = userEvent.setup();
    const firstPlan = await samplePlan();
    savePlan(firstPlan);
    savePlan({ ...firstPlan, request: { ...firstPlan.request, date: '2027-01-03' } });
    openDashboard();

    await user.click(screen.getByRole('button', { name: 'Open event' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Event plan & review');
      expect(loadPlan()?.request.date).toBe(firstPlan.request.date);
    });
  });
});
