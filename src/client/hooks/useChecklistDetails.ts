import { useState, type Dispatch, type SetStateAction } from 'react';
import { z } from 'zod';
import type { Plan } from '../../shared/schemas/plan';
import { addDays } from '../../shared/dates';
import { updateWorkspace } from '../lib/storage';
import { TaskDetailSchema, type EventWorkspace, type TaskDetail } from '../lib/workspace';

const TaskDetailsSchema = z.array(TaskDetailSchema).max(100);

function initialDetails(plan: Plan, stored: readonly TaskDetail[]): TaskDetail[] {
  return plan.checklist.map((item, index) => {
    const saved = stored.find((detail) => detail.index === index);
    return (
      saved ?? {
        index,
        assignee: item.owner,
        priority: 'medium',
        dueDate: addDays(plan.request.date, -item.dueDaysBefore),
      }
    );
  });
}

interface SaveContext {
  readonly workspace: EventWorkspace | null;
  readonly details: TaskDetail[];
  readonly setMessage: Dispatch<SetStateAction<string>>;
}

interface ChecklistDetailsState {
  readonly details: TaskDetail[];
  readonly message: string;
  readonly change: (
    index: number,
    patch: Partial<Pick<TaskDetail, 'assignee' | 'priority' | 'dueDate'>>,
  ) => void;
  readonly save: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}

function saveDetails(event: React.SyntheticEvent<HTMLFormElement>, context: SaveContext): void {
  event.preventDefault();
  const workspace = context.workspace;
  if (!workspace) return;
  const parsed = TaskDetailsSchema.safeParse(context.details);
  if (!parsed.success) {
    context.setMessage('Check that each task has an owner, priority and valid due date.');
    return;
  }
  if (
    parsed.data.some(
      (detail) => detail.dueDate !== null && detail.dueDate > workspace.plan.request.date,
    )
  ) {
    context.setMessage('A task due date cannot be after the event date.');
    return;
  }
  if (!updateWorkspace(workspace.id, { taskDetails: parsed.data })) {
    context.setMessage('Task details could not be saved on this device.');
    return;
  }
  context.setMessage('Task details saved on this device.');
}

export function useChecklistDetails(workspace: EventWorkspace | null): ChecklistDetailsState {
  const [details, setDetails] = useState<TaskDetail[]>(() =>
    workspace ? initialDetails(workspace.plan, workspace.taskDetails) : [],
  );
  const [message, setMessage] = useState('');

  function change(
    index: number,
    patch: Partial<Pick<TaskDetail, 'assignee' | 'priority' | 'dueDate'>>,
  ): void {
    setDetails((current) =>
      current.map((detail) => (detail.index === index ? { ...detail, ...patch } : detail)),
    );
    setMessage('');
  }

  function save(event: React.SyntheticEvent<HTMLFormElement>): void {
    saveDetails(event, { workspace, details, setMessage });
  }

  return { details, message, change, save };
}
