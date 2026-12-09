// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App';
import {
  loadActiveWorkspace,
  loadWorkspaces,
  saveChecked,
  savePlan,
  updateWorkspace,
} from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

function openApp(path: string): void {
  window.history.replaceState(null, '', path);
  render(<App />);
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('event report and workspace privacy', () => {
  it('builds a report from saved progress, actuals, vendors and review findings', async () => {
    const user = userEvent.setup();
    const plan = await samplePlan();
    savePlan(plan);
    const workspace = loadActiveWorkspace();
    if (!workspace) throw new Error('Expected a saved event');
    saveChecked([0]);
    updateWorkspace(workspace.id, {
      actuals: [{ category: 'venue', amount: 3500, updatedAt: new Date().toISOString() }],
      vendors: [
        {
          id: 'vendor-report',
          name: 'Local venue',
          category: 'venue',
          estimate: 4000,
          bookingStatus: 'booked',
          paymentStatus: 'not_due',
        },
      ],
    });
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    openApp('/reports');

    expect(screen.getByText('Checklist progress').parentElement).toHaveTextContent(/1 \/ \d+/);
    expect(screen.getByText('₹3,500')).toBeInTheDocument();
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Print report' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('allows canceling local-data removal before confirming the destructive action', async () => {
    const user = userEvent.setup();
    savePlan(await samplePlan());
    openApp('/settings');
    await user.click(screen.getByRole('button', { name: 'Clear local event data' }));
    await user.click(screen.getByRole('button', { name: 'Keep my data' }));
    expect(loadWorkspaces()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Clear local event data' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete all event data' }));
    expect(loadWorkspaces()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Local event data cleared');
  });

  it('reports a browser storage failure instead of claiming data was cleared', async () => {
    const user = userEvent.setup();
    savePlan(await samplePlan());
    openApp('/settings');
    await user.click(screen.getByRole('button', { name: 'Clear local event data' }));
    const originalRemoveItem = Storage.prototype.removeItem.bind(localStorage);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key) => {
      if (key === 'plantrio:workspaces') throw new Error('Storage unavailable');
      originalRemoveItem(key);
    });
    await user.click(screen.getByRole('button', { name: 'Confirm delete all event data' }));

    expect(screen.getByRole('status')).toHaveTextContent('could not be cleared');
    expect(screen.getByRole('button', { name: 'Confirm delete all event data' })).toBeVisible();
  });
});
