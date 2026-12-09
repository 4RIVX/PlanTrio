// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import { loadActiveWorkspace, loadWorkspaces, savePlan } from '../../src/client/lib/storage';
import type { Finding } from '../../src/shared/schemas/plan';
import { samplePlan } from '../support/fixtures';

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Expected the requested control to exist');
  return value;
}

function openApp(path: string): void {
  window.history.replaceState(null, '', path);
  render(<App />);
}

async function seedEvent(): Promise<void> {
  savePlan(await samplePlan());
}

beforeEach(() => {
  localStorage.clear();
});

describe('event operations', () => {
  it('saves actual spend without changing the agent budget', async () => {
    const user = userEvent.setup();
    await seedEvent();
    const planned = loadActiveWorkspace()?.plan.budget;
    openApp('/budget');
    const actualInput = required(
      screen.getAllByRole('spinbutton', { name: /actual spending/ }).at(0),
    );
    await user.type(actualInput, '1250');
    await user.click(screen.getByRole('button', { name: 'Save actual spend' }));

    expect(loadActiveWorkspace()?.actuals[0]?.amount).toBe(1250);
    expect(loadActiveWorkspace()?.plan.budget).toEqual(planned);
  });

  it('persists task owner, priority, due date and completion for the active event', async () => {
    const user = userEvent.setup();
    await seedEvent();
    openApp('/checklist');
    const owner = required(screen.getAllByRole('textbox', { name: 'Owner' }).at(0));
    const priority = required(screen.getAllByLabelText('Priority').at(0));
    const dueDate = required(screen.getAllByLabelText('Due date').at(0));
    const complete = required(screen.getAllByRole('checkbox').at(0));
    fireEvent.change(owner, { target: { value: 'Riya' } });
    fireEvent.change(priority, { target: { value: 'high' } });
    fireEvent.change(dueDate, { target: { value: '2026-12-15' } });
    await user.click(complete);
    await user.click(screen.getByRole('button', { name: 'Save task details' }));

    expect(loadActiveWorkspace()?.taskDetails[0]).toMatchObject({
      assignee: 'Riya',
      priority: 'high',
      dueDate: '2026-12-15',
    });
    expect(loadActiveWorkspace()?.checked).toContain(0);
  });

  it('adds a vendor locally and tracks booking and payment status', async () => {
    const user = userEvent.setup();
    await seedEvent();
    openApp('/vendors');
    await user.type(screen.getByRole('textbox', { name: 'Vendor name' }), 'North Star Catering');
    await user.type(screen.getByRole('textbox', { name: /Contact person/ }), 'Alisha');
    await user.type(screen.getByRole('textbox', { name: /Email/ }), 'events@example.test');
    await user.type(screen.getByRole('textbox', { name: /Phone/ }), '+919876543210');
    await user.type(screen.getByRole('spinbutton', { name: 'Estimated cost (₹)' }), '7400');
    await user.click(screen.getByRole('button', { name: 'Add vendor' }));
    fireEvent.change(screen.getByLabelText('Booking status'), { target: { value: 'booked' } });
    fireEvent.change(screen.getByLabelText('Payment status'), {
      target: { value: 'deposit_paid' },
    });

    expect(loadActiveWorkspace()?.vendors[0]).toMatchObject({
      name: 'North Star Catering',
      estimate: 7400,
      bookingStatus: 'booked',
      paymentStatus: 'deposit_paid',
    });
    expect(screen.getByText('events@example.test')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove North Star Catering' }));
    expect(loadActiveWorkspace()?.vendors).toEqual([]);
  });

  it('keeps invalid vendor email details out of the local event', async () => {
    await seedEvent();
    openApp('/vendors');
    fireEvent.change(screen.getByRole('textbox', { name: 'Vendor name' }), {
      target: { value: 'Unverified contact' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Email/ }), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Estimated cost (₹)' }), {
      target: { value: '1200' },
    });
    const form = screen.getByRole('button', { name: 'Add vendor' }).closest('form');
    if (!form) throw new Error('Expected the vendor form');
    fireEvent.submit(form);

    expect(loadActiveWorkspace()?.vendors).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Check the vendor name');
  });

  it('shows saved Devil’s Advocate findings with area guidance and review history', async () => {
    const plan = await samplePlan();
    const findings: Finding[] = [
      {
        code: 'budget-check',
        area: 'budget',
        severity: 'advice',
        message: 'Confirm the catering estimate with the supplier.',
        round: 0,
        source: 'rules',
        status: 'open',
      },
      {
        code: 'schedule-check',
        area: 'schedule',
        severity: 'blocking',
        message: 'The stage transition needs more time.',
        round: 0,
        source: 'rules',
        status: 'fixed',
      },
      {
        code: 'checklist-check',
        area: 'checklist',
        severity: 'advice',
        message: 'Add an owner to the sound check.',
        round: 1,
        source: 'ai',
        status: 'repaired',
      },
      {
        code: 'risk-check',
        area: 'risk',
        severity: 'advice',
        message: 'Plan for a power interruption.',
        round: 1,
        source: 'rules',
        status: 'open',
      },
    ];
    const reviewedPlan = { ...plan, ledger: findings, verdict: 'ready_with_notes' as const };
    savePlan(reviewedPlan);
    const workspaceId = loadActiveWorkspace()?.id;
    if (!workspaceId) throw new Error('Expected the review to belong to a workspace');
    savePlan({ ...reviewedPlan, verdict: 'ready' }, workspaceId);
    openApp('/reviews');

    expect(screen.getByRole('heading', { name: '2 issues to review' })).toBeInTheDocument();
    expect(screen.getByText(findings[0]?.message ?? '')).toBeInTheDocument();
    expect(screen.getByText('Fixed by Workhorse')).toBeInTheDocument();
    expect(screen.getByText('Repaired by rules')).toBeInTheDocument();
    expect(screen.getAllByText('Suggested next step')).toHaveLength(4);
    expect(screen.getByRole('heading', { name: 'Review history' })).toBeInTheDocument();
    expect(screen.getByText('Ready with notes')).toBeInTheDocument();
    expect(screen.getByText('Ready', { selector: 'span' })).toBeInTheDocument();
  });

  it('explains an empty review ledger when no findings were recorded', async () => {
    savePlan({ ...(await samplePlan()), ledger: [], verdict: 'ready' });
    openApp('/reviews');

    expect(
      screen.getByRole('heading', { name: 'The plan has no open review findings' }),
    ).toBeVisible();
    expect(screen.getByText('No findings were recorded for this plan.')).toBeInTheDocument();
    expect(screen.getByText('Ready', { selector: 'span' })).toBeInTheDocument();
  });

  it('requires confirmation before clearing all local events', async () => {
    const user = userEvent.setup();
    await seedEvent();
    openApp('/settings');
    await user.click(screen.getByRole('button', { name: 'Clear local event data' }));
    expect(screen.getByText(/This cannot be undone/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm delete all event data' }));

    expect(loadWorkspaces()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Local event data cleared');
  });
});
