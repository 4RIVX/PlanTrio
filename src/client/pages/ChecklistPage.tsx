import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import {
  ChecklistActions,
  ChecklistProgress,
  ChecklistTaskList,
} from '../components/ChecklistTaskList';
import { useChecklist } from '../hooks/useChecklist';
import { useChecklistDetails } from '../hooks/useChecklistDetails';
import { loadActiveWorkspace } from '../lib/storage';
import type { PagePath } from '../../shared/routes';

export function ChecklistPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  const taskDetails = useChecklistDetails(workspace);
  const { done, toggle } = useChecklist();
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Your team checklist will appear here."
        description="Create an event plan to assign task owners, set due dates and track progress."
        onNavigate={onNavigate}
      />
    );
  }
  const completed = workspace.plan.checklist.filter((_, index) => done.has(index)).length;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="checklist-workspace">
      <ChecklistProgress completed={completed} total={workspace.plan.checklist.length} />
      <p className="checklist-privacy">
        Owner labels are saved on this device; this accountless workspace does not sync assignments
        to other people.
      </p>
      <form className="task-editor" onSubmit={taskDetails.save}>
        <ChecklistTaskList
          items={workspace.plan.checklist}
          details={taskDetails.details}
          done={done}
          today={today}
          onToggle={toggle}
          onChange={taskDetails.change}
        />
        <ChecklistActions message={taskDetails.message} />
      </form>
    </div>
  );
}
