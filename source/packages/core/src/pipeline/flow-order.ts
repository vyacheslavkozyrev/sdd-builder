import type { Block, Flow, Route } from './model.js';

// The arrow order of a flow (F-12 owner decision 2026-11-24): "later" and "earlier" between blocks of a flow mean
// this order. It starts at the Start block and follows the arrows (next, true and false) breadth-first, each block
// once. Blocks no arrow from Start reaches follow, walked the same way from each block that no other such block
// enters, in list order, so a chain that is not linked to Start yet keeps its direction. Every End comes last, in the
// order the walk reaches them, then in list order (F-16 AC-045): an End has no output, so an arrow into it can never
// close a loop and is never a return. Pure: no I/O.
export function flowArrowOrder(flow: Flow): readonly string[] {
  const byId = new Map<string, Block>();
  for (const block of flow.blocks) {
    if (!byId.has(block.id)) byId.set(block.id, block);
  }

  const order: string[] = [];
  const ends: string[] = [];
  const seen = new Set<string>();

  // Walks breadth-first from one block. An End it reaches is kept for the end of the order.
  const walk = (first: Block): void => {
    const queue: Block[] = [first];
    while (queue.length > 0) {
      const block = queue.shift();
      if (block === undefined || seen.has(block.id)) continue;
      seen.add(block.id);
      if (block.kind === 'end') {
        ends.push(block.id);
        continue;
      }
      order.push(block.id);
      for (const targetId of arrowTargets(block)) {
        const target = byId.get(targetId);
        if (target !== undefined && !seen.has(targetId)) queue.push(target);
      }
    }
  };

  const start = flow.blocks.find((block) => block.kind === 'start');
  if (start !== undefined) walk(start);

  for (;;) {
    const rest = flow.blocks.filter((block) => block.kind !== 'end' && !seen.has(block.id));
    const first = rest[0];
    if (first === undefined) break;
    const root = rest.find((block) => !rest.some((other) => other !== block && arrowTargets(other).includes(block.id)));
    walk(root ?? first);
  }

  for (const block of flow.blocks) {
    if (block.kind === 'end' && !seen.has(block.id)) {
      seen.add(block.id);
      ends.push(block.id);
    }
  }
  return [...order, ...ends];
}

// The ids a block's arrows lead to, in output order. An empty next or a stop route leads nowhere.
function arrowTargets(block: Block): readonly string[] {
  switch (block.kind) {
    case 'start':
    case 'agent':
      return block.next === undefined || block.next === '' ? [] : [block.next];
    case 'condition':
      return [routeTarget(block.true), routeTarget(block.false)].filter((id): id is string => id !== null);
    case 'end':
      return [];
  }
}

function routeTarget(route: Route | undefined): string | null {
  if (route === undefined || !('to' in route) || route.to === '') return null;
  return route.to;
}
