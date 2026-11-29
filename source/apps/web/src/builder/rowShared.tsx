import { createContext } from 'react';
import type { KeyboardEvent } from 'react';
import { Typography, useTheme } from '@mui/material';
import type { Flow, Pipeline, Rule } from './fields.js';
import { getRowEditorStyles } from './rowEditorStyles.js';

// The row and list editors of the builder panels (F-11 AC-024 to AC-026, AC-043). The flow panel, the pipeline
// panel and the Agent panel of the flow tab (F-12 AC-022, AC-027) use the same editors: an argument list and a
// rule tag list take a `target` (the pipeline's own lists, the lists of one flow, or the lists of one Agent); the
// outcome artifact list belongs to a flow.
//
// The editors hold no pipeline value. Each edit calls the parser's functions (fields.ts and pipelineFields.ts),
// which check a copy of the pipeline (`parseProjectConfig` in core). An accepted edit is reported through
// `onChange`. A refused edit keeps the saved row and shows the parser's reason beneath the row or the field
// it belongs to. The only state is the open draft (a new row or an artifact form) and the last refusal.

export type ListTarget =
  | { readonly kind: 'pipeline' }
  | { readonly kind: 'flow'; readonly flowId: string }
  | { readonly kind: 'agent'; readonly flowId: string; readonly blockId: string };

export interface ListProps {
  readonly pipelineState: Pipeline;
  readonly rules: readonly Rule[];
  readonly onChange: (pipelineState: Pipeline) => void;
}

export interface TargetListProps extends ListProps {
  readonly target: ListTarget;
}

export interface ArtifactListProps extends ListProps {
  readonly flowId: string;
}

// Where a refusal shows: beneath the saved row at a position, or beneath the new row being added.
export type RowKey = number | 'new';

export interface RowRefusal {
  readonly row: RowKey;
  readonly reason: string;
}

// The flow `flowId` of the pipeline. A missing flow is a programmer error: the panel only shows flows of the pipeline.
export function flowOf(pipelineState: Pipeline, flowId: string): Flow {
  const flow = pipelineState.flows.find((item) => item.id === flowId);
  if (flow === undefined) {
    throw new Error(`F-11: the pipeline has no flow "${flowId}"`);
  }
  return flow;
}

// The count of the last refusal at `position`, or 0 when the last refusal is for another row. A refusal that keeps a
// row's text keeps the count, so the row is not drawn again; a refusal that reverts the row counts up.
export function attemptOf(
  current: { readonly position: number; readonly attempt: number } | undefined,
  position: number,
): number {
  return current !== undefined && current.position === position ? current.attempt : 0;
}

// The refusal left when a save of the row at `position` is accepted. The row's own refusal is drawn again from the
// saved values, so a blank text left in it is replaced by the saved one with no error. A refusal of another row stays,
// since its text is still blank and refused.
export function settledRefusal<
  T extends { readonly position: number; readonly attempt: number; readonly reason: string | undefined },
>(current: T | undefined, position: number): T | undefined {
  if (current === undefined || current.position !== position) return current;
  return { ...current, reason: undefined, attempt: current.attempt + 1 };
}

// The refusal left when the row at `position` is removed. A refusal above it stays, since its row keeps its place and
// its blank text; a refusal at or below it goes, and the rows that move up are drawn from their saved values.
export function removedRefusal<T extends { readonly position: number }>(
  current: T | undefined,
  position: number,
): T | undefined {
  return current !== undefined && current.position < position ? current : undefined;
}

// The reason of a refused value, in red beneath its field or row. The id names it for aria-describedby.
export function Refusal({ id, reason }: { readonly id: string; readonly reason: string }) {
  const styles = getRowEditorStyles(useTheme());
  return (
    <Typography id={id} component="p" sx={styles.refusal}>
      {reason}
    </Typography>
  );
}

export function describedBy(shown: boolean, id: string): string | undefined {
  return shown ? id : undefined;
}

// The pipeline the step holds now. The step sets it after each render, so a list that unmounts reads the pipeline as it
// is at that moment, not the one the list last rendered: a flow or block deleted in the same step is not written back.
export const CurrentPipelineContext = createContext<{ readonly current: Pipeline } | undefined>(undefined);

// Enter ends the edit of a one-line field, as losing focus does. Enter that ends an IME composition is not an edit end.
export function endOnEnter(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur();
}
