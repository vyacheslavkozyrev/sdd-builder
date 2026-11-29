// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { App, NEW_PROJECT_CONFIRM } from '../src/App.js';
import { PRIVACY_CHECKBOX_LABEL } from '../src/analyze/PrivacyNotice.js';

// The analysis outlives step 4, and Open goes to a finding's place (F-16 AC-039, AC-041), through the whole app with
// a fake fetch. No test reaches the network.

const REPLY = {
  findings: [{ severity: 'blocker', subject: 'name', message: 'must not be blank', rule: 'brief-name', path: 'name' }],
  review: { status: 'ok', findings: [], dropped: 0 },
};

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as unknown as typeof ResizeObserver;
});

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(REPLY), { status: 200 }))),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function consent(): HTMLInputElement {
  return screen.getByRole('checkbox', { name: PRIVACY_CHECKBOX_LABEL }) as HTMLInputElement;
}

async function analyzeOnStep4(): Promise<void> {
  click('Next');
  click('Next');
  click('Next');
  fireEvent.click(consent());
  click('Analyze');
  await screen.findByText('Project name');
}

describe('F-16 AC-039 the analysis is kept when the user leaves step 4', () => {
  it('F-16 AC-039 keeps the tick and the findings after Prev and Next', async () => {
    render(<App />);
    await analyzeOnStep4();

    click('Prev');
    click('Next');

    expect(consent().checked).toBe(true);
    expect(screen.getByText('Project name')).toBeTruthy();
    expect(screen.queryByText('The project changed since the last analysis. Analyze again.')).toBeNull();
  });

  it('F-16 AC-039 shows the kept analysis as out of date after a change', async () => {
    render(<App />);
    await analyzeOnStep4();

    click('Open Project name');
    fireEvent.change(document.getElementById('project-name') as HTMLInputElement, { target: { value: 'Tracker' } });
    click('Next');
    click('Next');
    click('Next');

    expect(screen.getByText('The project changed since the last analysis. Analyze again.')).toBeTruthy();
  });

  it('F-16 AC-039 New project clears the tick and the analysis', async () => {
    render(<App />);
    await analyzeOnStep4();

    click('Open Project name');
    fireEvent.change(document.getElementById('project-name') as HTMLInputElement, { target: { value: 'Tracker' } });
    click('New project');
    click(NEW_PROJECT_CONFIRM);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    click('Next');
    click('Next');
    click('Next');

    expect(consent().checked).toBe(false);
    expect(screen.getByText('No analysis has run on this brief yet.')).toBeTruthy();
  });
});

describe('F-16 AC-041 Open goes to the step of the finding and focuses its field', () => {
  it('F-16 AC-041 Open on the project name finding opens step 1 with the name field focused', async () => {
    render(<App />);
    await analyzeOnStep4();

    click('Open Project name');

    expect(screen.getByRole('img', { name: 'Project: current step' })).toBeTruthy();
    expect(document.activeElement?.id).toBe('project-name');
  });
});

describe('F-16 AC-039 an analysis that finishes after New project does not show in the new project', () => {
  it('F-16 AC-039 drops the reply of an analysis that was running when New project was confirmed', async () => {
    let finish: (response: Response) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            finish = resolve;
          }),
      ),
    );
    render(<App />);
    fireEvent.change(document.getElementById('project-name') as HTMLInputElement, { target: { value: 'Tracker' } });
    click('Next');
    click('Next');
    click('Next');
    fireEvent.click(consent());
    click('Analyze');

    click('New project');
    click(NEW_PROJECT_CONFIRM);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    finish(new Response(JSON.stringify(REPLY), { status: 200 }));
    await Promise.resolve();
    click('Next');
    click('Next');
    click('Next');

    await waitFor(() => {
      expect(screen.getByText('No analysis has run on this brief yet.')).toBeTruthy();
    });
    expect(screen.queryByText('Project name')).toBeNull();
  });
});
