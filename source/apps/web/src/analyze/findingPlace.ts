// Where a finding of the analysis is, as the user knows it (F-16 AC-040, AC-041): the name of its place and the place
// the Open control goes to. Pure: no React and no I/O. A structural or brief finding carries the path of the field it is
// about; a pipeline path is named as the builder names it (problemLabel, F-16 AC-022). A path this file does not know
// keeps its text and has no place to open.

import type { pipeline } from '@sddbuilder/core';
import { locate, problemLabel } from '../builder/problemLabel.js';
import type { StackValues, WizardValues } from '../wizard/state.js';

// The place the Open control goes to: a step, and on step 1 or 2 the id of the field to focus; on step 3 the flow
// tab to open and the block to select, or the Pipeline tab when no flow is named.
export type FindingTarget =
  | { readonly step: 1 | 2; readonly fieldId: string }
  | { readonly step: 3; readonly flowId?: string; readonly blockId?: string };

export interface FindingPlace {
  readonly name: string;
  // The message with the ids and paths of a pipeline finding replaced by names; other messages as they are.
  readonly message: string;
  readonly target: FindingTarget | undefined;
}

const STACK_NAMES: Readonly<Record<keyof StackValues, string>> = {
  language: 'Language',
  framework: 'Framework',
  platform: 'Platform',
  buildTool: 'Build tool',
  testFramework: 'Test framework',
};

function isStackField(field: string): field is keyof StackValues {
  return Object.keys(STACK_NAMES).includes(field);
}

const RULE_PATH = /^rules\.(\d+)(?:\.|$)/;

function pipelinePlace(path: string, message: string, pipelineState: pipeline.Pipeline): FindingPlace {
  const label = problemLabel({ path, message }, pipelineState);
  const found = locate(path, pipelineState);
  if (found === undefined) return { name: label.location, message: label.message, target: { step: 3 } };
  const target: FindingTarget =
    found.block === undefined
      ? { step: 3, flowId: found.flow.id }
      : { step: 3, flowId: found.flow.id, blockId: found.block.id };
  return { name: label.location, message: label.message, target };
}

// The place of a finding's path in the wizard values the analysis is shown with.
export function findingPlace(path: string, message: string, values: WizardValues): FindingPlace {
  const known = (name: string, target: FindingTarget): FindingPlace => ({ name, message, target });
  if (path === 'name') return known('Project name', { step: 1, fieldId: 'project-name' });
  if (path === 'idea') return known('Idea', { step: 1, fieldId: 'project-idea' });
  if (path === 'architecture') return known('Architecture', { step: 2, fieldId: 'technical-architecture' });
  if (path.startsWith('stack.')) {
    const field = path.slice('stack.'.length);
    if (isStackField(field)) return known(STACK_NAMES[field], { step: 2, fieldId: `technical-${field}` });
  }
  if (path === 'rules') return known('Rule blocks', { step: 2, fieldId: 'rule-add' });
  const rule = RULE_PATH.exec(path);
  if (rule !== null) {
    const position = Number(rule[1]);
    const name = values.rules[position]?.name.trim() ?? '';
    return known(name === '' ? `Rule block ${position + 1}` : name, {
      step: 2,
      fieldId: `rule-name-${position + 1}`,
    });
  }
  if (path === 'pipeline' || path.startsWith('pipeline.')) return pipelinePlace(path, message, values.pipeline);
  return { name: path, message, target: undefined };
}
