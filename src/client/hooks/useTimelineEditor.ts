import { useState, type Dispatch, type SetStateAction } from 'react';
import { z } from 'zod';
import { ScheduleItemSchema, type ScheduleItem } from '../../shared/schemas/plan';
import { updateWorkspace } from '../lib/storage';
import {
  findScheduleConflicts,
  invalidScheduleItems,
  moveScheduleSlot,
  type ScheduleConflict,
} from '../lib/timeline';
import type { EventWorkspace } from '../lib/workspace';

const EditableScheduleSchema = z.array(ScheduleItemSchema).min(1).max(100);

interface SaveContext {
  readonly workspace: EventWorkspace;
  readonly draft: ScheduleItem[];
  readonly invalidItems: string[];
  readonly conflicts: ScheduleConflict[];
  readonly setDraft: Dispatch<SetStateAction<ScheduleItem[]>>;
  readonly setMessage: Dispatch<SetStateAction<string>>;
}

interface DraftState {
  readonly draft: ScheduleItem[];
  readonly conflicts: ScheduleConflict[];
  readonly invalidItems: string[];
  readonly dirty: boolean;
  readonly setDraft: Dispatch<SetStateAction<ScheduleItem[]>>;
  readonly updateTime: (index: number, field: 'start' | 'end', value: string) => void;
  readonly moveSlot: (from: number, to: number) => void;
}

interface DragState {
  readonly dragging: number | null;
  readonly startDragging: (index: number) => void;
  readonly finishDragging: () => void;
  readonly dropOn: (target: number) => void;
}

type MoveSlot = DraftState['moveSlot'];

interface TimelineEditorState extends DraftState, DragState {
  readonly message: string;
  readonly save: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}

function saveTimeline(event: React.SyntheticEvent<HTMLFormElement>, context: SaveContext): void {
  event.preventDefault();
  const parsed = EditableScheduleSchema.safeParse(context.draft);
  if (!parsed.success || context.invalidItems.length > 0) {
    context.setMessage('Every timeline item needs a valid end time after its start time.');
    return;
  }
  if (context.conflicts.length > 0) {
    context.setMessage('Resolve the overlapping time slots before saving the timeline.');
    return;
  }
  if (!updateWorkspace(context.workspace.id, { schedule: parsed.data })) {
    context.setMessage('The timeline could not be saved on this device.');
    return;
  }
  context.setDraft(parsed.data);
  context.setMessage('Timeline saved on this device.');
}

function useScheduleDraft(
  workspace: EventWorkspace,
  setMessage: Dispatch<SetStateAction<string>>,
): DraftState {
  const [draft, setDraft] = useState(workspace.schedule);
  const conflicts = findScheduleConflicts(draft);
  const invalidItems = invalidScheduleItems(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(workspace.schedule);

  function updateTime(index: number, field: 'start' | 'end', value: string): void {
    setDraft((items) =>
      items.map((item, current) => (current === index ? { ...item, [field]: value } : item)),
    );
    setMessage('');
  }

  function moveSlot(from: number, to: number): void {
    setDraft((items) => moveScheduleSlot(items, from, to));
    setMessage('');
  }

  return { draft, conflicts, invalidItems, dirty, setDraft, updateTime, moveSlot };
}

function useTimelineDragging(moveSlot: MoveSlot): DragState {
  const [dragging, setDragging] = useState<number | null>(null);
  function startDragging(index: number): void {
    setDragging(index);
  }

  function finishDragging(): void {
    setDragging(null);
  }

  function dropOn(target: number): void {
    if (dragging !== null) moveSlot(dragging, target);
    finishDragging();
  }

  return { dragging, startDragging, finishDragging, dropOn };
}

function useSaveTimeline(
  workspace: EventWorkspace,
  draft: DraftState,
  setMessage: Dispatch<SetStateAction<string>>,
): TimelineEditorState['save'] {
  return (event) => {
    saveTimeline(event, {
      workspace,
      draft: draft.draft,
      invalidItems: draft.invalidItems,
      conflicts: draft.conflicts,
      setDraft: draft.setDraft,
      setMessage,
    });
  };
}

export function useTimelineEditor(workspace: EventWorkspace): TimelineEditorState {
  const [message, setMessage] = useState('');
  const draft = useScheduleDraft(workspace, setMessage);
  const dragging = useTimelineDragging(draft.moveSlot);
  const save = useSaveTimeline(workspace, draft, setMessage);

  return {
    ...draft,
    ...dragging,
    message,
    save,
  };
}
