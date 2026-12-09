import type { ChecklistItem } from '../../shared/schemas/plan';
import { TaskEditorRow } from './TaskEditorRow';
import type { TaskDetail } from '../lib/workspace';

interface Props {
  readonly items: readonly ChecklistItem[];
  readonly details: readonly TaskDetail[];
  readonly done: ReadonlySet<number>;
  readonly today: string;
  readonly onToggle: (index: number) => void;
  readonly onChange: (
    index: number,
    patch: Partial<Pick<TaskDetail, 'assignee' | 'priority' | 'dueDate'>>,
  ) => void;
}

export function ChecklistTaskList({
  items,
  details,
  done,
  today,
  onToggle,
  onChange,
}: Props): React.JSX.Element {
  return (
    <ol className="task-list">
      {items.map((item, index) => {
        const detail = details.find((entry) => entry.index === index);
        if (!detail) return null;
        return (
          <li key={`${item.topic}-${item.title}`}>
            <TaskEditorRow
              item={item}
              detail={detail}
              checked={done.has(index)}
              overdue={detail.dueDate !== null && detail.dueDate < today}
              onToggle={() => {
                onToggle(index);
              }}
              onChange={(patch) => {
                onChange(index, patch);
              }}
            />
          </li>
        );
      })}
    </ol>
  );
}

export function ChecklistProgress({
  completed,
  total,
}: {
  readonly completed: number;
  readonly total: number;
}): React.JSX.Element {
  return (
    <section className="checklist-summary" aria-label="Checklist progress">
      <div>
        <p className="eyebrow">EVENT PROGRESS</p>
        <strong>
          {String(completed)} / {String(total)} complete
        </strong>
      </div>
      <meter
        min={0}
        max={total}
        value={completed}
        aria-label={`${String(completed)} of ${String(total)} tasks complete`}
      />
    </section>
  );
}

export function ChecklistActions({ message }: { readonly message: string }): React.JSX.Element {
  return (
    <div className="task-editor__actions">
      <button type="submit" className="button">
        Save task details
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
