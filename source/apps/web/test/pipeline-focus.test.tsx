// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { PipelineStep, type PipelineFocus } from '../src/wizard/PipelineStep.js';
import { theme } from '../src/theme.js';
import { valuesWith } from './wizardValues.js';

// Step 3 opens on the flow and block a finding named (F-16 AC-041). The default pipeline's first flow is "Specify",
// whose second block is the "specify" Agent.
afterEach(cleanup);

// React Flow creates a ResizeObserver when it mounts; jsdom does not provide one.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
});

function renderWith(focus: PipelineFocus | undefined) {
  const values = valuesWith('Tracker', '');
  render(
    <ThemeProvider theme={theme}>
      <PipelineStep values={values} onPipelineChange={() => {}} focus={focus} />
    </ThemeProvider>,
  );
  return values;
}

function openTab(): string | null {
  return screen.getAllByRole('tab').find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent ?? null;
}

describe('F-16 AC-041 step 3 opens on the place of a finding', () => {
  it('F-16 AC-041 opens the flow tab with the block selected', () => {
    const values = valuesWith('Tracker', '');
    const flow = values.pipeline.flows[0];
    const block = flow?.blocks[1];
    if (flow === undefined || block === undefined) throw new Error('the default pipeline has no second block');
    renderWith({ flowId: flow.id, blockId: block.id });
    expect(openTab()).toBe('Specify');
    expect(screen.getByText('Agent: specify')).toBeTruthy();
  });

  it('F-16 AC-041 opens the flow tab on the flow panel when no block is named', () => {
    const flow = valuesWith('Tracker', '').pipeline.flows[0];
    if (flow === undefined) throw new Error('the default pipeline has no flow');
    renderWith({ flowId: flow.id });
    expect(openTab()).toBe('Specify');
    expect(screen.getByText('Flow: Specify')).toBeTruthy();
  });

  it('F-16 AC-041 opens the Pipeline tab for a flow that is gone (negative case)', () => {
    renderWith({ flowId: '00000000-0000-4000-8000-000000000000' });
    expect(openTab()).toBe('Pipeline');
  });
});
