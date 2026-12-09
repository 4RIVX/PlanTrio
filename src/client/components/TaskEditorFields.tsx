import type { TaskDetail } from '../lib/workspace';

interface Props {
  readonly detail: TaskDetail;
  readonly onChange: (
    patch: Partial<Pick<TaskDetail, 'assignee' | 'priority' | 'dueDate'>>,
  ) => void;
}

const PRIORITIES = ['low', 'medium', 'high'] as const;

export function TaskEditorFields({ detail, onChange }: Props): React.JSX.Element {
  return (
    <div className="task-card__fields">
      <label>
        Owner
        <input
          maxLength={40}
          required
          value={detail.assignee}
          onChange={(event) => {
            onChange({ assignee: event.currentTarget.value });
          }}
        />
      </label>
      <label>
        Priority
        <select
          value={detail.priority}
          onChange={(event) => {
            onChange({ priority: event.currentTarget.value as TaskDetail['priority'] });
          }}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </label>
      <label>
        Due date
        <input
          type="date"
          value={detail.dueDate ?? ''}
          onChange={(event) => {
            onChange({ dueDate: event.currentTarget.value || null });
          }}
        />
      </label>
    </div>
  );
}
