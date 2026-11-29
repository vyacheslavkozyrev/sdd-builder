import type { Block, Flow } from '../model.js';
import { childPath, ROOT_PATH } from './primitives.js';

// The document paths that the checks and the structural analysis report at (F-02 AC-005, F-03). One definition, so
// every problem and finding names the pipeline, a flow or a block in the same way.

export const PIPELINE_PATH = childPath(ROOT_PATH, 'pipeline');
export const FLOWS_PATH = childPath(PIPELINE_PATH, 'flows');

// The path of a flow by its position in the document: `pipeline.flows.<index>`.
export function flowPath(flow: Pick<Flow, 'index'>): string {
  return childPath(FLOWS_PATH, String(flow.index));
}

// The path of a block of a flow by their positions: `pipeline.flows.<flow index>.blocks.<block index>`.
export function blockPath(flow: Pick<Flow, 'index'>, block: Pick<Block, 'index'>): string {
  return childPath(childPath(flowPath(flow), 'blocks'), String(block.index));
}
