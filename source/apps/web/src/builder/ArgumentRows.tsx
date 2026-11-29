import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Box, Button, Checkbox, FormControlLabel, TextField, Typography, useTheme } from '@mui/material';
import { addFlowArgument, editFlowArgument, removeFlowArgument } from './fields.js';
import type { Argument, ArgumentRow, Pipeline, Rule, RowResult } from './fields.js';
import { addAgentArgument, editAgentArgument, removeAgentArgument } from './blockAgentFields.js';
import { agentAt } from './blockFields.js';
import { newId } from './model.js';
import { addPipelineArgument, editPipelineArgument, removePipelineArgument } from './pipelineFields.js';
import { getRowEditorStyles } from './rowEditorStyles.js';
import { emptyReasonOf, isEmptyText, keyUpText } from './requiredText.js';
import {
  flowOf,
  attemptOf,
  settledRefusal,
  removedRefusal,
  Refusal,
  describedBy,
  CurrentPipelineContext,
  endOnEnter,
  type ListTarget,
  type TargetListProps,
} from './rowShared.js';

// The argument list editor of the builder panels (F-11 AC-024, AC-043; F-12 AC-022; F-16 AC-023, AC-026,
// AC-027). The shared targets, props and refusal display are in rowShared.tsx.

function argumentsOf(pipelineState: Pipeline, target: ListTarget): readonly Argument[] {
  switch (target.kind) {
    case 'pipeline':
      return pipelineState.arguments;
    case 'flow':
      return flowOf(pipelineState, target.flowId).arguments;
    case 'agent':
      return agentAt(pipelineState, target.flowId, target.blockId).agent.arguments;
  }
}

function addArgumentTo(
  pipelineState: Pipeline,
  rules: readonly Rule[],
  target: ListTarget,
  row: ArgumentRow,
): RowResult {
  switch (target.kind) {
    case 'pipeline':
      return addPipelineArgument(pipelineState, rules, row);
    case 'flow':
      return addFlowArgument(pipelineState, rules, target.flowId, row);
    case 'agent':
      return addAgentArgument(pipelineState, rules, target.flowId, target.blockId, row);
  }
}

function editArgumentAt(
  pipelineState: Pipeline,
  rules: readonly Rule[],
  target: ListTarget,
  position: number,
  row: ArgumentRow,
): RowResult {
  switch (target.kind) {
    case 'pipeline':
      return editPipelineArgument(pipelineState, rules, position, row);
    case 'flow':
      return editFlowArgument(pipelineState, rules, target.flowId, position, row);
    case 'agent':
      return editAgentArgument(pipelineState, rules, target.flowId, target.blockId, position, row);
  }
}

function removeArgumentAt(pipelineState: Pipeline, target: ListTarget, position: number): Pipeline {
  switch (target.kind) {
    case 'pipeline':
      return removePipelineArgument(pipelineState, position);
    case 'flow':
      return removeFlowArgument(pipelineState, target.flowId, position);
    case 'agent':
      return removeAgentArgument(pipelineState, target.flowId, target.blockId, position);
  }
}

// The text of a new argument line, its required flag (ticked before the line is saved) and the parser's reason
// for it, when the name was refused.
interface NewArgument {
  readonly text: string;
  readonly required: boolean;
  readonly refusal: string | undefined;
}

// A saved row whose name was typed and not yet left: its position and the text in the field.
interface SavedEdit {
  readonly position: number;
  readonly text: string;
}

// The last refusal of a saved row: its position, the parser's reason, and a count that changes on each refusal.
interface ArgumentRefusal {
  readonly position: number;
  readonly reason: string | undefined;
  readonly attempt: number;
}

// Whether the holder of a list is still in the pipeline (its flow, and for an Agent its block).
function holderExists(pipelineState: Pipeline, target: ListTarget): boolean {
  switch (target.kind) {
    case 'pipeline':
      return true;
    case 'flow':
      return pipelineState.flows.some((flow) => flow.id === target.flowId);
    case 'agent':
      return pipelineState.flows.some(
        (flow) =>
          flow.id === target.flowId &&
          flow.blocks.some((block) => block.id === target.blockId && block.kind === 'agent'),
      );
  }
}

// The list with a saved row's edited name written in, or undefined when the row is gone, its name is unchanged, or the
// name or the parser refuses it. A refused edit is discarded with no error, as the saved list keeps its name (F-16 AC-023).
function withEditedName(
  pipelineState: Pipeline,
  rules: readonly Rule[],
  target: ListTarget,
  edit: SavedEdit,
): Pipeline | undefined {
  const saved = argumentsOf(pipelineState, target)[edit.position];
  if (saved === undefined || edit.text === saved.hint || nameRefusal(edit.text) !== undefined) return undefined;
  const result = editArgumentAt(pipelineState, rules, target, edit.position, {
    id: saved.id,
    required: saved.required,
    hint: edit.text,
  });
  return result.ok ? result.pipeline : undefined;
}

// The reason shown for a name with no letter or digit (F-16 AC-026). The name is the argument's hint; its id is a GUID.
const NAME_REASON = 'Needs a letter or digit.';

// The refusal of a typed name with no letter or digit, or undefined when the name has one. A name that passes here is
// still checked by the parser with the rest of the row.
function nameRefusal(name: string): RowResult | undefined {
  return /[\p{L}\p{N}]/u.test(name) ? undefined : { ok: false, reason: NAME_REASON };
}

// The parser's answer for a new line: the row it adds, with a new GUID as its id and the typed name as its hint (F-16 AC-027).
function addNewLine(
  pipelineState: Pipeline,
  rules: readonly Rule[],
  target: ListTarget,
  text: string,
  required: boolean,
): RowResult {
  return nameRefusal(text) ?? addArgumentTo(pipelineState, rules, target, { id: newId(), required, hint: text });
}

// The list with a new line added, or undefined when the line is blank or its name or the parser refuses it.
function withNewLine(
  pipelineState: Pipeline,
  rules: readonly Rule[],
  target: ListTarget,
  text: string,
  required: boolean,
): Pipeline | undefined {
  if (isEmptyText(text)) return undefined;
  const result = addNewLine(pipelineState, rules, target, text, required);
  return result.ok ? result.pipeline : undefined;
}

// The argument list (F-11 AC-024, AC-043; screens 01 and 07): a title with + in it, then one row per argument. A saved
// row is a field with its name (the hint), a "required" checkbox and a minus. The name is edited in place and is
// checked when it loses focus (or Enter). The checkbox saves the argument's required flag through the parser. A refused
// edit keeps the saved values and shows the reason beneath the row. The user never types an id (F-16 AC-027). + adds one
// line after the list, a text box, a "required" checkbox and a minus; the list is closed until + is pressed. The line's
// text is the argument's name: an accepted line is saved with a new GUID id, the typed name as its hint and the required
// flag the checkbox shows (a new one starts unrequired). A blank line is discarded on blur. A name with no letter or digit
// stays open with the reason beneath it, until a corrected name is accepted (F-16 AC-026).
// A line still open when the list unmounts (another block or flow is selected, or its holder is deleted) is saved as
// blur would save it, unless its holder is gone. A saved name typed and not yet left is saved the same way, and a refused
// one is discarded (F-16 AC-023).
export function ArgumentRows({ target, pipelineState, rules, onChange }: TargetListProps) {
  const styles = getRowEditorStyles(useTheme());
  const idBase = useId();
  const [adding, setAdding] = useState<NewArgument | undefined>(undefined);
  const [refused, setRefused] = useState<ArgumentRefusal | undefined>(undefined);
  const rows = argumentsOf(pipelineState, target);
  const newRefusalId = `${idBase}-new-refusal`;

  const current = useContext(CurrentPipelineContext);

  // The saved name typed and not yet left. It is set on each change and cleared when the field loses focus.
  const edited = useRef<SavedEdit | undefined>(undefined);

  // The values of the last commit, read when the list unmounts.
  const latest = useRef({ pipelineState, rules, target, onChange, adding, current });
  useEffect(() => {
    latest.current = { pipelineState, rules, target, onChange, adding, current };
  });

  // A line is held in state until focus leaves it, and so is a saved name. When another block or flow is selected the list
  // unmounts first, so an accepted line or name is saved then, as losing focus would have saved it (F-16 AC-023). The
  // pipeline is the step's current one: when the holder was deleted, the line or name goes with it and nothing is written.
  useEffect(
    () => () => {
      const {
        pipelineState: rendered,
        rules: ruleList,
        target: holder,
        onChange: change,
        adding: line,
        current: step,
      } = latest.current;
      const state = step?.current ?? rendered;
      if (!holderExists(state, holder)) return;
      const savedName =
        edited.current === undefined ? undefined : withEditedName(state, ruleList, holder, edited.current);
      const base = savedName ?? state;
      const next =
        line === undefined ? savedName : (withNewLine(base, ruleList, holder, line.text, line.required) ?? savedName);
      if (next !== undefined) change(next);
    },
    [],
  );

  // A blank line is discarded on blur, with no message. A line with text is checked and sent to the parser with a new id. An
  // accepted line is saved and closes. A refused line stays open with the parser's reason beneath it, and nothing is saved
  // (F-16 AC-026).
  function commitNew(text: string, required: boolean) {
    if (isEmptyText(text)) {
      setAdding(undefined);
      return;
    }
    const result = addNewLine(pipelineState, rules, target, text, required);
    if (result.ok) {
      onChange(result.pipeline);
      setAdding(undefined);
      return;
    }
    setAdding((current) => (current === undefined ? current : { ...current, refusal: result.reason }));
  }

  // The key press check of a new line (device fix 2026-11-24): its error is the reason for an empty name while
  // the text is empty, and nothing once text is typed.
  function checkNew(text: string) {
    setAdding((current) =>
      current === undefined ? current : { ...current, refusal: emptyReasonOf(text, () => NAME_REASON) },
    );
  }

  // Sends a saved row with the values given. An accepted row is saved. A refused name with text reverts to the saved name and
  // shows the reason (F-16 AC-042). An empty name keeps its text beneath the reason. A refused flag keeps the row and shows its reason.
  // Only the refused row is drawn again, so the field the user moved to keeps its focus.
  function saveRow(position: number, row: ArgumentRow, byText: boolean) {
    const result =
      (byText ? nameRefusal(row.hint) : undefined) ?? editArgumentAt(pipelineState, rules, target, position, row);
    if (result.ok) {
      onChange(result.pipeline);
      setRefused((current) => settledRefusal(current, position));
      return;
    }
    if (!byText) {
      setRefused((current) => ({ position, reason: result.reason, attempt: attemptOf(current, position) + 1 }));
      return;
    }
    if (isEmptyText(row.hint)) {
      setRefused((current) => ({ position, reason: result.reason, attempt: attemptOf(current, position) }));
      return;
    }
    setRefused((current) => ({ position, reason: result.reason, attempt: attemptOf(current, position) + 1 }));
  }

  // The key press check of a saved name (device fix 2026-11-24). The row keeps its count, so its text is not drawn again.
  function checkRow(position: number, item: Argument, text: string) {
    setRefused((current) => ({
      position,
      reason: emptyReasonOf(text, () => NAME_REASON),
      attempt: attemptOf(current, position),
    }));
  }

  // An unchanged name is not sent. The id and the required flag are kept.
  function commitEdit(position: number, item: Argument, text: string) {
    if (text === item.hint) return;
    saveRow(position, { id: item.id, required: item.required, hint: text }, true);
  }

  // The checkbox saves the flag at once, with the saved id and name.
  function commitRequired(position: number, item: Argument, required: boolean) {
    saveRow(position, { id: item.id, required, hint: item.hint }, false);
  }

  function removeAt(position: number) {
    // A pending saved name is dropped: the rows after the removed one move up, so its position would name another row.
    edited.current = undefined;
    onChange(removeArgumentAt(pipelineState, target, position));
    setRefused((current) => removedRefusal(current, position));
  }

  return (
    <Box sx={styles.list}>
      <Box sx={styles.titleRow}>
        <Typography component="p" sx={styles.title}>
          Arguments
        </Typography>
        <Button
          variant="outlined"
          aria-label="Add argument"
          onClick={() => {
            setAdding((current) => current ?? { text: '', required: false, refusal: undefined });
          }}
          sx={styles.addButton}
        >
          +
        </Button>
      </Box>

      {rows.map((item, position) => {
        const refusalId = `${idBase}-refusal-${position}`;
        const isRefused = refused !== undefined && refused.position === position;
        const reason = isRefused ? refused.reason : undefined;
        return (
          <Box key={position} role="group" aria-label={`Argument ${position + 1}`} sx={styles.row}>
            <Box sx={styles.rowLine}>
              <TextField
                // Keyed by the saved name, so a row that moves up after a removal shows its own name; and by the refusal
                // count, so a refused text is drawn again from the saved name.
                key={`${item.hint}-${isRefused ? refused.attempt : 0}`}
                defaultValue={item.hint}
                error={reason !== undefined}
                onChange={(event) => {
                  edited.current = { position, text: event.target.value };
                }}
                onBlur={(event) => {
                  edited.current = undefined;
                  commitEdit(position, item, event.target.value);
                }}
                sx={styles.input}
                slotProps={{
                  htmlInput: {
                    'aria-label': `Argument ${position + 1} name`,
                    'aria-describedby': describedBy(reason !== undefined, refusalId),
                    onKeyDown: endOnEnter,
                    onKeyUp: keyUpText((text) => {
                      checkRow(position, item, text);
                    }),
                  },
                }}
              />
              <FormControlLabel
                sx={styles.requiredLabel}
                control={
                  <Checkbox
                    size="small"
                    checked={item.required}
                    onChange={(event) => {
                      commitRequired(position, item, event.target.checked);
                    }}
                    sx={styles.requiredCheckbox}
                  />
                }
                label={
                  <Box component="span" sx={styles.requiredText}>
                    required
                  </Box>
                }
              />
              <Button
                variant="outlined"
                aria-label={`Remove argument ${position + 1}`}
                onClick={() => {
                  removeAt(position);
                }}
                sx={styles.minusButton}
              >
                −
              </Button>
            </Box>
            {reason === undefined ? null : <Refusal id={refusalId} reason={reason} />}
          </Box>
        );
      })}

      {adding === undefined ? null : (
        <Box
          role="group"
          aria-label="New argument"
          sx={styles.row}
          // The line is saved when focus leaves it, not when Tab moves it to the line's own required box or minus.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (next instanceof Node && event.currentTarget.contains(next)) return;
            commitNew(adding.text, adding.required);
          }}
        >
          <Box sx={styles.rowLine}>
            <TextField
              value={adding.text}
              error={adding.refusal !== undefined}
              onChange={(event) => {
                const text = event.target.value;
                setAdding((current) => (current === undefined ? current : { ...current, text }));
              }}
              sx={styles.input}
              slotProps={{
                htmlInput: {
                  'aria-label': 'New argument name',
                  'aria-describedby': describedBy(adding.refusal !== undefined, newRefusalId),
                  onKeyDown: endOnEnter,
                  onKeyUp: keyUpText((text) => {
                    checkNew(text);
                  }),
                },
              }}
            />
            <FormControlLabel
              sx={styles.requiredLabel}
              // The press keeps the focus in the line, so the line is not saved on blur before the box is ticked.
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              control={
                <Checkbox
                  size="small"
                  checked={adding.required}
                  onChange={(event) => {
                    const required = event.target.checked;
                    setAdding((current) => (current === undefined ? current : { ...current, required }));
                  }}
                  sx={styles.requiredCheckbox}
                />
              }
              label={
                <Box component="span" sx={styles.requiredText}>
                  required
                </Box>
              }
            />
            <Button
              variant="outlined"
              aria-label="Cancel new argument"
              // The press keeps the focus in the line, so the line is discarded and not saved on blur.
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              onClick={() => {
                setAdding(undefined);
              }}
              sx={styles.minusButton}
            >
              −
            </Button>
          </Box>
          {adding.refusal === undefined ? null : <Refusal id={newRefusalId} reason={adding.refusal} />}
        </Box>
      )}
    </Box>
  );
}
