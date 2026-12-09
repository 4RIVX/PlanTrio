import type { EventWorkspace } from '../lib/workspace';
import { useTimelineEditor } from '../hooks/useTimelineEditor';
import { longDate } from '../lib/format';
import { EVENT_PROFILES } from '../../shared/catalog/event-profiles';
import type { ScheduleConflict } from '../lib/timeline';
import { TimelineRows } from './TimelineRows';

function TimelineIssues({
  conflicts,
  invalidItems,
}: {
  readonly conflicts: readonly ScheduleConflict[];
  readonly invalidItems: readonly string[];
}): React.JSX.Element {
  return (
    <>
      {conflicts.length > 0 && (
        <ul className="timeline-alert" role="alert" aria-label="Schedule conflicts">
          {conflicts.map((conflict, index) => (
            <li key={`${conflict.first}-${conflict.second}-${String(index)}`}>
              {conflict.first} overlaps {conflict.second}.
            </li>
          ))}
        </ul>
      )}
      {invalidItems.length > 0 && (
        <p className="timeline-alert" role="alert">
          {invalidItems.join(', ')} must end after it starts.
        </p>
      )}
    </>
  );
}

function TimelineSaveControls({
  dirty,
  hasIssues,
  message,
}: {
  readonly dirty: boolean;
  readonly hasIssues: boolean;
  readonly message: string;
}): React.JSX.Element {
  return (
    <div className="timeline-editor__actions">
      <button type="submit" className="button" disabled={!dirty || hasIssues}>
        Save timeline
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

export function TimelineEditor({
  workspace,
}: {
  readonly workspace: EventWorkspace;
}): React.JSX.Element {
  const editor = useTimelineEditor(workspace);
  const hasIssues = editor.conflicts.length > 0 || editor.invalidItems.length > 0;
  return (
    <div className="timeline-page">
      <header className="timeline-page__intro">
        <p className="eyebrow">SINGLE-DAY EVENT TIMELINE</p>
        <h2>{EVENT_PROFILES[workspace.plan.request.eventType].label}</h2>
        <p>
          {longDate(workspace.plan.request.date)} · Drag items to swap time slots, or use the move
          controls.
        </p>
      </header>
      <form className="timeline-editor" onSubmit={editor.save}>
        <p className="timeline-editor__help" id="timeline-help">
          Time fields and move buttons work with a keyboard or touch. Dragging is an optional
          shortcut.
        </p>
        <TimelineIssues conflicts={editor.conflicts} invalidItems={editor.invalidItems} />
        <TimelineRows
          items={editor.draft}
          dragging={editor.dragging}
          onUpdate={editor.updateTime}
          onMove={editor.moveSlot}
          onDragStart={editor.startDragging}
          onDragEnd={editor.finishDragging}
          onDrop={editor.dropOn}
        />
        <TimelineSaveControls dirty={editor.dirty} hasIssues={hasIssues} message={editor.message} />
      </form>
    </div>
  );
}
