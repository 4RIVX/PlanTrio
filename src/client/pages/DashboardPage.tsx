import type { Plan } from '../../shared/schemas/plan';
import type { PagePath } from '../../shared/routes';
import { EVENT_PROFILES } from '../../shared/catalog/event-profiles';
import { DeadlinesPanel, TeamPanel, WorkspaceList, type Deadline } from './DashboardPanels';
import { dueLabel, longDate, rupees } from '../lib/format';
import {
  loadActiveWorkspace,
  loadChecked,
  loadPlan,
  loadWorkspaces,
  selectWorkspace,
} from '../lib/storage';
import { PageLink } from '../components/shell/PageLink';
import type { RunState } from '../hooks/usePlanRun';

interface Props {
  readonly state: RunState;
  readonly onNavigate: (to: PagePath) => void;
}

function savedPlan(state: RunState): Plan | null {
  if (state.status === 'done' || state.status === 'idle') return state.plan ?? null;
  return loadPlan();
}

function deadlines(plan: Plan, checked: ReadonlySet<number>): Deadline[] {
  return plan.checklist
    .map((task, index) => ({
      title: task.title,
      due: dueLabel(plan.request.date, task.dueDaysBefore),
      owner: task.owner,
      index,
      days: task.dueDaysBefore,
    }))
    .filter((task) => !checked.has(task.index))
    .sort((left, right) => right.days - left.days)
    .slice(0, 3);
}

function EmptyDashboard({ onNavigate }: Pick<Props, 'onNavigate'>): React.JSX.Element {
  return (
    <section className="dashboard-empty" aria-labelledby="empty-title">
      <span className="dashboard-empty__mark" aria-hidden="true">
        ✦
      </span>
      <p className="eyebrow">A calmer way to plan</p>
      <h2 id="empty-title">Your next great event starts here.</h2>
      <p>
        Bring the date, guest count and budget. PlanTrio turns the brief into an actionable plan and
        checks it before you begin.
      </p>
      <PageLink to="/planner" onNavigate={onNavigate} className="button">
        Create your first plan
      </PageLink>
    </section>
  );
}

function EventSummary({
  plan,
  onNavigate,
}: {
  readonly plan: Plan;
  readonly onNavigate: Props['onNavigate'];
}): React.JSX.Element {
  const profile = EVENT_PROFILES[plan.request.eventType];
  return (
    <section className="event-summary" aria-labelledby="event-summary-title">
      <div className="event-summary__copy">
        <p className="eyebrow">ACTIVE EVENT · {profile.label.toUpperCase()}</p>
        <h2 id="event-summary-title">{profile.label}</h2>
        <p>
          {longDate(plan.request.date)} <span aria-hidden="true">·</span>{' '}
          {String(plan.request.guests)} guests
        </p>
      </div>
      <div className="event-summary__actions">
        <span className={`status-pill status-pill--${plan.verdict}`}>
          {plan.verdict === 'ready' ? 'Review complete' : 'Review notes'}
        </span>
        <PageLink to="/plan" onNavigate={onNavigate} className="button button--quiet">
          Open event plan
        </PageLink>
      </div>
    </section>
  );
}

function Metrics({
  plan,
  actualSpent,
  finished,
}: {
  readonly plan: Plan;
  readonly actualSpent: number;
  readonly finished: number;
}): React.JSX.Element {
  const utilisation = Math.round((actualSpent / plan.request.budget) * 100);
  return (
    <section className="metric-grid" aria-label="Event progress at a glance">
      <article className="metric-card">
        <p className="metric-card__label">Budget utilisation</p>
        <p className="metric-card__value">{String(utilisation)}%</p>
        <p className="metric-card__note">
          {rupees(actualSpent)} of {rupees(plan.request.budget)} ·{' '}
          {rupees(Math.round(actualSpent / plan.request.guests))} per guest
        </p>
        <meter
          min={0}
          max={plan.request.budget}
          value={Math.min(actualSpent, plan.request.budget)}
          aria-label={`${String(utilisation)} percent of budget used`}
        />
      </article>
      <article className="metric-card">
        <p className="metric-card__label">Checklist progress</p>
        <p className="metric-card__value">
          {String(finished)}
          <span> / {String(plan.checklist.length)}</span>
        </p>
        <meter
          min={0}
          max={plan.checklist.length}
          value={finished}
          aria-label={`${String(finished)} of ${String(plan.checklist.length)} tasks complete`}
        />
      </article>
      <article className="metric-card">
        <p className="metric-card__label">Run of show</p>
        <p className="metric-card__value">
          {String(plan.schedule.length)}
          <span> moments</span>
        </p>
        <p className="metric-card__note">Reviewed by the planning team</p>
      </article>
    </section>
  );
}

export function DashboardPage({ state, onNavigate }: Props): React.JSX.Element {
  const plan = savedPlan(state);
  if (!plan) return <EmptyDashboard onNavigate={onNavigate} />;

  const active = loadActiveWorkspace();
  const events = loadWorkspaces();
  const checked = new Set(loadChecked());
  const finished = plan.checklist.filter((_, index) => checked.has(index)).length;
  const actualSpent = active?.actuals.reduce((sum, item) => sum + item.amount, 0) ?? 0;
  const chooseWorkspace = (id: string): void => {
    if (selectWorkspace(id)) onNavigate('/plan');
  };

  return (
    <div className="dashboard">
      {state.status === 'running' && (
        <p className="dashboard__running" role="status">
          The agents are working on a new brief. Your saved event remains available below.
        </p>
      )}
      <EventSummary plan={plan} onNavigate={onNavigate} />
      <Metrics plan={plan} actualSpent={actualSpent} finished={finished} />
      <div className="dashboard__columns">
        <DeadlinesPanel items={deadlines(plan, checked)} onNavigate={onNavigate} />
        <TeamPanel onNavigate={onNavigate} />
      </div>
      <WorkspaceList events={events} activeId={active?.id ?? null} onChoose={chooseWorkspace} />
    </div>
  );
}
