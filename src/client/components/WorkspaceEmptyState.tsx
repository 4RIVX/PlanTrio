import type { PagePath } from '../../shared/routes';
import { PageLink } from './shell/PageLink';

interface Props {
  readonly title: string;
  readonly description: string;
  readonly onNavigate: (to: PagePath) => void;
}

export function WorkspaceEmptyState({ title, description, onNavigate }: Props): React.JSX.Element {
  return (
    <section className="dashboard-empty" aria-label="No active event">
      <p className="eyebrow">EVENT WORKSPACE</p>
      <h2>{title}</h2>
      <p>{description}</p>
      <PageLink to="/planner" onNavigate={onNavigate} className="button">
        Plan an event
      </PageLink>
    </section>
  );
}
