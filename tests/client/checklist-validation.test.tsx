// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App';
import { ChecklistTaskList } from '../../src/client/components/ChecklistTaskList';
import { loadActiveWorkspace, savePlan, updateWorkspace } from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

function openChecklist(): void {
  window.history.replaceState(null, '', '/checklist');
  render(<App />);
}

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Expected the requested control to exist');
  return value;
}

beforeEach(() => {
  localStorage.clear();
});

describe('checklist validation', () => {
  it('skips tasks that have no matching saved detail record', async () => {
    const plan = await samplePlan();
    const onToggle = vi.fn();
    const onChange = vi.fn();
    render(
      <ChecklistTaskList
        items={plan.checklist.slice(0, 1)}
        details={[]}
        done={new Set()}
        today="2026-12-09"
        onToggle={onToggle}
        onChange={onChange}
      />,
    );

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
  it('does not save a task with an empty owner', async () => {
    savePlan(await samplePlan());
    openChecklist();
    fireEvent.change(required(screen.getAllByRole('textbox', { name: 'Owner' }).at(0)), {
      target: { value: '' },
    });
    const form = screen.getByRole('button', { name: 'Save task details' }).closest('form');
    if (!form) throw new Error('Expected the checklist form');
    fireEvent.submit(form);

    expect(loadActiveWorkspace()?.taskDetails).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('valid due date');
  });

  it('does not accept a due date later than the event date', async () => {
    savePlan(await samplePlan());
    openChecklist();
    fireEvent.change(required(screen.getAllByLabelText('Due date').at(0)), {
      target: { value: '2026-12-21' },
    });
    const form = screen.getByRole('button', { name: 'Save task details' }).closest('form');
    if (!form) throw new Error('Expected the checklist form');
    fireEvent.submit(form);

    expect(loadActiveWorkspace()?.taskDetails).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('cannot be after the event date');
  });

  it('keeps an intentionally unset task due date local and valid', async () => {
    savePlan(await samplePlan());
    const workspace = loadActiveWorkspace();
    if (!workspace) throw new Error('Expected a saved event');
    expect(
      updateWorkspace(workspace.id, {
        taskDetails: [{ index: 0, assignee: 'Riya', priority: 'medium', dueDate: null }],
      }),
    ).toBe(true);
    openChecklist();
    fireEvent.change(required(screen.getAllByLabelText('Due date').at(0)), {
      target: { value: '' },
    });
    const form = screen.getByRole('button', { name: 'Save task details' }).closest('form');
    if (!form) throw new Error('Expected the checklist form');
    fireEvent.submit(form);

    expect(loadActiveWorkspace()?.taskDetails[0]?.dueDate).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Task details saved');
  });
});
