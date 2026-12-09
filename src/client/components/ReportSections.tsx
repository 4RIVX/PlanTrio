import type { EventWorkspace } from '../lib/workspace';
import { rupees } from '../lib/format';

interface MetricsProps {
  readonly workspace: EventWorkspace;
  readonly done: number;
  readonly actual: number;
  readonly booked: number;
  readonly openFindings: number;
}

export function ReportMetrics({
  workspace,
  done,
  actual,
  booked,
  openFindings,
}: MetricsProps): React.JSX.Element {
  return (
    <dl className="report-metrics">
      <div>
        <dt>Checklist progress</dt>
        <dd>
          {String(done)} / {String(workspace.plan.checklist.length)}
        </dd>
      </div>
      <div>
        <dt>Planned budget</dt>
        <dd>{rupees(workspace.plan.request.budget)}</dd>
      </div>
      <div>
        <dt>Actual spend</dt>
        <dd>{rupees(actual)}</dd>
      </div>
      <div>
        <dt>Vendor bookings</dt>
        <dd>
          {String(booked)} / {String(workspace.vendors.length)}
        </dd>
      </div>
      <div>
        <dt>Open review findings</dt>
        <dd>{String(openFindings)}</dd>
      </div>
      <div>
        <dt>Actual per guest</dt>
        <dd>{rupees(Math.round(actual / workspace.plan.request.guests))}</dd>
      </div>
    </dl>
  );
}

export function ReportBudget({
  workspace,
}: {
  readonly workspace: EventWorkspace;
}): React.JSX.Element {
  return (
    <section className="report-section" aria-labelledby="report-budget-title">
      <header>
        <p className="eyebrow">BUDGET CONTROL</p>
        <h2 id="report-budget-title">Planned categories and actual spend</h2>
      </header>
      <ul className="report-budget-list">
        {workspace.plan.budget.map((line) => {
          const spent =
            workspace.actuals.find((entry) => entry.category === line.category)?.amount ?? 0;
          return (
            <li key={line.category}>
              <div>
                <strong>{line.category}</strong>
                <span>
                  {rupees(spent)} actual / {rupees(line.amount)} planned
                </span>
              </div>
              <meter
                min={0}
                max={Math.max(line.amount, spent, 1)}
                value={spent}
                aria-label={`${line.category} actual compared with planned`}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
