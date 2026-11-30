import type { Block, Flow, Route } from './model.js';

// The arrow order of a flow (F-12 owner decision 2026-11-24): "later" and "earlier" between blocks of a flow mean
// this order. It is a forward order: every block comes after each block whose forward arrow (a next, or a route
// without a roundLimit) leads to it, so a forward arrow always points later, also where two branches join (F-16
// AC-047). A return (a route with a roundLimit) is not a forward arrow and does not count. The blocks the arrows from
// Start reach come first, then the blocks they do not reach, ordered the same way among themselves, so a chain that is
// not linked to Start yet keeps its direction. Among blocks that are ready at the same time, the one the arrows from
// Start reach first comes first (breadth-first), then the rest in list order. Where
// arrows close a loop (a config that is not valid), the loop is broken at the block with the lowest rank. Every End
// comes last, in the same rank order (F-16 AC-045): an End has no output, so an arrow into it can never close a
// loop and is never a return. Pure: no I/O.
export function flowArrowOrder(flow: Flow): readonly string[] {
  const byId = new Map<string, Block>();
  for (const block of flow.blocks) {
    if (!byId.has(block.id)) byId.set(block.id, block);
  }
  const blocks = [...byId.values()];
  const { rank, reached } = ranksOf(flow, byId);
  const byRank = (a: Block, b: Block): number => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0);

  const steps = blocks.filter((block) => block.kind !== 'end');
  const ends = blocks
    .filter((block) => block.kind === 'end')
    .sort(byRank)
    .map((block) => block.id);
  return [
    ...forwardOrder(steps.filter((block) => reached.has(block.id)).sort(byRank)),
    ...forwardOrder(steps.filter((block) => !reached.has(block.id)).sort(byRank)),
    ...ends,
  ];
}

// Orders a group of blocks (given in rank order) so each comes after the blocks of the group whose forward arrows
// lead to it. Arrows from outside the group do not count, so a block no arrow from Start reaches never moves a block
// that one does reach. A loop is broken at its block with the lowest rank.
function forwardOrder(group: readonly Block[]): string[] {
  const waiting = new Map<string, number>(group.map((block) => [block.id, 0]));
  for (const block of group) {
    for (const targetId of forwardTargets(block)) {
      const count = waiting.get(targetId);
      if (count !== undefined) waiting.set(targetId, count + 1);
    }
  }

  const order: string[] = [];
  const placed = new Set<string>();
  while (order.length < group.length) {
    const rest = group.filter((block) => !placed.has(block.id));
    const next = rest.find((block) => waiting.get(block.id) === 0) ?? rest[0];
    if (next === undefined) break;
    placed.add(next.id);
    order.push(next.id);
    for (const targetId of forwardTargets(next)) {
      const count = waiting.get(targetId);
      if (count !== undefined) waiting.set(targetId, count - 1);
    }
  }
  return order;
}

// The rank of each block: the blocks the arrows from Start reach, breadth-first, then the rest in list order. `reached`
// holds the blocks the arrows from Start reach.
function ranksOf(
  flow: Flow,
  byId: ReadonlyMap<string, Block>,
): { rank: ReadonlyMap<string, number>; reached: ReadonlySet<string> } {
  const rank = new Map<string, number>();
  const start = flow.blocks.find((block) => block.kind === 'start');
  const queue: Block[] = start === undefined ? [] : [start];
  while (queue.length > 0) {
    const block = queue.shift();
    if (block === undefined || rank.has(block.id)) continue;
    rank.set(block.id, rank.size);
    for (const targetId of arrowTargets(block)) {
      const target = byId.get(targetId);
      if (target !== undefined && !rank.has(targetId)) queue.push(target);
    }
  }
  const reached = new Set(rank.keys());
  for (const block of byId.values()) {
    if (!rank.has(block.id)) rank.set(block.id, rank.size);
  }
  return { rank, reached };
}

// The ids a block's forward arrows lead to: every arrow except a return (a route with a roundLimit).
function forwardTargets(block: Block): readonly string[] {
  if (block.kind !== 'condition') return arrowTargets(block);
  return [block.true, block.false]
    .filter((route) => route === undefined || !('roundLimit' in route))
    .map(routeTarget)
    .filter((id): id is string => id !== null);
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
