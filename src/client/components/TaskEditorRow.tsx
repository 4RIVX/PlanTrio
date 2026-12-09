import type { ChecklistItem } from '../../shared/schemas/plan';
import type { TaskDetail } from '../lib/workspace';
import { TaskEditorFields } from './TaskEditorFields';

interface Props {
  readonly item: ChecklistItem;
  readonly detail: TaskDetail;
  readonly checked: boolean;
  readonly overdue: boolean;
  readonly onToggle: () => void;
  readonly onChange: (
    patch: Partial<Pick<TaskDetail, 'assignee' | 'priority' | 'dueDate'>>,
  ) => void;
}

export function TaskEditorRow({
  item,
  detail,
  checked,
  overdue,
  onToggle,
  onChange,
}: Props): React.JSX.Element {
  return (
    <article className={`task-card${checked ? ' task-card--done' : ''}`}>
      <header className="task-card__head">
        <label className="task-card__complete">
          <input type="checkbox" checked={checked} onChange={onToggle} />
          <span className="visually-hidden">Mark {item.title} complete</span>
        </label>
        <div>
          <p className="eyebrow">{item.topic}</p>
          <h3>{item.title}</h3>
          {overdue && !checked && <p className="task-card__warning">Past due</p>}
        </div>
      </header>
      <TaskEditorFields detail={detail} onChange={onChange} />
    </article>
  );
}
