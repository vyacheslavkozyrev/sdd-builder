import type { Finding } from '../analyze/index.js';
import type { ProjectConfig, Rule, RuleTag } from '../model.js';
import { listFiles, type ListedFile } from './file-list.js';
import { processOf, type PlannedProcess } from './process.js';
import { renderLayout } from './render.js';
import { configProblems } from './refuse.js';
import type { GenerationTemplates } from './templates.js';
import { agentValues } from './values-agent.js';
import { baseValues } from './values-base.js';
import { flowValues } from './values-flow.js';
import { pipelineValues } from './values-pipeline.js';
import { ruleValues } from './values-rule.js';
import { ruleFileOf } from './values-text.js';

// The plan of a generation (F-04, AC-005, AC-007 to AC-011, AC-036). Each planned file carries its path, its layout
// rendered with its values, the description of its flow or Agent block (empty when it has none) and the rule tags of
// that flow or Agent block (empty when it has none), each as the file name of its rule (F-16, AC-029). The files come in
// the order of the file list. The plan is a pure function of the config and the templates: no date, time or random value
// is added, and neither input is changed.
// The plan also carries the brief of the project (F-16, AC-048): its name, idea, architecture and stack, each '' when
// the config has none, so the model writes every file for this project and not for a generic one.
// It carries the process too (F-16, AC-052): the pipeline, its flows in run order with their steps, and the rules, so
// every file the model writes agrees with the whole process.
// A planned file also carries its fixed texts (F-16, AC-053): the values of the placeholders in FIXED_VALUES that its
// layout uses, so the reply check can require each of them as written.
// A config with a blocker (AC-019 to AC-023) is refused before anything is planned: no file is listed and no layout is
// rendered, and the result carries the blockers of the analysis in its order (AC-020).

// A rule tag of a planned file: the file name of its rule, without the `.md`, and the rule's index (F-16, AC-029).
export interface PlannedRuleTag {
  readonly ruleFile: string;
  readonly index: number;
}

export interface PlannedFile {
  readonly path: string;
  readonly layout: string;
  readonly description: string;
  readonly ruleTags: readonly PlannedRuleTag[];
  // The texts that code writes from the user's input and the model keeps as they are (F-16, AC-053), in layout order.
  readonly fixed: readonly string[];
  // The body the user wrote for the pipeline, the flow or the Agent block of the file, '' when none (F-16, AC-056). It is
  // input for the model: the layouts do not copy it.
  readonly body: string;
}

export interface PlannedStack {
  readonly language: string;
  readonly framework: string;
  readonly platform: string;
  readonly buildTool: string;
  readonly testFramework: string;
}

export interface PlannedBrief {
  readonly name: string;
  readonly idea: string;
  readonly architecture: string;
  readonly stack: PlannedStack;
}

export interface GeneratedPlan {
  readonly brief: PlannedBrief;
  readonly process: PlannedProcess;
  readonly files: readonly PlannedFile[];
}

export type PlanResult =
  ({ readonly ok: true } & GeneratedPlan) | { readonly ok: false; readonly problems: readonly Finding[] };

export function planGeneration(config: ProjectConfig, templates: GenerationTemplates): PlanResult {
  const problems = configProblems(config);
  if (problems.length > 0) return { ok: false, problems };
  return {
    ok: true,
    brief: briefOf(config),
    process: processOf(config),
    files: listFiles(config, templates).map((file) => planFile(file, config, templates)),
  };
}

// The brief of the config, with '' for every value the config does not have.
function briefOf(config: ProjectConfig): PlannedBrief {
  const stack = config.stack ?? {};
  return {
    name: config.name ?? '',
    idea: config.idea ?? '',
    architecture: config.architecture ?? '',
    stack: {
      language: stack.language ?? '',
      framework: stack.framework ?? '',
      platform: stack.platform ?? '',
      buildTool: stack.buildTool ?? '',
      testFramework: stack.testFramework ?? '',
    },
  };
}

function planFile(file: ListedFile, config: ProjectConfig, templates: GenerationTemplates): PlannedFile {
  const source = file.source;
  switch (source.kind) {
    case 'base':
      return planned(file.path, source.layout, baseValues(config), source.description, [], '');
    case 'pipeline':
      return planned(
        file.path,
        templates.pipeline,
        pipelineValues(config.pipeline),
        '',
        [],
        config.pipeline.body ?? '',
      );
    case 'flow':
      return planned(
        file.path,
        templates.flow,
        flowValues(source.flow, config.rules),
        source.flow.description ?? '',
        plannedTags(source.flow.ruleTags, config.rules),
        source.flow.body,
      );
    case 'agent':
      return planned(
        file.path,
        templates.agent,
        agentValues(source.block, config.rules),
        source.block.description,
        plannedTags(source.block.ruleTags, config.rules),
        source.block.body ?? '',
      );
    case 'rule':
      // The typed rule is the description: the model expands it under the headings of the layout (F-16, AC-051).
      return planned(file.path, templates.rule, ruleValues(source.rule), source.rule.text, [], '');
  }
}

// The placeholders whose values are facts of the user's input written by code (F-16, AC-053): the flow list and the
// diagram of the process, the stack list, the steps of a flow's command, the flow list of the pipeline command and the
// phase rows of the progress template (F-16, AC-054).
const FIXED_VALUES: readonly string[] = [
  'processFlows',
  'processDiagram',
  'stackList',
  'flowSteps',
  'pipelineFlows',
  'phaseRows',
];

// The fixed texts of a layout: the value of each FIXED_VALUES placeholder the layout uses, in layout order, without the
// line break it starts with; an empty value is no text.
function fixedTexts(layout: string, values: Readonly<Record<string, string>>): string[] {
  return FIXED_VALUES.map((name) => ({ name, at: layout.indexOf(`{{${name}}}`) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .map(({ name }) => (values[name] ?? '').replace(/^\n+/, ''))
    .filter((text) => text.trim() !== '');
}

// The rule tags of a planned file, each with the file name of the rule it names.
function plannedTags(tags: readonly RuleTag[] | undefined, rules: readonly Rule[]): PlannedRuleTag[] {
  return (tags ?? []).map((tag) => ({ ruleFile: ruleFileOf(tag, rules), index: tag.index }));
}

// A planned file with its own copy of the rule tags, so the plan never shares an array with the config.
// The layout is rendered with its values here, and its fixed texts are read from the same values.
function planned(
  path: string,
  layout: string,
  values: Readonly<Record<string, string>>,
  description: string,
  ruleTags: readonly PlannedRuleTag[],
  body: string,
): PlannedFile {
  return {
    path,
    layout: renderLayout(layout, values, path),
    description,
    ruleTags: ruleTags.map((tag) => ({ ...tag })),
    fixed: fixedTexts(layout, values),
    body: body.trim() === '' ? '' : body,
  };
}
