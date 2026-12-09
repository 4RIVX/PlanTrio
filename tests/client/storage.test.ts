// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { read, write } from '../../src/client/lib/browser-storage';
import {
  clearWorkspaceData,
  loadActiveWorkspace,
  loadChecked,
  loadPlan,
  loadWorkspaces,
  saveChecked,
  savePlan,
  selectWorkspace,
  updateWorkspace,
} from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('event workspace storage', () => {
  it('uses cryptographic IDs where available and a safe fallback otherwise', async () => {
    vi.stubGlobal('crypto', undefined);
    savePlan(await samplePlan());
    expect(loadActiveWorkspace()?.id).toMatch(/^event-/);

    const fallbackCrypto = {
      getRandomValues: (value: Uint8Array): Uint8Array => value.fill(7),
    } as unknown as Crypto;
    vi.stubGlobal('crypto', fallbackCrypto);
    savePlan(await samplePlan());
    expect(loadActiveWorkspace()?.id).toBe(`event-${'07'.repeat(16)}`);
  });

  it('handles malformed and oversized browser storage values without throwing', () => {
    localStorage.setItem('malformed', '{not json');
    localStorage.setItem('oversized', JSON.stringify('x'.repeat(2_000_001)));

    expect(read('malformed')).toBeNull();
    expect(read('oversized')).toBeNull();
    write('too-large', 'x'.repeat(2_000_001));
    expect(localStorage.getItem('too-large')).toBeNull();
  });

  it('handles a browser that refuses to clear stored workspace data', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(() => {
      clearWorkspaceData();
    }).not.toThrow();
  });

  it('reports a failed workspace write instead of claiming the edit was saved', async () => {
    savePlan(await samplePlan());
    const workspace = loadActiveWorkspace();
    if (!workspace) throw new Error('Expected a saved workspace');
    const originalSetItem = Storage.prototype.setItem.bind(localStorage);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      if (key === 'plantrio:workspaces') throw new Error('Quota exceeded');
      originalSetItem(key, value);
    });

    expect(updateWorkspace(workspace.id, { vendors: [] })).toBe(false);
    expect(loadActiveWorkspace()?.vendors).toEqual([]);
  });
  it('migrates the existing saved plan and checklist into a versioned workspace', async () => {
    const plan = await samplePlan();
    localStorage.setItem('plantrio:plan', JSON.stringify(plan));
    localStorage.setItem('plantrio:checked', JSON.stringify([1, 1, -1, 999, '2']));

    const [workspace] = loadWorkspaces();
    expect(workspace).toMatchObject({ id: 'legacy', plan });
    expect(workspace?.checked).toEqual([1]);
    expect(JSON.parse(localStorage.getItem('plantrio:workspaces') ?? '{}')).toMatchObject({
      version: 1,
      activeId: 'legacy',
    });
  });

  it('keeps event plans and checked tasks isolated when switching the active event', async () => {
    const firstPlan = await samplePlan();
    savePlan(firstPlan);
    const firstId = loadActiveWorkspace()?.id;
    saveChecked([0]);

    const secondPlan = {
      ...firstPlan,
      request: { ...firstPlan.request, date: '2027-01-03' },
    };
    savePlan(secondPlan);
    const secondId = loadActiveWorkspace()?.id;

    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(loadWorkspaces()).toHaveLength(2);
    expect(selectWorkspace(firstId ?? '')).toBe(true);
    expect(loadPlan()?.request.date).toBe(firstPlan.request.date);
    expect(loadChecked()).toEqual([0]);
    expect(selectWorkspace(secondId ?? '')).toBe(true);
    expect(loadPlan()?.request.date).toBe('2027-01-03');
    expect(loadChecked()).toEqual([]);
    expect(selectWorkspace('not-saved')).toBe(false);
  });

  it('keeps the newest twenty plans and ignores invalid checklist indexes', async () => {
    const plan = await samplePlan();
    for (let index = 0; index < 21; index += 1) savePlan(plan);

    expect(loadWorkspaces()).toHaveLength(20);
    const store = JSON.parse(localStorage.getItem('plantrio:workspaces') ?? '{}') as {
      events: { checked: number[] }[];
    };
    const active = loadActiveWorkspace();
    if (!active) throw new Error('Expected a saved workspace');
    localStorage.setItem(
      'plantrio:workspaces',
      JSON.stringify({
        version: 1,
        activeId: active.id,
        events: store.events.map((event, index) =>
          index === 0 ? { ...event, checked: [0, 999] } : event,
        ),
      }),
    );

    expect(loadChecked()).toEqual([0]);
  });

  it('validates workspace edits, keeps history when revising a plan and clears local records', async () => {
    const plan = await samplePlan();
    savePlan(plan);
    const workspace = loadActiveWorkspace();
    if (!workspace) throw new Error('Expected a saved workspace');
    const vendor = {
      id: 'vendor-1',
      name: 'Local catering',
      category: 'catering',
      estimate: 5000,
      bookingStatus: 'contacted',
      paymentStatus: 'not_due',
    } as const;
    const actual = {
      category: 'catering',
      amount: 4500,
      updatedAt: new Date().toISOString(),
    } as const;

    expect(updateWorkspace(workspace.id, { vendors: [vendor], actuals: [actual] })).toBe(true);
    expect(updateWorkspace(workspace.id, { vendors: [{ ...vendor, name: '' }] })).toBe(false);
    expect(
      updateWorkspace(workspace.id, {
        taskDetails: [{ index: 0, assignee: 'Riya', priority: 'high', dueDate: '2027-01-03' }],
      }),
    ).toBe(false);
    saveChecked([0]);
    savePlan(plan, workspace.id);

    expect(loadActiveWorkspace()).toMatchObject({
      vendors: [vendor],
      actuals: [actual],
      checked: [],
      reviewHistory: [{ verdict: plan.verdict }, { verdict: plan.verdict }],
    });
    clearWorkspaceData();
    expect(loadWorkspaces()).toEqual([]);
    expect(loadPlan()).toBeNull();
  });
});
