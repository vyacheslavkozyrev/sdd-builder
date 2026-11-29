import { pipeline as core } from '@sddbuilder/core';
import type { Pipeline } from '../src/builder/model.js';
import type { WizardValues } from '../src/wizard/state.js';

// A fresh copy of the default pipeline, read by the parser as the wizard holds it. Tests start from it; the app
// does not, since a new project starts empty (F-16 AC-019). No two calls share an object or an array.
export function defaultPipelineValue(): Pipeline {
  const parsed = core.parseProjectConfig({
    schemaVersion: 2,
    rules: [],
    pipeline: structuredClone(core.defaultPipeline),
  });
  if (!parsed.ok) throw new Error(`the default pipeline is refused: ${JSON.stringify(parsed.problems)}`);
  return parsed.config.pipeline;
}

// The values with a name and an idea set and the step 2 entries empty. The pipeline is the default one (F-11),
// not the empty pipeline a new project starts with (F-16 AC-019).
export function valuesWith(name: string, idea: string): WizardValues {
  return {
    name,
    idea,
    stack: { language: '', framework: '', platform: '', buildTool: '', testFramework: '' },
    architecture: '',
    rules: [],
    pipeline: defaultPipelineValue(),
  };
}
