// The active event plan, including saved local schedule and task overrides.
import type { PagePath } from '../../shared/routes';
import { PlanView } from '../components/plan/PlanView';
import { PageLink } from '../components/shell/PageLink';
import { PAGES } from '../config/pages';
import type { RunState } from '../hooks/usePlanRun';
import { loadActiveWorkspace } from '../lib/storage';

interface Props {
  readonly state: RunState;
  readonly onNavigate: (to: PagePath) => void;
}

function visiblePlan(state: RunState, saved: ReturnType<typeof loadActiveWorkspace>) {
  if (state.status === 'failed' || state.status === 'running') return saved?.plan ?? null;
  return state.plan;
}

export function MyPlanPage({ state, onNavigate }: Props): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  const plan = visiblePlan(state, workspace);
  if (plan) {
    const tools = [
      '/schedule',
      '/checklist',
      '/budget',
      '/vendors',
      '/reviews',
      '/reports',
    ] as const;
    return (
      <>
        {state.status === 'running' && (
          <p className="notice" role="status">
            The team is working on a new brief. Your saved event remains available.{' '}
            <PageLink to="/planner" onNavigate={onNavigate}>
              View agent activity
            </PageLink>
          </p>
        )}
        <nav className="plan-tools" aria-label="Manage this event">
          {tools.map((path) => (
            <PageLink key={path} to={path} onNavigate={onNavigate} className="button button--quiet">
              {PAGES[path].label}
            </PageLink>
          ))}
        </nav>
        <PlanView
          plan={plan}
          schedule={workspace?.schedule ?? plan.schedule}
          taskDetails={workspace?.taskDetails ?? []}
          takeFocus={false}
        />
      </>
    );
  }
  return (
    <p className="notice">
      No plan yet.{' '}
      <PageLink to="/planner" onNavigate={onNavigate}>
        Brief the team
      </PageLink>{' '}
      and your plan will be kept here, in this browser.
    </p>
  );
}
