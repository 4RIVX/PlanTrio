import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import { TimelineEditor } from '../components/TimelineEditor';
import { loadActiveWorkspace } from '../lib/storage';
import type { PagePath } from '../../shared/routes';

export function SchedulePage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Start with an event plan."
        description="Your event timeline appears here after the three agents build and review it."
        onNavigate={onNavigate}
      />
    );
  }
  return <TimelineEditor workspace={workspace} />;
}
