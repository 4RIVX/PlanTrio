// Event workspaces stay in this browser. Every saved entry is validated again on load.
import { PlanSchema, type Plan } from '../../shared/schemas/plan';
import { logger } from './logger';
import { read, write } from './browser-storage';
import {
  EventWorkspaceSchema,
  MAX_SAVED_EVENTS,
  type ActualSpend,
  type TaskDetail,
  type EventWorkspace,
  type WorkspaceStore,
  type Vendor,
} from './workspace';
import {
  activeWorkspace,
  CHECKED_KEY,
  makeWorkspace,
  normalizedChecked,
  notifyWorkspaceChange,
  PLAN_KEY,
  readStore,
  reviewSnapshot,
  WORKSPACE_CHANGE_EVENT,
  WORKSPACE_KEY,
} from './workspace-store';

export { WORKSPACE_CHANGE_EVENT };

export function loadWorkspaces(): EventWorkspace[] {
  return [...readStore().events].sort(
    (left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt),
  );
}

export function loadActiveWorkspace(): EventWorkspace | null {
  return activeWorkspace(readStore());
}

export function selectWorkspace(id: string): boolean {
  const store = readStore();
  const selected = store.events.find((event) => event.id === id);
  if (!selected) return false;
  write(WORKSPACE_KEY, { ...store, activeId: id });
  write(PLAN_KEY, selected.plan);
  write(CHECKED_KEY, normalizedChecked(selected.checked, selected.plan));
  notifyWorkspaceChange();
  return true;
}

export function loadPlan(): Plan | null {
  const workspace = loadActiveWorkspace();
  if (workspace) return workspace.plan;
  const parsed = PlanSchema.safeParse(read(PLAN_KEY));
  return parsed.success ? parsed.data : null;
}

function reviseWorkspace(existing: EventWorkspace, plan: Plan): EventWorkspace {
  const now = new Date().toISOString();
  return EventWorkspaceSchema.parse({
    ...existing,
    updatedAt: now,
    plan,
    checked: [],
    schedule: plan.schedule,
    taskDetails: [],
    reviewHistory: [...existing.reviewHistory, reviewSnapshot(plan, now)].slice(-20),
  });
}

export function savePlan(plan: Plan, workspaceId?: string): void {
  const parsedPlan = PlanSchema.safeParse(plan);
  if (!parsedPlan.success) {
    logger.warn('refused to save an invalid event plan');
    return;
  }
  const current = readStore();
  const existing = current.events.find((event) => event.id === workspaceId);
  const workspace = existing
    ? reviseWorkspace(existing, parsedPlan.data)
    : makeWorkspace(parsedPlan.data);
  const events = existing
    ? current.events.map((event) => (event.id === existing.id ? workspace : event))
    : [workspace, ...current.events].slice(0, MAX_SAVED_EVENTS);
  const store: WorkspaceStore = {
    version: 1,
    activeId: workspace.id,
    events,
  };
  write(WORKSPACE_KEY, store);
  write(PLAN_KEY, parsedPlan.data);
  write(CHECKED_KEY, []);
  notifyWorkspaceChange();
}

export interface WorkspaceDataPatch {
  readonly schedule?: EventWorkspace['schedule'];
  readonly taskDetails?: TaskDetail[];
  readonly vendors?: Vendor[];
  readonly actuals?: ActualSpend[];
}

export function updateWorkspace(id: string, patch: WorkspaceDataPatch): boolean {
  const store = readStore();
  const current = store.events.find((event) => event.id === id);
  if (!current) return false;
  const updated = EventWorkspaceSchema.safeParse({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  if (!updated.success) {
    logger.warn('refused invalid local event changes', updated.error);
    return false;
  }
  const nextStore: WorkspaceStore = {
    ...store,
    events: store.events.map((event) => (event.id === id ? updated.data : event)),
  };
  if (!write(WORKSPACE_KEY, nextStore)) return false;
  notifyWorkspaceChange();
  return true;
}

/** Indexes of checklist items marked complete for the active event. */
export function loadChecked(): number[] {
  const workspace = loadActiveWorkspace();
  if (workspace) return normalizedChecked(workspace.checked, workspace.plan);
  const stored = read(CHECKED_KEY);
  const plan = loadPlan();
  return plan ? normalizedChecked(stored, plan) : [];
}

export function saveChecked(checked: readonly number[]): void {
  const store = readStore();
  const active = activeWorkspace(store);
  if (!active) {
    write(CHECKED_KEY, checked);
    return;
  }
  const validChecked = normalizedChecked(checked, active.plan);
  const updatedAt = new Date().toISOString();
  const updatedStore: WorkspaceStore = {
    ...store,
    events: store.events.map((event) =>
      event.id === active.id ? { ...event, checked: validChecked, updatedAt } : event,
    ),
  };
  write(WORKSPACE_KEY, updatedStore);
  write(CHECKED_KEY, validChecked);
}

export function clearWorkspaceData(): boolean {
  try {
    for (const key of [PLAN_KEY, CHECKED_KEY, WORKSPACE_KEY]) localStorage.removeItem(key);
  } catch (error) {
    logger.warn('could not clear local workspace data', error);
    notifyWorkspaceChange();
    return false;
  }
  notifyWorkspaceChange();
  return true;
}
