// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { App } from '../src/App.js';
import { emptyPipelineValue } from '../src/wizard/state.js';
import { pipelineHasBlocker, stepsNeedingAttention } from '../src/wizard/attention.js';
import { stepState } from '../src/wizard/steps.js';
import { valuesWith } from './wizardValues.js';

// The stepper opens a step and shows the steps that need attention (F-16 AC-043, AC-044).

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
});

afterEach(cleanup);

function stepButton(name: string): HTMLElement {
  const node = screen.getByRole('img', { name });
  const button = node.closest('button');
  if (button === null) throw new Error(`the step "${name}" is not a button`);
  return button;
}

describe('F-16 AC-043 a step of the stepper opens that step', () => {
  it('F-16 AC-043 a click on Workflow from step 1 opens step 3', () => {
    render(<App />);
    fireEvent.click(stepButton('Workflow: to do'));
    expect(screen.getByRole('img', { name: 'Workflow: current step' })).toBeTruthy();
  });

  it('F-16 AC-043 a click on Project from step 4 opens step 1 and keeps the values', () => {
    render(<App />);
    fireEvent.change(document.getElementById('project-name') as HTMLInputElement, { target: { value: 'Tracker' } });
    fireEvent.click(stepButton('Analyze and generate: to do'));
    fireEvent.click(stepButton('Project: needs attention'));
    expect(screen.getByRole('img', { name: 'Project: current step' })).toBeTruthy();
    expect((document.getElementById('project-name') as HTMLInputElement).value).toBe('Tracker');
  });
});

describe('F-16 AC-044 a step shows needs attention while it misses a required value', () => {
  it('F-16 AC-044 Project needs attention after Next with a blank name, and Next stays enabled', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('img', { name: 'Project: needs attention' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('F-16 AC-044 a filled step is done again', () => {
    render(<App />);
    fireEvent.change(document.getElementById('project-name') as HTMLInputElement, { target: { value: 'Tracker' } });
    fireEvent.change(document.getElementById('project-idea') as HTMLTextAreaElement, {
      target: { value: 'Log hours' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('img', { name: 'Project: done' })).toBeTruthy();
  });

  it('F-16 AC-044 stepState gives attention only for a step before the current one', () => {
    expect(stepState(1, 2, true)).toBe('attention');
    expect(stepState(1, 2, false)).toBe('done');
    expect(stepState(2, 2, true)).toBe('current');
    expect(stepState(3, 2, true)).toBe('to-do');
  });

  type Change = { readonly name?: string; readonly idea?: string; readonly language?: string };
  const changes: ReadonlyArray<readonly [string, Change, number[]]> = [
    ['a blank name', { name: ' ' }, [1]],
    ['a blank idea', { idea: '' }, [1]],
    ['a blank language', { language: '' }, [2]],
  ];
  it.each(changes)('F-16 AC-044 %s needs attention', (_label, change, expected) => {
    const base = valuesWith('Tracker', 'Log hours');
    const values = {
      ...base,
      name: change.name ?? base.name,
      idea: change.idea ?? base.idea,
      stack: { ...base.stack, language: change.language ?? 'TypeScript' },
    };
    expect([...stepsNeedingAttention(values, false)]).toEqual(expected);
  });

  it('F-16 AC-044 a pipeline blocker makes step 3 need attention', () => {
    const values = { ...valuesWith('Tracker', 'Log hours'), stack: { ...valuesWith('', '').stack, language: 'Go' } };
    expect([...stepsNeedingAttention(values, true)]).toEqual([3]);
    expect([...stepsNeedingAttention(values, false)]).toEqual([]);
  });

  it('F-16 AC-044 the default pipeline has no blocker; a flow with no blocks and the empty pipeline have one', () => {
    const pipeline = valuesWith('', '').pipeline;
    expect(pipelineHasBlocker(pipeline, [])).toBe(false);
    const first = pipeline.flows[0];
    if (first === undefined) throw new Error('the default pipeline has no flow');
    const emptied = { ...pipeline, flows: [{ ...first, blocks: [] }, ...pipeline.flows.slice(1)] };
    expect(pipelineHasBlocker(emptied, [])).toBe(true);
    expect(pipelineHasBlocker(emptyPipelineValue(), [])).toBe(true);
  });
});
