import type { ScheduleItem } from '../../shared/schemas/plan';

export interface ScheduleConflict {
  readonly first: string;
  readonly second: string;
}

function minutes(time: string): number {
  const [hours, mins] = time.split(':').map(Number);
  return (hours ?? 0) * 60 + (mins ?? 0);
}

export function findScheduleConflicts(items: readonly ScheduleItem[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  for (let first = 0; first < items.length; first += 1) {
    const firstItem = items[first];
    if (!firstItem) continue;
    for (let second = first + 1; second < items.length; second += 1) {
      const secondItem = items[second];
      if (!secondItem) continue;
      if (
        minutes(firstItem.start) < minutes(secondItem.end) &&
        minutes(secondItem.start) < minutes(firstItem.end)
      ) {
        conflicts.push({ first: firstItem.title, second: secondItem.title });
      }
    }
  }
  return conflicts;
}

export function invalidScheduleItems(items: readonly ScheduleItem[]): string[] {
  return items.filter((item) => minutes(item.start) >= minutes(item.end)).map((item) => item.title);
}

export function orderByStart(items: readonly ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((left, right) => minutes(left.start) - minutes(right.start));
}

function validMoveIndexes(items: readonly ScheduleItem[], from: number, to: number): boolean {
  return (
    Number.isInteger(from) &&
    Number.isInteger(to) &&
    from >= 0 &&
    to >= 0 &&
    from < items.length &&
    to < items.length &&
    from !== to
  );
}

export function moveScheduleSlot(
  items: readonly ScheduleItem[],
  from: number,
  to: number,
): ScheduleItem[] {
  if (!validMoveIndexes(items, from, to)) return [...items];
  const first = items[from];
  const second = items[to];
  if (!first || !second) return [...items];
  const moved = [...items];
  moved[from] = { ...first, start: second.start, end: second.end };
  moved[to] = { ...second, start: first.start, end: first.end };
  return orderByStart(moved);
}
