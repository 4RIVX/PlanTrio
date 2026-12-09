import type { ScheduleItem } from '../../shared/schemas/plan';
import { TimelineRow } from './TimelineRow';

interface Props {
  readonly items: readonly ScheduleItem[];
  readonly dragging: number | null;
  readonly onUpdate: (index: number, field: 'start' | 'end', value: string) => void;
  readonly onMove: (from: number, to: number) => void;
  readonly onDragStart: (index: number) => void;
  readonly onDragEnd: () => void;
  readonly onDrop: (target: number) => void;
}

export function TimelineRows({
  items,
  dragging,
  onUpdate,
  onMove,
  onDragStart,
  onDragEnd,
  onDrop,
}: Props): React.JSX.Element {
  return (
    <ol className="timeline-list" aria-describedby="timeline-help">
      {items.map((item, index) => (
        <TimelineRow
          key={`${item.title}-${item.kind}-${item.start}`}
          item={item}
          index={index}
          count={items.length}
          dragging={dragging === index}
          onUpdate={onUpdate}
          onMove={onMove}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDrop={onDrop}
        />
      ))}
    </ol>
  );
}
