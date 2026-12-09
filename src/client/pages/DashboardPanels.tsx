import type { PagePath } from '../../shared/routes';
import { EVENT_PROFILES } from '../../shared/catalog/event-profiles';
import { PageLink } from '../components/shell/PageLink';
import { longDate } from '../lib/format';
import type { EventWorkspace } from '../lib/workspace';

export interface Deadline {
  readonly title: string;
  readonly due: string;
  readonly owner: string;
  readonly index: number;
}

interface NavigationProps {
  readonly onNavigate: (to: PagePath) => void;
}

export function DeadlinesPanel({
  items,
  onNavigate,
}: NavigationProps & { readonly items: readonly Deadline[] }): React.JSX.Element {
  return (
    <section className="dashboard-panel" aria-labelledby="deadlines-title">
      <div className="dashboard-panel__head">
        <div>
          <p className="eyebrow">KEEP THE MOMENTUM</p>
          <h2 id="deadlines-title">Up next</h2>
        </div>
        <PageLink to="/plan" onNavigate={onNavigate}>
          View checklist
        </PageLink>
      </div>
      {items.length > 0 ? (
        <ol className="deadline-list">
          {items.map((item) => (
            <li key={item.index}>
              <span className="deadline-list__dot" aria-hidden="true" />
              <div>
                <h3>{item.title}</h3>
                <p>
                  {item.due} · {item.owner}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="dashboard-panel__empty">Every checklist item is marked complete.</p>
      )}
    </section>
  );
}

export function WorkspaceList({
  events,
  activeId,
  onChoose,
}: {
  readonly events: readonly EventWorkspace[];
  readonly activeId: string | null;
  readonly onChoose: (id: string) => void;
}): React.JSX.Element {
  return (
    <section className="workspace-library" aria-labelledby="workspace-library-title">
      <header className="workspace-library__head">
        <div>
          <p className="eyebrow">YOUR EVENTS · SAVED ON THIS DEVICE</p>
          <h2 id="workspace-library-title">Event library</h2>
        </div>
        <span className="workspace-library__count">{String(events.length)} / 20 plans</span>
      </header>
      {events.length > 0 ? (
        <ul className="workspace-library__list">
          {events.map((event) => {
            const profile = EVENT_PROFILES[event.plan.request.eventType];
            const selected = event.id === activeId;
            return (
              <li className="workspace-card" key={event.id}>
                <div className="workspace-card__copy">
                  <p className="workspace-card__eyebrow">
                    {profile.label} {selected && <span>· CURRENT</span>}
                  </p>
                  <h3>{longDate(event.plan.request.date)}</h3>
                  <p>
                    {String(event.plan.request.guests)} guests ·{' '}
                    {event.plan.verdict === 'ready' ? 'Review complete' : 'Review notes'}
                  </p>
                </div>
                <button
                  type="button"
                  className="button button--quiet workspace-card__open"
                  aria-pressed={selected}
                  onClick={() => {
                    onChoose(event.id);
                  }}
                >
                  {selected ? 'Open current plan' : 'Open event'}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="workspace-library__empty">Create an event plan to start your library.</p>
      )}
    </section>
  );
}

export function TeamPanel({ onNavigate }: NavigationProps): React.JSX.Element {
  return (
    <section className="dashboard-panel dashboard-panel--team" aria-labelledby="team-title">
      <p className="eyebrow">THREE ROLES, ONE PLAN</p>
      <h2 id="team-title">Your planning team</h2>
      <ul className="team-list">
        <li>
          <span className="team-list__number">01</span>
          <span>
            <strong>Mastermind</strong>
            <small>Frames the work and priorities</small>
          </span>
        </li>
        <li>
          <span className="team-list__number">02</span>
          <span>
            <strong>Workhorse</strong>
            <small>Builds the schedule and budget</small>
          </span>
        </li>
        <li>
          <span className="team-list__number">03</span>
          <span>
            <strong>Devil&apos;s Advocate</strong>
            <small>Finds gaps before event day</small>
          </span>
        </li>
      </ul>
      <PageLink to="/how-it-works" onNavigate={onNavigate}>
        See how the review works
      </PageLink>
    </section>
  );
}
