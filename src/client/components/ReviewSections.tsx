import type { Finding } from '../../shared/schemas/plan';
import { PageLink } from './shell/PageLink';
import type { ReviewSnapshot } from '../lib/workspace';
import type { PagePath } from '../../shared/routes';

function findingOutcome(status: Finding['status']): string {
  if (status === 'open') return 'Needs attention';
  if (status === 'fixed') return 'Fixed by Workhorse';
  return 'Repaired by rules';
}

function issueHeading(count: number): string {
  if (count === 0) return 'The plan has no open review findings';
  if (count === 1) return '1 issue to review';
  return `${String(count)} issues to review`;
}

function dateTimeLabel(dateTime: string): string {
  return new Date(dateTime).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

const REVIEW_GUIDANCE: Readonly<Record<Finding['area'], { why: string; next: string }>> = {
  schedule: {
    why: 'Timing gaps or overlaps can disrupt guest flow and vendor hand-offs.',
    next: 'Adjust the affected time slots in the event timeline, then review the run of show again.',
  },
  budget: {
    why: 'An allocation that misses the event limits can leave costs uncovered.',
    next: 'Compare the category estimate with the total budget and update the actuals when costs are confirmed.',
  },
  checklist: {
    why: 'An unowned or late task can become a last-minute event-day issue.',
    next: 'Add an owner and due date in the checklist, and confirm the task is tracked.',
  },
  risk: {
    why: 'A risk without a practical mitigation can still affect guests or suppliers.',
    next: 'Turn the mitigation into an assigned checklist item and confirm who will act on it.',
  },
};

function FindingCard({ finding }: { readonly finding: Finding }): React.JSX.Element {
  const guidance = REVIEW_GUIDANCE[finding.area];
  return (
    <article className="review-finding">
      <header className="review-finding__head">
        <p className="eyebrow">
          {finding.area} · {finding.severity}
        </p>
        <span className={`review-status review-status--${finding.status}`}>
          {findingOutcome(finding.status)}
        </span>
      </header>
      <h3>{finding.message}</h3>
      <div className="review-finding__guidance">
        <p>
          <strong>Why it matters</strong>
          {guidance.why}
        </p>
        <p>
          <strong>Suggested next step</strong>
          {guidance.next}
        </p>
      </div>
    </article>
  );
}

export function ReviewOverview({
  rounds,
  unresolved,
  onNavigate,
}: {
  readonly rounds: number;
  readonly unresolved: number;
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <section className="review-overview" aria-labelledby="review-overview-title">
      <div>
        <p className="eyebrow">DEVIL&apos;S ADVOCATE · {String(rounds)} REVIEW ROUNDS</p>
        <h2 id="review-overview-title">{issueHeading(unresolved)}</h2>
        <p>
          Findings below are from the saved plan. Suggested next steps are planning guidance, not
          vendor quotes or guarantees.
        </p>
      </div>
      <PageLink to="/plan" onNavigate={onNavigate} className="button button--quiet">
        Open event overview
      </PageLink>
    </section>
  );
}

export function AgentFlow(): React.JSX.Element {
  return (
    <section className="review-activity" aria-label="Agent review flow">
      <ol>
        <li>
          <span>01</span>
          <strong>Mastermind</strong>
          <small>Frames the plan</small>
        </li>
        <li>
          <span>02</span>
          <strong>Workhorse</strong>
          <small>Builds and revises</small>
        </li>
        <li>
          <span>03</span>
          <strong>Devil&apos;s Advocate</strong>
          <small>Checks and records findings</small>
        </li>
      </ol>
    </section>
  );
}

export function ReviewFindings({
  findings,
}: {
  readonly findings: readonly Finding[];
}): React.JSX.Element {
  return (
    <section className="review-findings" aria-labelledby="findings-title">
      <header>
        <p className="eyebrow">PLAN REVIEW</p>
        <h2 id="findings-title">Findings &amp; next steps</h2>
      </header>
      {findings.length > 0 ? (
        <ul>
          {findings.map((finding, index) => (
            <li key={`${finding.code}-${String(index)}`}>
              <FindingCard finding={finding} />
            </li>
          ))}
        </ul>
      ) : (
        <p>No findings were recorded for this plan.</p>
      )}
    </section>
  );
}

function reviewVerdictLabel(verdict: ReviewSnapshot['verdict']): string {
  return verdict === 'ready' ? 'Ready' : 'Ready with notes';
}

export function ReviewHistory({
  entries,
}: {
  readonly entries: readonly ReviewSnapshot[];
}): React.JSX.Element {
  return (
    <section className="review-history" aria-labelledby="review-history-title">
      <header>
        <p className="eyebrow">REVISION LOG</p>
        <h2 id="review-history-title">Review history</h2>
      </header>
      <ol>
        {[...entries].reverse().map((entry, index) => (
          <li key={`${entry.reviewedAt}-${String(index)}`}>
            <time dateTime={entry.reviewedAt}>{dateTimeLabel(entry.reviewedAt)}</time>
            <span>{reviewVerdictLabel(entry.verdict)}</span>
            <span>
              {String(entry.findings.length)} findings · {String(entry.rounds)} review rounds
            </span>
          </li>
        ))}
      </ol>
      <p>History is limited to the latest 20 saved reviews in this browser.</p>
    </section>
  );
}
