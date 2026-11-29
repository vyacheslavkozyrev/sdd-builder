import { useState } from 'react';
import { Box, TextField, Typography, useTheme } from '@mui/material';
import { bodyCounterText } from './FlowPanel.js';
import { AgentToolRows } from './AgentRows.js';
import { setAgentModel } from './blockAgentFields.js';
import { editAgentField, type AgentBlock, type AgentField } from './blockFields.js';
import { getBlockPanelStyles } from './blockPanelStyles.js';
import type { Model, Pipeline, Rule } from './fields.js';
import type { Flow } from './model.js';
import type { PlacedFinding } from './marks.js';
import { ArgumentRows } from './ArgumentRows.js';
import { RuleTagRows } from './RuleTagRows.js';
import { endOnEnter } from './rowShared.js';
import { emptyReasonOf, isEmptyText, keyUpText, refusalOf } from './requiredText.js';
import { noFindings, BlockFindings, DeleteBlockFooter } from './blockPanelShared.js';

// The Agent panel of the flow tab (F-12 AC-022 to AC-029), as screen 02 draws it. The shared findings list and
// Delete block footer are in blockPanelShared.tsx.

// The models offered by the model field (AC-025). The blank option unsets the model.
const MODELS: readonly Model[] = ['haiku', 'sonnet', 'opus', 'inherit'];

type TextFieldName = AgentField;
type FieldName = TextFieldName | 'model';

// The result of one edit as the panel settles it: the new pipeline, or the reason for the field refused.
type PanelResult = { readonly ok: true; readonly pipeline: Pipeline } | { readonly ok: false; readonly reason: string };

// What the panel holds beyond the saved pipeline: the text as typed for the text fields, and the reason of
// each refused value. The state belongs to one block; another block starts with none.
interface EditState {
  readonly target: string;
  readonly drafts: Partial<Record<TextFieldName, string | undefined>>;
  readonly refusals: Partial<Record<FieldName, string | undefined>>;
}

export interface AgentPanelProps {
  readonly pipelineState: Pipeline;
  readonly rules: readonly Rule[];
  readonly flow: Flow;
  readonly block: AgentBlock;
  readonly onChange: (pipelineState: Pipeline) => void;
  // The structure marks of this block and its arrows, listed read-only (F-12 AC-045). None when not given.
  readonly findings?: readonly PlacedFinding[];
}

function emptyState(target: string): EditState {
  return { target, drafts: {}, refusals: {} };
}

function isTextField(field: FieldName): field is TextFieldName {
  return field === 'name' || field === 'description' || field === 'body';
}

export function AgentPanel({ pipelineState, rules, flow, block, onChange, findings = noFindings }: AgentPanelProps) {
  const styles = getBlockPanelStyles(useTheme());
  const target = `${flow.id}/${block.id}`;
  const [edits, setEdits] = useState<EditState>(() => emptyState(target));
  const state = edits.target === target ? edits : emptyState(target);

  const shownText = (field: TextFieldName): string => state.drafts[field] ?? block[field] ?? '';

  // Settles one edit of `field`. An accepted edit reports the new pipeline and clears the field's refusal. A refused
  // empty required text keeps its draft under the reason; any other refused text drops the draft, so the saved value shows
  // again under its reason.
  function settle(field: FieldName, result: PanelResult, typed?: string) {
    const emptyTyped = typed !== undefined && isEmptyText(typed);
    const drafts = { ...state.drafts };
    if (isTextField(field)) {
      drafts[field] = result.ok || emptyTyped ? typed : undefined;
    }
    // Every text field of the Agent is required: a refused text with content reverts to the saved value and shows the
    // parser's reason (F-16 AC-042), and a refused empty text keeps its draft under the reason (device fix 2026-11-24).
    const refusals = { ...state.refusals };
    refusals[field] = result.ok ? undefined : result.reason;
    if (result.ok) {
      onChange(result.pipeline);
    }
    setEdits({ target, drafts, refusals });
  }

  function editText(field: TextFieldName, value: string) {
    settle(field, editAgentField(pipelineState, rules, flow.id, block.id, { field, value }), value);
  }

  // The name is checked only when it is committed (focus leaves the field, or Enter). A typed name is held as a
  // draft until then, and typing clears the field's refusal at once, so a refusal shows only for the value that
  // was committed.
  function editName(value: string) {
    setEdits({
      target,
      drafts: { ...state.drafts, name: value },
      refusals: { ...state.refusals, name: undefined },
    });
  }

  // Commits the held name: the parser accepts it or refuses it with its reason, and a refusal keeps the saved
  // name showing. A held name equal to the saved one is not sent again.
  function commitName() {
    const held = state.drafts.name;
    if (held === undefined || held === block.name) return;
    settle('name', editAgentField(pipelineState, rules, flow.id, block.id, { field: 'name', value: held }), held);
  }

  // The key press check of a required text (device fix 2026-11-24): while the text is empty its error is the parser's
  // reason for an empty value. Text with content keeps the reason of its last edit (F-16 AC-042).
  function checkText(field: TextFieldName, text: string) {
    if (!isEmptyText(text)) return;
    const refusals = { ...state.refusals };
    refusals[field] = emptyReasonOf(text, () =>
      refusalOf(editAgentField(pipelineState, rules, flow.id, block.id, { field, value: '' })),
    );
    setEdits({ target, drafts: state.drafts, refusals });
  }

  function editModel(value: string) {
    settle('model', setAgentModel(pipelineState, rules, flow.id, block.id, value === '' ? undefined : value));
  }

  // The ids a field's input is described by: its refusal's id while a refusal shows, plus any extra ids.
  // Left unset when neither applies, so no attribute names an element that is not drawn.
  const describedBy = (field: FieldName, ...extra: string[]): string | undefined => {
    const ids = state.refusals[field] === undefined ? extra : [...extra, `block-agent-${field}-refusal`];
    return ids.length === 0 ? undefined : ids.join(' ');
  };

  // Every Agent field's refusal sits in its field's control box, 4 px under the field (device fix 2026-11-24).
  const refusal = (field: FieldName) => {
    const reason = state.refusals[field];
    return reason === undefined ? null : (
      <Typography id={`block-agent-${field}-refusal`} component="p" sx={styles.controlRefusal}>
        {reason}
      </Typography>
    );
  };

  const body = shownText('body');

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography component="h2" sx={styles.title}>
          {`Agent: ${block.name}`}
        </Typography>
        <Typography component="p" sx={styles.subtitle}>
          {`Agent block in the ${flow.name} flow`}
        </Typography>
      </Box>

      <Box sx={styles.scroll}>
        <Box sx={styles.agentGroup}>
          <Typography component="label" htmlFor="block-agent-name" sx={styles.fieldLabel}>
            Name
          </Typography>
          <Box sx={styles.control}>
            <TextField
              id="block-agent-name"
              value={shownText('name')}
              onChange={(event) => {
                editName(event.target.value);
              }}
              onBlur={commitName}
              sx={styles.field}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy('name'),
                  onKeyDown: endOnEnter,
                  onKeyUp: keyUpText((text) => {
                    checkText('name', text);
                  }),
                },
              }}
            />
            {refusal('name')}
          </Box>
        </Box>

        <Box sx={styles.agentGroup}>
          <Typography component="label" htmlFor="block-agent-description" sx={styles.fieldLabel}>
            Description
          </Typography>
          <Box sx={styles.control}>
            <TextField
              id="block-agent-description"
              value={shownText('description')}
              onChange={(event) => {
                editText('description', event.target.value);
              }}
              sx={styles.field}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy('description'),
                  onKeyUp: keyUpText((text) => {
                    checkText('description', text);
                  }),
                },
              }}
            />
            {refusal('description')}
          </Box>
        </Box>

        <ArgumentRows
          key={`${target}-arguments`}
          target={{ kind: 'agent', flowId: flow.id, blockId: block.id }}
          pipelineState={pipelineState}
          rules={rules}
          onChange={onChange}
        />

        <Box sx={styles.group}>
          <Typography component="label" htmlFor="block-agent-model" sx={styles.fieldLabel}>
            Model
          </Typography>
          <Box sx={styles.control}>
            <TextField
              id="block-agent-model"
              select
              value={block.model ?? ''}
              onChange={(event) => {
                editModel(event.target.value);
              }}
              sx={styles.select}
              slotProps={{ select: { native: true }, htmlInput: { 'aria-describedby': describedBy('model') } }}
            >
              <option value="" />
              {MODELS.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </TextField>
            {refusal('model')}
          </Box>
        </Box>

        <AgentToolRows
          key={`${target}-tools`}
          flowId={flow.id}
          blockId={block.id}
          pipelineState={pipelineState}
          rules={rules}
          onChange={onChange}
        />

        <RuleTagRows
          key={`${target}-rule-tags`}
          target={{ kind: 'agent', flowId: flow.id, blockId: block.id }}
          pipelineState={pipelineState}
          rules={rules}
          onChange={onChange}
        />

        <Box sx={styles.group}>
          <Typography component="label" htmlFor="block-agent-body" sx={styles.fieldLabel}>
            Body · required
          </Typography>
          <Box sx={styles.control}>
            <TextField
              id="block-agent-body"
              multiline
              minRows={3}
              value={body}
              onChange={(event) => {
                editText('body', event.target.value);
              }}
              sx={styles.multilineField}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy('body', 'block-agent-body-counter'),
                  onKeyUp: keyUpText((text) => {
                    checkText('body', text);
                  }),
                },
              }}
            />
            {refusal('body')}
          </Box>
          <Typography id="block-agent-body-counter" component="p" sx={styles.counter}>
            {bodyCounterText(body)}
          </Typography>
        </Box>
        <BlockFindings findings={findings} />
      </Box>

      <DeleteBlockFooter pipelineState={pipelineState} flow={flow} block={block} onChange={onChange} />
    </Box>
  );
}
