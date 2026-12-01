import { describe, expect, it } from 'vitest';
import type { ProjectConfig } from '../../src/pipeline/model.js';
import { checkReply } from '../../src/pipeline/generate/reply-check.js';
import { planGeneration, type PlannedFile } from '../../src/pipeline/generate/plan.js';
import type { GenerationTemplates } from '../../src/pipeline/generate/templates.js';
import { validConfig } from './analyze-fixture.js';
import { readLayout } from './layouts-loader.js';

const IDEA_MD = 'spec/documents/idea.md';
const ARCHITECTURE_MD = 'spec/documents/architecture.md';

// The real layouts and the real base manifest, with the description of each entry, as the API and the web read them.
function templates(): GenerationTemplates {
  const manifest = JSON.parse(readLayout('base/manifest.json')) as {
    path: string;
    layout: string;
    description?: string;
  }[];
  return {
    base: manifest.map((entry) => ({
      path: entry.path,
      layout: readLayout(entry.layout),
      description: entry.description ?? '',
    })),
    pipeline: readLayout('claude-code/pipeline.md'),
    flow: readLayout('claude-code/flow.md'),
    agent: readLayout('claude-code/agent.md'),
    rule: readLayout('claude-code/rule.md'),
  };
}

const BRIEF: ProjectConfig = {
  ...validConfig(),
  name: 'Drive and Guide',
  idea: 'An iPhone app for long road trips.',
  architecture: 'Single iOS app. No backend.',
  stack: { language: 'Swift', framework: 'SwiftUI', platform: 'iOS', buildTool: 'xcodebuild', testFramework: 'XCTest' },
};

function fileOf(config: ProjectConfig, path: string): PlannedFile {
  const plan = planGeneration(config, templates());
  if (!plan.ok) throw new Error('the configuration must plan');
  const file = plan.files.find((planned) => planned.path === path);
  if (file === undefined) throw new Error(`the plan has no ${path}`);
  return file;
}

describe('F-16 AC-049 the output has the idea and the architecture of the project', () => {
  it('F-16 AC-049 plans idea.md with the project name and the four idea headings', () => {
    expect(fileOf(BRIEF, IDEA_MD).layout).toBe(
      '# Drive and Guide\n\n## Problem\n\n## Users\n\n## Main features\n\n## Out of scope\n',
    );
  });

  it('F-16 AC-049 plans architecture.md with the four headings and the stack written by code', () => {
    expect(fileOf(BRIEF, ARCHITECTURE_MD).layout).toBe(
      [
        '# Drive and Guide architecture',
        '',
        '## Components',
        '',
        '## Stack',
        '',
        'The stack of the project:',
        '- Language: Swift',
        '- Framework: SwiftUI',
        '- Platform: iOS',
        '- Build tool: xcodebuild',
        '- Test framework: XCTest',
        '',
        '## Data flow',
        '',
        '## Decisions',
        '',
      ].join('\n'),
    );
  });

  it('F-16 AC-049 leaves a blank stack part out of the stack list', () => {
    const config: ProjectConfig = { ...BRIEF, stack: { language: 'Swift', buildTool: '  ' } };
    expect(fileOf(config, ARCHITECTURE_MD).layout).toContain(
      'The stack of the project:\n- Language: Swift\n\n## Data flow',
    );
  });

  it('F-16 AC-049 gives each of the two files a description that says what to write from the brief', () => {
    expect(fileOf(BRIEF, IDEA_MD).description).toMatch(/^The idea of the project, from the brief's idea\./);
    expect(fileOf(BRIEF, ARCHITECTURE_MD).description).toMatch(
      /^The architecture of the project, from the brief's architecture and stack\./,
    );
  });

  it('F-16 AC-049 a reply without one of the idea headings fails the reply check (negative case)', () => {
    const file = fileOf(BRIEF, IDEA_MD);
    const findings = checkReply(
      { files: [file] },
      new Map([
        [
          IDEA_MD,
          '# Drive and Guide\n\n## Problem\n\nLong trips.\n\n## Users\n\nDrivers.\n\n## Main features\n\n- Route\n',
        ],
      ]),
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe(IDEA_MD);
    expect(findings[0]?.message).toContain('## Out of scope');
  });
});

describe('F-16 AC-050 CLAUDE.md names the project, its documents and its stack', () => {
  it('F-16 AC-050 has a Project section with the name, the links and the stack', () => {
    const text = fileOf(BRIEF, 'CLAUDE.md').layout;
    expect(text).toContain(
      [
        '## Project',
        '',
        'Project name: Drive and Guide. The idea is in `spec/documents/idea.md`, the feature list in `spec/documents/features.md` and the architecture in `spec/documents/architecture.md`. The stack:',
        '- Language: Swift',
      ].join('\n'),
    );
  });

  it('F-16 AC-050 asks the model for a short summary of the project from the brief', () => {
    expect(fileOf(BRIEF, 'CLAUDE.md').description).toContain('start with a short summary of the project');
  });

  it('F-16 AC-050 names a project with no name "Unnamed project" (negative case)', () => {
    const config: ProjectConfig = { ...BRIEF, name: '  ' };
    expect(fileOf(config, 'CLAUDE.md').layout).toContain('Project name: Unnamed project.');
    expect(fileOf(config, IDEA_MD).layout.startsWith('# Unnamed project\n')).toBe(true);
  });
});

describe('F-16 AC-053 process.md keeps the facts of the pipeline and adds what each flow does', () => {
  const PROCESS_MD = 'spec/documents/process.md';

  it('F-16 AC-053 has the heading "What each flow does" and a description that asks for one paragraph per flow', () => {
    const file = fileOf(BRIEF, PROCESS_MD);
    expect(file.layout.split('\n')).toContain('## What each flow does');
    expect(file.description).toContain('Keep the flow list and the diagram as they are.');
    expect(file.description).toContain('one short paragraph per flow');
    expect(file.description).toContain('what it reads and what it produces, which agent does the work');
  });

  it('F-16 AC-053 carries the flow list and the diagram as fixed texts, and a reply without them fails', () => {
    const file = fileOf(BRIEF, PROCESS_MD);
    expect(file.fixed).toHaveLength(2);
    file.fixed.forEach((fixed) => expect(file.layout).toContain(fixed));
    const kept = file.layout.replace('## What each flow does', '## What each flow does\n\n**/build** builds it.');
    expect(checkReply({ files: [file] }, new Map([[PROCESS_MD, kept]]))).toEqual([]);
    const rewritten = file.fixed.reduce((text, fixed) => text.replace(fixed, 'The flows run in order.'), kept);
    expect(checkReply({ files: [file] }, new Map([[PROCESS_MD, rewritten]]))).toHaveLength(2);
  });

  it('F-16 AC-053 the stack list of architecture.md and CLAUDE.md is a fixed text', () => {
    const stack =
      '- Language: Swift\n- Framework: SwiftUI\n- Platform: iOS\n- Build tool: xcodebuild\n- Test framework: XCTest';
    expect(fileOf(BRIEF, ARCHITECTURE_MD).fixed).toEqual([stack]);
    expect(fileOf(BRIEF, 'CLAUDE.md').fixed).toEqual([stack]);
  });
});

describe('F-16 AC-055 the output has a feature list written from the idea', () => {
  const FEATURES_MD = 'spec/documents/features.md';

  it('F-16 AC-055 plans features.md with the project name and the headings Features and Order', () => {
    expect(fileOf(BRIEF, FEATURES_MD).layout).toBe('# Drive and Guide features\n\n## Features\n\n## Order\n');
  });

  it('F-16 AC-055 its description asks for one numbered feature per main feature of the idea, and the build order', () => {
    const description = fileOf(BRIEF, FEATURES_MD).description;
    expect(description).toContain("from the brief's idea");
    expect(description).toContain('one entry per main feature of the idea, numbered F-01, F-02');
    expect(description).toContain('the features it depends on');
    expect(description).toContain('Under Order, the order to build the features in');
    expect(description).toContain('Add no feature the idea does not name.');
  });

  it('F-16 AC-055 a reply without the Features or the Order heading fails the check (negative case)', () => {
    const file = fileOf(BRIEF, FEATURES_MD);
    expect(
      checkReply({ files: [file] }, new Map([[FEATURES_MD, '# Drive and Guide features\n\n## Features\n']])),
    ).toEqual([{ path: FEATURES_MD, message: 'is missing the heading "## Order"' }]);
  });

  it('F-16 AC-055 CLAUDE.md links to it, and the stories template names it as the feature entry', () => {
    expect(fileOf(BRIEF, 'CLAUDE.md').layout).toContain('the feature list in `spec/documents/features.md`');
    expect(fileOf(BRIEF, 'spec/specifications/F-00-template/stories.md').layout).toContain(
      "Feature entry: the feature's entry in `spec/documents/features.md`.",
    );
  });
});
