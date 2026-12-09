import { describe, expect, it } from 'vitest';
import type { ScheduleItem } from '../../src/shared/schemas/plan';
import {
  findScheduleConflicts,
  invalidScheduleItems,
  moveScheduleSlot,
  orderByStart,
} from '../../src/client/lib/timeline';

const ITEMS: ScheduleItem[] = [
  { start: '09:00', end: '10:00', title: 'Doors', kind: 'setup' },
  { start: '10:00', end: '11:00', title: 'Opening', kind: 'program' },
  { start: '11:30', end: '12:00', title: 'Break', kind: 'break' },
];

function item(index: number): ScheduleItem {
  const selected = ITEMS[index];
  if (!selected) throw new Error(`Missing timeline item at ${String(index)}`);
  return selected;
}

describe('event timeline calculations', () => {
  it('treats adjacent slots as clear and detects overlapping slots', () => {
    expect(findScheduleConflicts(ITEMS)).toEqual([]);
    expect(findScheduleConflicts([item(0), { ...item(1), start: '09:45' }, item(2)])).toEqual([
      { first: 'Doors', second: 'Opening' },
    ]);
  });

  it('skips missing entries in a corrupted sparse schedule', () => {
    const sparse = new Array<ScheduleItem>(3);
    sparse[0] = item(0);
    sparse[2] = item(2);
    expect(findScheduleConflicts(sparse)).toEqual([]);
    expect(moveScheduleSlot(sparse, 0, 1)).toEqual(sparse);
  });

  it('flags an interval that ends at or before it starts', () => {
    expect(invalidScheduleItems([{ ...ITEMS[0]!, end: '09:00' }])).toEqual(['Doors']);
    expect(invalidScheduleItems([{ ...ITEMS[0]!, end: '08:59' }])).toEqual(['Doors']);
    expect(invalidScheduleItems(ITEMS)).toEqual([]);
  });

  it('swaps time slots, returns the agenda in time order, and leaves the input untouched', () => {
    const swapped = moveScheduleSlot(ITEMS, 0, 1);
    expect(swapped.map((item) => item.title)).toEqual(['Opening', 'Doors', 'Break']);
    expect(swapped[0]?.start).toBe('09:00');
    expect(ITEMS[0]?.start).toBe('09:00');
    expect(orderByStart([...ITEMS].reverse()).map((item) => item.title)).toEqual([
      'Doors',
      'Opening',
      'Break',
    ]);
  });

  it('ignores invalid move indexes without mutating the input', () => {
    expect(moveScheduleSlot(ITEMS, -1, 0)).toEqual(ITEMS);
    expect(moveScheduleSlot(ITEMS, 0, 3)).toEqual(ITEMS);
    expect(moveScheduleSlot(ITEMS, 1, 1)).toEqual(ITEMS);
  });
});
