import { describe, expect, it } from 'vitest';
import { findingPlace } from '../src/analyze/findingPlace.js';
import type { WizardValues } from '../src/wizard/state.js';
import { valuesWith } from './wizardValues.js';

// The place of a finding's path in the wizard values (F-16 AC-040, AC-041). The default pipeline's first flow is
// "Specify", with Start, the "specify" Agent and End as its first three blocks.
function values(): WizardValues {
  return {
    ...valuesWith('Tracker', 'Log hours'),
    rules: [
      { id: 'r1', name: 'Code style', description: '' },
      { id: 'r2', name: '  ', description: '' },
    ],
  };
}

describe('F-16 AC-040 a finding names its place, not its path', () => {
  it.each([
    ['name', 'Project name'],
    ['idea', 'Idea'],
    ['architecture', 'Architecture'],
    ['stack.language', 'Language'],
    ['stack.buildTool', 'Build tool'],
    ['stack.testFramework', 'Test framework'],
    ['rules', 'Rule blocks'],
    ['rules.0.title', 'Code style'],
    ['rules.1.title', 'Rule block 2'],
    ['pipeline.name', 'pipeline'],
    ['pipeline.flows.0.name', 'Specify'],
    ['pipeline.flows.0.blocks.1.description', 'specify'],
    ['pipeline.flows.0.blocks.0', 'Start'],
  ])('F-16 AC-040 names the path %s as %s', (path, name) => {
    expect(findingPlace(path, 'must not be blank', values()).name).toBe(name);
  });

  it('F-16 AC-040 replaces a block id quoted in a pipeline message with its name', () => {
    const flow = values().pipeline.flows[0];
    const block = flow?.blocks[1];
    if (block === undefined) throw new Error('the default pipeline has no second block');
    const place = findingPlace('pipeline.flows.0', `routes to ${block.id}`, values());
    expect(place.message).toBe('routes to specify');
  });

  it('F-16 AC-040 keeps a path it does not know as its name, with nothing to open (negative case)', () => {
    expect(findingPlace('somewhere.else', 'm', values())).toEqual({
      name: 'somewhere.else',
      message: 'm',
      target: undefined,
    });
  });
});

describe('F-16 AC-041 a finding gives the place its Open control goes to', () => {
  it('F-16 AC-041 opens step 1 on the field of the name and the idea', () => {
    expect(findingPlace('name', 'm', values()).target).toEqual({ step: 1, fieldId: 'project-name' });
    expect(findingPlace('idea', 'm', values()).target).toEqual({ step: 1, fieldId: 'project-idea' });
  });

  it('F-16 AC-041 opens step 2 on the stack field, the rule list or the rule name', () => {
    expect(findingPlace('stack.language', 'm', values()).target).toEqual({ step: 2, fieldId: 'technical-language' });
    expect(findingPlace('rules', 'm', values()).target).toEqual({ step: 2, fieldId: 'rule-add' });
    expect(findingPlace('rules.1.title', 'm', values()).target).toEqual({ step: 2, fieldId: 'rule-name-2' });
  });

  it('F-16 AC-041 opens step 3 on the flow tab, with the block when the path names one', () => {
    const flow = values().pipeline.flows[0];
    const block = flow?.blocks[1];
    if (flow === undefined || block === undefined) throw new Error('the default pipeline has no second block');
    expect(findingPlace('pipeline.flows.0.body', 'm', values()).target).toEqual({ step: 3, flowId: flow.id });
    expect(findingPlace('pipeline.flows.0.blocks.1.name', 'm', values()).target).toEqual({
      step: 3,
      flowId: flow.id,
      blockId: block.id,
    });
  });

  it('F-16 AC-041 opens the Pipeline tab for a pipeline field or a flow that is gone', () => {
    expect(findingPlace('pipeline.name', 'm', values()).target).toEqual({ step: 3 });
    expect(findingPlace('pipeline.flows.99.name', 'm', values()).target).toEqual({ step: 3 });
  });
});
