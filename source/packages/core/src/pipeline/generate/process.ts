import type { Flow, ProjectConfig, Rule } from '../model.js';
import { flowFileName } from './flow-file.js';
import { flowChain } from './mermaid.js';
import { ruleFileName } from './rule-file.js';
import { flowValues } from './values-flow.js';
import { describeArgument, ruleFileOf } from './values-text.js';

// The process of a generation (F-16, AC-052): the pipeline as the model reads it, so that every file it writes agrees
// with the whole process and not only with the one flow or block the file comes from. Names stand in for ids: a flow
// is named by its command, a rule by its file, and a block by its place in the numbered steps of its flow's command
// (the same steps the command file has). The flows come in the order of the run. A text the config does not have is
// ''. Pure: the same config always gives the same process.

export interface PlannedProcessFlow {
  readonly name: string;
  readonly command: string;
  readonly description: string;
  readonly body: string;
  readonly approval: boolean;
  readonly arguments: readonly string[];
  readonly ruleFiles: readonly string[];
  readonly steps: string;
}

export interface PlannedProcessRule {
  readonly file: string;
  readonly title: string;
  readonly text: string;
}

export interface PlannedProcess {
  readonly name: string;
  readonly description: string;
  readonly body: string;
  readonly arguments: readonly string[];
  readonly flows: readonly PlannedProcessFlow[];
  readonly rules: readonly PlannedProcessRule[];
}

export function processOf(config: ProjectConfig): PlannedProcess {
  const { pipeline, rules } = config;
  return {
    name: pipeline.name,
    description: pipeline.description,
    body: pipeline.body ?? '',
    arguments: pipeline.arguments.map(describeArgument),
    flows: flowChain(pipeline.flows).map((flow) => processFlow(flow, rules)),
    rules: rules.map((rule) => ({
      file: `.claude/rules/${ruleFileName(rule)}.md`,
      title: rule.title,
      text: rule.text,
    })),
  };
}

function processFlow(flow: Flow, rules: readonly Rule[]): PlannedProcessFlow {
  return {
    name: flow.name,
    command: `/${flowFileName(flow)}`,
    description: flow.description ?? '',
    body: flow.body,
    approval: flow.approval,
    arguments: flow.arguments.map(describeArgument),
    ruleFiles: (flow.ruleTags ?? []).map((tag) => `.claude/rules/${ruleFileOf(tag, rules)}.md`),
    steps: (flowValues(flow, rules).flowSteps ?? '').replace(/^\n/, ''),
  };
}
