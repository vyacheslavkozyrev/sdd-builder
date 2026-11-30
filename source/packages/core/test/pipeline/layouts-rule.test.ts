import { describe, expect, it } from 'vitest';
import type { ProjectConfig, Rule } from '../../src/pipeline/model.js';
import { planGeneration } from '../../src/pipeline/generate/plan.js';
import { listFiles } from '../../src/pipeline/generate/file-list.js';
import { checkReply } from '../../src/pipeline/generate/reply-check.js';
import type { GenerationTemplates } from '../../src/pipeline/generate/templates.js';
import { validConfig } from './analyze-fixture.js';
import { readLayout } from './layouts-loader.js';

const LAYOUT_PATH = 'claude-code/rule.md';

// The real layouts of the Claude Code files, with no base files: the rule layout is the one under test.
const TEMPLATES: GenerationTemplates = {
  base: [],
  pipeline: readLayout('claude-code/pipeline.md'),
  flow: readLayout('claude-code/flow.md'),
  agent: readLayout('claude-code/agent.md'),
  rule: readLayout(LAYOUT_PATH),
};

function ruleOf(index: number, id: string, title: string, text: string): Rule {
  return { index, id, title, text };
}

// The valid fixture with its rules replaced by the given ones.
function configWithRules(rules: readonly Rule[]): ProjectConfig {
  return { ...validConfig(), rules };
}

describe('F-05 layouts: the rule file layout', () => {
  it('F-05 AC-024 F-16 AC-051 writes each rule to .claude/rules/<title name>.md, named from its title and not its id (F-16 AC-029), with its title and the Scope, Rules and Examples headings', () => {
    const files = planGeneration(
      configWithRules([
        ruleOf(0, '8f99cc27-78ab-5895-8637-5c13d7429593', 'Style', 'Write short sentences.'),
        ruleOf(1, 'e345b9a9-48a4-5f13-a7a8-34a0f6722b08', 'Safety', 'Never print secrets.'),
      ]),
      TEMPLATES,
    );
    if (!files.ok) throw new Error('the fixture config must plan');
    const rules = files.files.filter((file) => file.path.startsWith('.claude/rules/'));
    expect(rules.map((file) => file.path)).toEqual(['.claude/rules/safety.md', '.claude/rules/style.md']);
    expect(rules.map((file) => file.layout)).toEqual([
      '# Safety\n\n## Scope\n\n## Rules\n\n## Examples\n',
      '# Style\n\n## Scope\n\n## Rules\n\n## Examples\n',
    ]);
  });

  it('F-16 AC-051 gives the typed rule as the description, with its line breaks, and does not copy it into the layout', () => {
    const text = 'First line.\nSecond line.\n\n- item one\n- item two';
    const files = planGeneration(
      configWithRules([ruleOf(0, '8f99cc27-78ab-5895-8637-5c13d7429593', 'Style', text)]),
      TEMPLATES,
    );
    if (!files.ok) throw new Error('the fixture config must plan');
    const file = files.files.find((planned) => planned.path === '.claude/rules/style.md');
    expect(file?.description).toBe(text);
    expect(file?.layout).not.toContain('First line.');
  });

  it('F-16 AC-051 gives an empty description for a rule with no text (negative case)', () => {
    const files = planGeneration(
      configWithRules([ruleOf(0, '8f99cc27-78ab-5895-8637-5c13d7429593', 'Style', '')]),
      TEMPLATES,
    );
    if (!files.ok) throw new Error('the fixture config must plan');
    const file = files.files.find((planned) => planned.path === '.claude/rules/style.md');
    expect(file?.description).toBe('');
    expect(file?.layout).toBe('# Style\n\n## Scope\n\n## Rules\n\n## Examples\n');
  });

  it('F-16 AC-051 a reply that only repeats the typed rule fails the reply check', () => {
    const files = planGeneration(
      configWithRules([ruleOf(0, '8f99cc27-78ab-5895-8637-5c13d7429593', 'Style', 'Write short sentences.')]),
      TEMPLATES,
    );
    if (!files.ok) throw new Error('the fixture config must plan');
    const file = files.files.find((planned) => planned.path === '.claude/rules/style.md');
    if (file === undefined) throw new Error('the plan has no rule file');
    const findings = checkReply({ files: [file] }, new Map([[file.path, '# Style\n\nWrite short sentences.\n']]));
    expect(findings.map((finding) => finding.path)).toEqual([file.path, file.path, file.path]);
  });

  it('F-05 AC-025 plans no file under .claude/rules/ for a configuration with no rules, and does not fail', () => {
    const config = configWithRules([]);
    const files = planGeneration(config, TEMPLATES);
    expect(files.ok).toBe(true);
    if (!files.ok) throw new Error('a configuration with no rules must plan');
    expect(files.files.some((file) => file.path.startsWith('.claude/rules/'))).toBe(false);
    expect(listFiles(config, TEMPLATES).some((file) => file.path.startsWith('.claude/rules/'))).toBe(false);
  });
});
