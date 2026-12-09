import type { ScheduleItem } from '../../shared/schemas/plan';

interface Props {
  readonly item: ScheduleItem;
  readonly index: number;
  readonly count: number;
  readonly dragging: boolean;
  readonly onUpdate: (index: number, field: 'start' | 'end', value: string) => void;
  readonly onMove: (from: number, to: number) => void;
  readonly onDragStart: (index: number) => void;
  readonly onDrop: (index: number) => void;
  readonly onDragEnd: () => void;
}

function TimelineHandle({
  title,
  index,
  onDragStart,
  onDrop,
  onDragEnd,
}: Pick<Props, 'index' | 'onDragStart' | 'onDrop' | 'onDragEnd'> & {
  readonly title: string;
}): React.JSX.Element {
  return (
    <button
      type="button"
      className="timeline-row__handle"
      draggable
      aria-label={`Drag ${title} to swap time slots`}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        onDragStart(index);
      }}
      onDragOver={(event) => {
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop(index);
      }}
      onDragEnd={onDragEnd}
    >
      <span aria-hidden="true">⠿</span>
    </button>
  );
}

function TimeField({
  label,
  value,
  index,
  onUpdate,
}: {
  readonly label: 'Start' | 'End';
  readonly value: string;
  readonly index: number;
  readonly onUpdate: Props['onUpdate'];
}): React.JSX.Element {
  const field = label.toLowerCase() as 'start' | 'end';
  return (
    <label className="timeline-row__field">
      <span>{label}</span>
      <input
        type="time"
        required
        value={value}
        onChange={(event) => {
          onUpdate(index, field, event.currentTarget.value);
        }}
      />
    </label>
  );
}

function MoveControls({
  title,
  index,
  count,
  onMove,
}: Pick<Props, 'index' | 'count' | 'onMove'> & { readonly title: string }): React.JSX.Element {
  return (
    <div className="timeline-row__moves">
      <button
        type="button"
        className="icon-button"
        aria-label={`Move ${title} earlier`}
        disabled={index === 0}
        onClick={() => {
          onMove(index, index - 1);
        }}
      >
        ↑
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={`Move ${title} later`}
        disabled={index === count - 1}
        onClick={() => {
          onMove(index, index + 1);
        }}
      >
        ↓
      </button>
    </div>
  );
}

export function TimelineRow({
  item,
  index,
  count,
  dragging,
  onUpdate,
  onMove,
  onDragStart,
  onDrop,
  onDragEnd,
}: Props): React.JSX.Element {
  return (
    <li className={`timeline-row${dragging ? ' timeline-row--dragging' : ''}`}>
      <div className="timeline-row__heading">
        <TimelineHandle
          title={item.title}
          index={index}
          onDragStart={onDragStart}
          onDrop={onDrop}
          onDragEnd={onDragEnd}
        />
        <div>
          <h3>{item.title}</h3>
          <p>{item.kind}</p>
        </div>
      </div>
      <TimeField label="Start" value={item.start} index={index} onUpdate={onUpdate} />
      <TimeField label="End" value={item.end} index={index} onUpdate={onUpdate} />
      <MoveControls title={item.title} index={index} count={count} onMove={onMove} />
    </li>
  );
}
