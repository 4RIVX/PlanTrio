import { useState } from 'react';
import { BUDGET_CATEGORIES, type BudgetCategory } from '../../shared/catalog/event-profiles';
import { BUDGET_CATEGORY_LABELS } from '../../shared/catalog/categories';
import { MAX_BUDGET_INR } from '../../shared/limits';
import { BudgetTable, type SpendDraft } from '../components/BudgetTable';
import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import { rupees } from '../lib/format';
import { loadActiveWorkspace, updateWorkspace } from '../lib/storage';
import { ActualSpendSchema } from '../lib/workspace';
import type { PagePath } from '../../shared/routes';

function initialDraft(
  actuals: readonly { category: BudgetCategory; amount: number }[],
): SpendDraft {
  return Object.fromEntries(
    BUDGET_CATEGORIES.map((category) => [
      category,
      String(actuals.find((actual) => actual.category === category)?.amount ?? ''),
    ]),
  ) as SpendDraft;
}

function parseActuals(
  draft: SpendDraft,
  updatedAt: string,
): { actuals: ReturnType<typeof ActualSpendSchema.parse>[]; invalid: BudgetCategory | null } {
  const actuals = [];
  for (const category of BUDGET_CATEGORIES) {
    const value = draft[category].trim();
    if (!value) continue;
    const parsed = ActualSpendSchema.safeParse({ category, amount: Number(value), updatedAt });
    if (!parsed.success) return { actuals: [], invalid: category };
    actuals.push(parsed.data);
  }
  return { actuals, invalid: null };
}

function BudgetMetrics({
  budget,
  actual,
  guests,
}: {
  readonly budget: number;
  readonly actual: number;
  readonly guests: number;
}): React.JSX.Element {
  const remaining = budget - actual;
  return (
    <section className="budget-metrics" aria-label="Budget summary">
      <article>
        <p>Planned budget</p>
        <strong>{rupees(budget)}</strong>
      </article>
      <article>
        <p>Actual spend</p>
        <strong>{rupees(actual)}</strong>
      </article>
      <article>
        <p>{remaining >= 0 ? 'Remaining' : 'Over budget'}</p>
        <strong>{rupees(Math.abs(remaining))}</strong>
      </article>
      <article>
        <p>Actual per guest</p>
        <strong>{rupees(Math.round(actual / guests))}</strong>
      </article>
      <meter
        min={0}
        max={budget}
        value={Math.min(actual, budget)}
        aria-label="Actual spend against the event budget"
      />
    </section>
  );
}

export function BudgetPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  const [draft, setDraft] = useState<SpendDraft>(() => initialDraft(workspace?.actuals ?? []));
  const [message, setMessage] = useState('');
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Your event budget will live here."
        description="Start with an agent-reviewed plan, then add real spending as it happens."
        onNavigate={onNavigate}
      />
    );
  }
  const active = workspace;

  const totalActual = active.actuals.reduce((sum, item) => sum + item.amount, 0);

  function change(category: BudgetCategory, value: string): void {
    setDraft((current) => ({ ...current, [category]: value }));
  }

  function saveActuals(event: React.SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();
    const result = parseActuals(draft, new Date().toISOString());
    if (result.invalid) {
      setMessage(
        `${BUDGET_CATEGORY_LABELS[result.invalid]} must be a whole amount from 0 to ${String(MAX_BUDGET_INR)}.`,
      );
      return;
    }
    if (!updateWorkspace(active.id, { actuals: result.actuals })) {
      setMessage('Spending could not be saved on this device.');
      return;
    }
    setMessage('Actual spending saved on this device.');
  }

  return (
    <div className="budget-workspace">
      <BudgetMetrics
        budget={active.plan.request.budget}
        actual={totalActual}
        guests={active.plan.request.guests}
      />
      <BudgetTable
        plan={active.plan}
        draft={draft}
        message={message}
        onChange={change}
        onSubmit={saveActuals}
      />
    </div>
  );
}
