// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BUDGET_CATEGORIES } from '../../src/shared/catalog/event-profiles';
import { BUDGET_CATEGORY_LABELS } from '../../src/shared/catalog/categories';
import { App } from '../../src/client/App';
import { loadActiveWorkspace, savePlan } from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

function openBudget(): void {
  window.history.replaceState(null, '', '/budget');
  render(<App />);
}

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Expected the requested budget control');
  return value;
}

beforeEach(() => {
  localStorage.clear();
});

describe('budget input validation', () => {
  it('uses zero when a planned category is missing from the generated plan', async () => {
    const plan = await samplePlan();
    const partialPlan = { ...plan, budget: plan.budget.slice(0, 1) };
    const missing = BUDGET_CATEGORIES.find(
      (category) => !partialPlan.budget.some((line) => line.category === category),
    );
    if (!missing) throw new Error('Expected a category outside the partial plan');
    savePlan(partialPlan);
    openBudget();

    const row = screen.getByRole('row', { name: new RegExp(BUDGET_CATEGORY_LABELS[missing]) });
    expect(row).toHaveTextContent('₹0');
  });

  it('rejects fractional and negative actuals, and safely saves an empty category', async () => {
    savePlan(await samplePlan());
    openBudget();
    const input = required(screen.getAllByRole('spinbutton', { name: /actual spending/ }).at(0));
    const form = screen.getByRole('button', { name: 'Save actual spend' }).closest('form');
    if (!form) throw new Error('Expected the budget form');

    fireEvent.change(input, { target: { value: '12.5' } });
    fireEvent.submit(form);
    expect(screen.getByRole('status')).toHaveTextContent('whole amount');
    expect(loadActiveWorkspace()?.actuals).toEqual([]);

    fireEvent.change(input, { target: { value: '-1' } });
    fireEvent.submit(form);
    expect(screen.getByRole('status')).toHaveTextContent('whole amount');

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.submit(form);
    expect(screen.getByRole('status')).toHaveTextContent('Actual spending saved');
    expect(loadActiveWorkspace()?.actuals).toEqual([]);
  });
});
