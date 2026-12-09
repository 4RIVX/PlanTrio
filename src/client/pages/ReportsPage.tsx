import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import { ReportBudget, ReportMetrics } from '../components/ReportSections';
import { loadActiveWorkspace, loadChecked } from '../lib/storage';
import type { PagePath } from '../../shared/routes';

export function ReportsPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Event reports follow your plan."
        description="Progress, spend and review summaries are built from real records saved in this browser."
        onNavigate={onNavigate}
      />
    );
  }

  const done = loadChecked().filter((index) => index < workspace.plan.checklist.length).length;
  const actual = workspace.actuals.reduce((sum, item) => sum + item.amount, 0);
  const booked = workspace.vendors.filter((vendor) => vendor.bookingStatus === 'booked').length;
  const openFindings = workspace.plan.ledger.filter((finding) => finding.status === 'open').length;

  return (
    <article className="event-report">
      <header className="event-report__head">
        <div>
          <p className="eyebrow">PRIVATE WORKSPACE REPORT</p>
          <h2>{workspace.plan.summary}</h2>
          <p>Generated from event data stored on this device.</p>
        </div>
        <button
          type="button"
          className="button button--quiet no-print"
          onClick={() => {
            window.print();
          }}
        >
          Print report
        </button>
      </header>
      <ReportMetrics
        workspace={workspace}
        done={done}
        actual={actual}
        booked={booked}
        openFindings={openFindings}
      />
      <ReportBudget workspace={workspace} />
      <p className="report-note">
        Estimates and actuals are entered planning values, not verified invoices or payment records.
      </p>
    </article>
  );
}
