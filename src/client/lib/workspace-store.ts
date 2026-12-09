import { PlanSchema, type Plan } from '../../shared/schemas/plan';
import { read, write } from './browser-storage';
import {
  EventWorkspaceSchema,
  WorkspaceStoreSchema,
  type EventWorkspace,
  type ReviewSnapshot,
  type WorkspaceStore,
} from './workspace';

export const PLAN_KEY = 'plantrio:plan';
export const CHECKED_KEY = 'plantrio:checked';
export const WORKSPACE_KEY = 'plantrio:workspaces';
export const WORKSPACE_CHANGE_EVENT = 'plantrio:workspace-change';

let localIdSequence = 0;

export function normalizedChecked(stored: unknown, plan: Plan): number[] {
  if (!Array.isArray(stored)) return [];
  return [
    ...new Set(
      stored.filter(
        (value): value is number =>
          typeof value === 'number' &&
          Number.isInteger(value) &&
          value >= 0 &&
          value < plan.checklist.length &&
          value <= 999,
      ),
    ),
  ].slice(0, 1000);
}

function newEventId(): string {
  if (typeof crypto !== 'undefined') {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return `event-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  }
  localIdSequence += 1;
  return `event-${Date.now().toString(36)}-${localIdSequence.toString(36)}`;
}

export function reviewSnapshot(plan: Plan, reviewedAt: string): ReviewSnapshot {
  return {
    reviewedAt,
    verdict: plan.verdict,
    rounds: plan.rounds,
    findings: plan.ledger,
  };
}

export function makeWorkspace(plan: Plan, id = newEventId()): EventWorkspace {
  const now = new Date().toISOString();
  return EventWorkspaceSchema.parse({
    id,
    createdAt: now,
    updatedAt: now,
    plan,
    checked: [],
    schedule: plan.schedule,
    taskDetails: [],
    vendors: [],
    actuals: [],
    reviewHistory: [reviewSnapshot(plan, now)],
  });
}

function legacyStore(): WorkspaceStore | null {
  const parsedPlan = PlanSchema.safeParse(read(PLAN_KEY));
  if (!parsedPlan.success) return null;
  const migrated = EventWorkspaceSchema.parse({
    ...makeWorkspace(parsedPlan.data, 'legacy'),
    checked: normalizedChecked(read(CHECKED_KEY), parsedPlan.data),
  });
  return { version: 1, activeId: migrated.id, events: [migrated] };
}

export function readStore(): WorkspaceStore {
  const parsed = WorkspaceStoreSchema.safeParse(read(WORKSPACE_KEY));
  if (parsed.success) return parsed.data;
  const migrated = legacyStore();
  if (migrated) {
    write(WORKSPACE_KEY, migrated);
    return migrated;
  }
  return { version: 1, activeId: null, events: [] };
}

export function activeWorkspace(store: WorkspaceStore): EventWorkspace | null {
  return store.events.find((event) => event.id === store.activeId) ?? store.events[0] ?? null;
}

export function notifyWorkspaceChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(WORKSPACE_CHANGE_EVENT));
  }
}
