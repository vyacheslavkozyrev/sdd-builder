// The steps that need attention (F-16 AC-044): step 1 while the project name or the idea is blank, step 2 while the
// language is blank, step 3 while the pipeline has a structure blocker. Pure: no React and no I/O. Next stays enabled;
// the stepper only shows the state.

import { structureMarks } from '../builder/marks.js';
import type { Pipeline } from '../builder/model.js';
import { builderRules } from './PipelineStep.js';
import type { StepNumber } from './steps.js';
import type { RuleValues, WizardValues } from './state.js';

function isBlank(text: string): boolean {
  return text.trim() === '';
}

// Whether the builder marks a blocker on the pipeline, with the rules the builder can tag.
export function pipelineHasBlocker(pipelineState: Pipeline, rules: readonly RuleValues[]): boolean {
  return structureMarks(pipelineState, builderRules(rules)).findings.some(
    (entry) => entry.finding.severity === 'blocker',
  );
}

export function stepsNeedingAttention(values: WizardValues, pipelineBlocked: boolean): ReadonlySet<StepNumber> {
  const steps = new Set<StepNumber>();
  if (isBlank(values.name) || isBlank(values.idea)) steps.add(1);
  if (isBlank(values.stack.language)) steps.add(2);
  if (pipelineBlocked) steps.add(3);
  return steps;
}
