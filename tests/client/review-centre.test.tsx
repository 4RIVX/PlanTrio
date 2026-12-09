// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import { savePlan } from '../../src/client/lib/storage';
import type { Finding } from '../../src/shared/schemas/plan';
import { samplePlan } from '../support/fixtures';

beforeEach(() => {
  localStorage.clear();
});

describe('review centre summary', () => {
  it('uses the singular open-issue summary and area-specific next step', async () => {
    const plan = await samplePlan();
    const finding: Finding = {
      code: 'checklist-owner',
      area: 'checklist',
      severity: 'advice',
      message: 'A sound-check task needs an owner.',
      round: 0,
      source: 'rules',
      status: 'open',
    };
    savePlan({ ...plan, ledger: [finding], verdict: 'ready_with_notes' });
    window.history.replaceState(null, '', '/reviews');
    render(<App />);

    expect(screen.getByRole('heading', { name: '1 issue to review' })).toBeVisible();
    expect(
      screen.getByText('An unowned or late task can become a last-minute event-day issue.'),
    ).toBeInTheDocument();
  });
});
