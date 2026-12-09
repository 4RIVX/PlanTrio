// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import { loadActiveWorkspace, savePlan } from '../../src/client/lib/storage';
import { samplePlan } from '../support/fixtures';

function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error('Expected the requested control to exist');
  }
  return value;
}

function openTimeline(): void {
  window.history.replaceState(null, '', '/schedule');
  render(<App />);
}

beforeEach(() => {
  localStorage.clear();
});

describe('the event timeline editor', () => {
  it('moves a time slot with the keyboard controls and saves the reordered schedule', async () => {
    const user = userEvent.setup();
    savePlan(await samplePlan());
    const expectedTitle = loadActiveWorkspace()?.schedule[1]?.title;
    openTimeline();

    await user.click(required(screen.getAllByRole('button', { name: /Move .* later/ }).at(0)));
    await user.click(screen.getByRole('button', { name: 'Save timeline' }));

    expect(loadActiveWorkspace()?.schedule[0]?.title).toBe(expectedTitle);
    expect(screen.getByRole('status')).toHaveTextContent('Timeline saved on this device.');
  });

  it('announces overlaps and refuses to save conflicting time slots', async () => {
    savePlan(await samplePlan());
    openTimeline();
    const first = required(screen.getAllByLabelText('Start').at(0)) as HTMLInputElement;
    const second = required(screen.getAllByLabelText('Start').at(1)) as HTMLInputElement;
    fireEvent.change(second, { target: { value: first.value } });

    expect(screen.getByRole('alert', { name: 'Schedule conflicts' })).toHaveTextContent('overlaps');
    expect(screen.getByRole('button', { name: 'Save timeline' })).toBeDisabled();
    const form = required(screen.getByRole('button', { name: 'Save timeline' }).closest('form'));
    fireEvent.submit(form);
    expect(screen.getByRole('status')).toHaveTextContent('Resolve the overlapping time slots');
  });

  it('swaps schedule slots with the optional drag handle', async () => {
    const user = userEvent.setup();
    savePlan(await samplePlan());
    const expectedTitle = loadActiveWorkspace()?.schedule[1]?.title;
    openTimeline();
    const handles = screen.getAllByRole('button', { name: /Drag .* to swap time slots/ });
    const source = required(handles.at(0));
    const target = required(handles.at(1));
    const dragStart = new Event('dragstart', { bubbles: true });
    Object.defineProperty(dragStart, 'dataTransfer', { value: { effectAllowed: 'none' } });
    fireEvent(source, dragStart);
    fireEvent.dragOver(target);
    fireEvent.drop(target);
    fireEvent.dragEnd(source);
    await user.click(screen.getByRole('button', { name: 'Save timeline' }));

    expect(loadActiveWorkspace()?.schedule[0]?.title).toBe(expectedTitle);
  });

  it('announces an invalid interval and blocks persistence', async () => {
    savePlan(await samplePlan());
    openTimeline();
    const start = required(screen.getAllByLabelText('Start').at(0)) as HTMLInputElement;
    const end = required(screen.getAllByLabelText('End').at(0));
    fireEvent.change(end, { target: { value: start.value } });
    expect(screen.getByRole('alert')).toHaveTextContent('must end after it starts');
    const form = required(screen.getByRole('button', { name: 'Save timeline' }).closest('form'));
    fireEvent.submit(form);
    expect(screen.getByRole('status')).toHaveTextContent('valid end time after its start time');
  });
});
