// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AnalysisFinding, AnalysisState } from '../src/analyze/analysisState.js';
import type { FindingTarget } from '../src/analyze/findingPlace.js';
import { Findings } from '../src/analyze/Findings.js';
import { theme } from '../src/theme.js';
import { valuesWith } from './wizardValues.js';

// The findings list names each place and opens it (F-16 AC-040, AC-041).
afterEach(cleanup);

const KEY = 'key';

function view(findings: AnalysisFinding[], reviewFindings: AnalysisFinding[], onOpen: (target: FindingTarget) => void) {
  const state: AnalysisState = {
    kind: 'result',
    key: KEY,
    result: { findings, review: { status: 'ok', findings: reviewFindings, dropped: 0 } },
  };
  render(
    <ThemeProvider theme={theme}>
      <Findings state={state} configKey={KEY} stale={false} values={valuesWith('', '')} onOpen={onOpen} />
    </ThemeProvider>,
  );
}

const NAME_FINDING: AnalysisFinding = {
  severity: 'blocker',
  subject: 'name',
  message: 'must not be blank',
  path: 'name',
};
const REVIEW_FINDING: AnalysisFinding = { severity: 'info', subject: 'Test plan', message: 'Add a test step.' };

describe('F-16 AC-040 the findings list shows the place name, not the path', () => {
  it('F-16 AC-040 shows "Project name" for the path name, and the review subject as given', () => {
    view([NAME_FINDING], [REVIEW_FINDING], () => {});
    const [structural, review] = screen.getAllByRole('listitem');
    if (structural === undefined || review === undefined) throw new Error('two rows expected');
    expect(within(structural).getByText('Project name')).toBeTruthy();
    expect(within(structural).queryByText('name')).toBeNull();
    expect(within(review).getByText('Test plan')).toBeTruthy();
  });
});

describe('F-16 AC-041 Open goes to the place of a structural or brief finding', () => {
  it('F-16 AC-041 Open on a brief finding reports its target', () => {
    const onOpen = vi.fn<(target: FindingTarget) => void>();
    view([NAME_FINDING], [], onOpen);
    fireEvent.click(screen.getByRole('button', { name: 'Open Project name' }));
    expect(onOpen).toHaveBeenCalledWith({ step: 1, fieldId: 'project-name' });
  });

  it('F-16 AC-041 a review finding has no Open control (negative case)', () => {
    view([], [REVIEW_FINDING], () => {});
    expect(screen.queryByRole('button', { name: /^Open/ })).toBeNull();
  });
});
