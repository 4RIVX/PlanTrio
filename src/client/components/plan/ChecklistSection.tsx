// The checklist, most urgent first, with tick-boxes that are remembered in this browser.
import type { ChecklistItem } from '../../../shared/schemas/plan';
import type { TaskDetail } from '../../lib/workspace';
import { useChecklist } from '../../hooks/useChecklist';
import { dueLabel, longDate } from '../../lib/format';

interface Props {
  readonly items: readonly ChecklistItem[];
  readonly eventDate: string;
  readonly taskDetails?: readonly TaskDetail[];
}

export function ChecklistSection({ items, eventDate, taskDetails = [] }: Props): React.JSX.Element {
  const { done, toggle } = useChecklist();
  const ordered = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => b.item.dueDaysBefore - a.item.dueDaysBefore);
  const finished = ordered.filter(({ index }) => done.has(index)).length;
  return (
    <section className="block" aria-labelledby="checklist-title">
      <h3 id="checklist-title" className="block__title">
        Checklist
      </h3>
      <p className="block__lead" role="status">
        {String(finished)} of {String(items.length)} done
      </p>
      <ul className="checklist">
        {ordered.map(({ item, index }) => {
          const detail = taskDetails.find((entry) => entry.index === index);
          const due = detail?.dueDate
            ? longDate(detail.dueDate)
            : dueLabel(eventDate, item.dueDaysBefore);
          return (
            <li key={`${item.topic}:${item.title}`} className="checklist__item">
              <label>
                <input
                  type="checkbox"
                  checked={done.has(index)}
                  onChange={() => {
                    toggle(index);
                  }}
                />
                <span className="checklist__text">
                  {item.title}
                  <span className="checklist__meta">
                    {due} · {detail?.assignee ?? item.owner}
                    {detail && ` · ${detail.priority} priority`}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
