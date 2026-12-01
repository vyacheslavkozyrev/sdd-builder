import type { AgentBlock, Flow, ProjectConfig, Rule, Stack } from '../model.js';
import { flowFileName } from './flow-file.js';
import { ruleFileName } from './rule-file.js';
import { flowChain, processDiagram } from './mermaid.js';
import { flowValues } from './values-flow.js';
import { inlineText, linesOf } from './values-text.js';

// The values of the base layouts (F-04, AC-037, AC-038): the process, the commands, the agents and the rules of the
// project, each as a list built in code, one line per item, empty when there are none, and the Mermaid process diagram
// (F-05, AC-030 to AC-033), and one Phase Status row per flow for the progress template (F-16, AC-054). The project's name and its stack list (F-16, AC-049 and AC-050) come from the brief. A base layout writes each of them at the end of a line, as the flow and pipeline layouts
// do. The values are a pure function of the config: the same config always gives the same text, and the items come in
// the order of the config (flows in the order of their `next` links, agents in the order of their flows).
export function baseValues(config: ProjectConfig): Record<string, string> {
  const flows = config.pipeline.flows;
  const agents = flows.flatMap((flow) => flow.blocks).filter((block): block is AgentBlock => block.kind === 'agent');

  return {
    projectName: inlineText(config.name ?? '') || UNNAMED_PROJECT,
    stackList: linesOf(stackLines(config.stack ?? {})),
    processDiagram: processDiagram(config.pipeline),
    processFlows: linesOf(flowChain(flows).map((flow) => processItem(flow, config.rules))),
    phaseRows: linesOf(flowChain(flows).map(phaseRow)),
    commandList: linesOf([
      item('`.claude/commands/pipeline.md`', ''),
      ...flows.map((flow) => item(`\`.claude/commands/${flowFileName(flow)}.md\``, '')),
    ]),
    agentList: linesOf(
      agents.map((block) => item(`\`.claude/agents/${block.name}.md\``, inlineText(block.description))),
    ),
    ruleList: linesOf(
      config.rules.map((rule) => item(`\`.claude/rules/${ruleFileName(rule)}.md\``, inlineText(rule.title))),
    ),
  };
}

// The name of a project whose brief has no name: the API accepts such a config, though the analysis blocks it.
const UNNAMED_PROJECT = 'Unnamed project';

// The stack parts with their labels, in the order the wizard asks for them.
const STACK_PARTS: readonly (readonly [keyof Stack, string])[] = [
  ['language', 'Language'],
  ['framework', 'Framework'],
  ['platform', 'Platform'],
  ['buildTool', 'Build tool'],
  ['testFramework', 'Test framework'],
];

// One bullet per stack part the brief gives, with its label; a blank part is left out.
function stackLines(stack: Stack): string[] {
  return STACK_PARTS.flatMap(([part, label]) => {
    const value = inlineText(stack[part] ?? '');
    return value === '' ? [] : [item(label, value)];
  });
}

// The approval sentences of a flow in the process list: the same two sentences the pipeline command uses in
// `pipelineFlows` (F-05, AC-029). A flow with no approval says that the process does not stop at its end.
const STOPS_AT_FLOW = 'The process stops for a person at the end of this flow.';
const DOES_NOT_STOP_AT_FLOW = 'The process does not stop at the end of this flow.';

// One flow of the process list (F-05, AC-029): a bullet with its name and its command, then its description and its approval
// sentence on the same line, and its conditions and retry routes under it, indented. The names, the description and
// the conditions are the text the flow command uses (`flowValues`).
function processItem(flow: Flow, rules: readonly Rule[]): string {
  const values = flowValues(flow, rules);
  const text = (name: string): string => values[name] ?? '';
  const label = `${text('flowName')} (\`/${flowFileName(flow)}\`)`;
  const approval = flow.approval ? STOPS_AT_FLOW : DOES_NOT_STOP_AT_FLOW;
  const summary = [text('flowDescription'), approval].filter((part) => part !== '').join(' ');
  const conditions = text('flowConditions') === '' ? [] : text('flowConditions').slice(1).split('\n');
  const indented = conditions.map((line) => `  ${line}`);
  return [item(label, summary), ...(indented.length === 0 ? [] : ['  Conditions:', ...indented])].join('\n');
}

// One row of the Phase Status table of the progress template (F-16, AC-054): the flow's name and command, Pending, no
// date, and a note when the process stops for approval at the end of the flow. A pipe in the name is escaped, so the
// name stays one cell.
const PHASE_APPROVAL_NOTE = "Stops for the person's approval at its end";

function phaseRow(flow: Flow): string {
  const name = inlineText(flow.name).replace(/\|/g, '\\|');
  const note = flow.approval ? PHASE_APPROVAL_NOTE : '';
  return `| ${name} (\`/${flowFileName(flow)}\`) | ⏳ Pending |  | ${note} |`;
}

// One list item: a bullet with its label, and its text after a colon when the text is not empty.
function item(label: string, text: string): string {
  return text === '' ? `- ${label}` : `- ${label}: ${text}`;
}
