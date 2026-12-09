import type { BudgetCategory } from '../../shared/catalog/event-profiles';
import { BUDGET_CATEGORIES } from '../../shared/catalog/event-profiles';
import { BUDGET_CATEGORY_LABELS } from '../../shared/catalog/categories';
import { MAX_BUDGET_INR } from '../../shared/limits';
import type { Plan } from '../../shared/schemas/plan';
import { rupees } from '../lib/format';

export type SpendDraft = Record<BudgetCategory, string>;

interface Props {
  readonly plan: Plan;
  readonly draft: SpendDraft;
  readonly message: string;
  readonly onChange: (category: BudgetCategory, value: string) => void;
  readonly onSubmit: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}

function CategoryRow({
  category,
  plannedAmount,
  value,
  onChange,
}: {
  readonly category: BudgetCategory;
  readonly plannedAmount: number;
  readonly value: string;
  readonly onChange: (category: BudgetCategory, value: string) => void;
}): React.JSX.Element {
  const actualAmount = Number(value || 0);
  return (
    <tr>
      <th scope="row">{BUDGET_CATEGORY_LABELS[category]}</th>
      <td>{rupees(plannedAmount)}</td>
      <td>
        <label className="visually-hidden" htmlFor={`actual-${category}`}>
          {BUDGET_CATEGORY_LABELS[category]} actual spending
        </label>
        <input
          id={`actual-${category}`}
          type="number"
          min={0}
          max={MAX_BUDGET_INR}
          step={1}
          value={value}
          onChange={(event) => {
            onChange(category, event.currentTarget.value);
          }}
        />
      </td>
      <td>{rupees(actualAmount - plannedAmount)}</td>
    </tr>
  );
}

export function BudgetTable({
  plan,
  draft,
  message,
  onChange,
  onSubmit,
}: Props): React.JSX.Element {
  const planned = new Map(plan.budget.map((line) => [line.category, line.amount]));
  return (
    <section className="budget-table" aria-labelledby="budget-table-title">
      <header className="budget-table__head">
        <div>
          <p className="eyebrow">PLAN VS REALITY</p>
          <h2 id="budget-table-title">Category breakdown</h2>
        </div>
        <p>Planned values come from the agent plan; actuals are entered by you.</p>
      </header>
      <form onSubmit={onSubmit}>
        <div className="budget-table__scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Planned</th>
                <th scope="col">Actual</th>
                <th scope="col">Difference</th>
              </tr>
            </thead>
            <tbody>
              {BUDGET_CATEGORIES.map((category) => (
                <CategoryRow
                  key={category}
                  category={category}
                  plannedAmount={planned.get(category) ?? 0}
                  value={draft[category]}
                  onChange={onChange}
                />
              ))}
            </tbody>
          </table>
        </div>
        <div className="budget-table__actions">
          <button type="submit" className="button">
            Save actual spend
          </button>
          <p role="status" aria-live="polite">
            {message}
          </p>
        </div>
      </form>
    </section>
  );
}
