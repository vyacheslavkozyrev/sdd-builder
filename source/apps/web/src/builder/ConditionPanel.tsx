import { useState } from 'react';
import { Box, TextField, Typography, useTheme } from '@mui/material';
import { codePointCount } from '../wizard/project.js';
import { blockName } from './blockArrows.js';
import {
  editConditionDescription,
  falseRouteOf,
  falseRouteText,
  setConditionRoundLimit,
  trueRouteText,
  type ConditionBlock,
  type ConditionFieldResult,
} from './blockCondition.js';
import { getBlockPanelStyles } from './blockPanelStyles.js';
import type { Pipeline, Rule } from './fields.js';
import type { Flow } from './model.js';
import type { PlacedFinding } from './marks.js';
import { emptyReasonOf, isEmptyText, keyUpText, refusalOf } from './requiredText.js';
import { noFindings, BlockFindings, DeleteBlockFooter } from './blockPanelShared.js';

// The Condition panel of the flow tab (F-12 AC-030 to AC-034), as screens 03 and 04 draw it. The shared findings
// list and Delete block footer are in blockPanelShared.tsx.

// The description limit of a Condition, in characters (AC-030).
const DESCRIPTION_LIMIT = 1000;

type ConditionTextField = 'description' | 'roundLimit';

// What the Condition panel holds beyond the saved pipeline: the text as typed, and the refusal of each field.
// The state belongs to one block; another block starts with none.
interface ConditionEdits {
  readonly target: string;
  readonly drafts: Partial<Record<ConditionTextField, string | undefined>>;
  readonly refusals: Partial<Record<ConditionTextField, string | undefined>>;
}

export interface ConditionPanelProps {
  readonly pipelineState: Pipeline;
  readonly rules: readonly Rule[];
  readonly flow: Flow;
  readonly block: ConditionBlock;
  readonly onChange: (pipelineState: Pipeline) => void;
  // The structure marks of this block and its arrows, listed read-only (F-12 AC-045). None when not given.
  readonly findings?: readonly PlacedFinding[];
}

function emptyConditionEdits(target: string): ConditionEdits {
  return { target, drafts: {}, refusals: {} };
}

// The Condition panel (AC-030 to AC-034). Its title names the check: an end check when its true route goes
// to End, otherwise a pre-check. The subtitle names the block its true route leads to. The false route is
// text set by its arrow (AC-032); the round limit is a field only for a return (AC-034).
export function ConditionPanel({
  pipelineState,
  rules,
  flow,
  block,
  onChange,
  findings = noFindings,
}: ConditionPanelProps) {
  const styles = getBlockPanelStyles(useTheme());
  const target = `${flow.id}/${block.id}`;
  const [edits, setEdits] = useState<ConditionEdits>(() => emptyConditionEdits(target));
  const state = edits.target === target ? edits : emptyConditionEdits(target);

  const trueTo = 'stop' in block.true ? undefined : block.true.to;
  const trueTarget = trueTo === undefined ? undefined : flow.blocks.find((item) => item.id === trueTo);
  const kind = trueTarget?.kind === 'end' ? 'end check' : 'pre-check';
  const route = falseRouteOf(flow, block);
  const shownDescription = state.drafts.description ?? block.description;
  const shownRoundLimit =
    state.drafts.roundLimit ?? (route.kind === 'return' && route.roundLimit !== null ? String(route.roundLimit) : '');

  // Settles one edit: an accepted edit reports the new pipeline; a refused one records its reason and drops
  // the draft, so the saved value shows again.
  function settle(field: ConditionTextField, result: ConditionFieldResult, typed: string) {
    // The description is required (device fix 2026-11-24): an empty one keeps its draft under the error, and a refused
    // text with content reverts with no error. The round limit keeps its own draft rule.
    const emptyTyped = field === 'description' && isEmptyText(typed);
    const drafts = { ...state.drafts };
    drafts[field] = result.ok || emptyTyped ? typed : undefined;
    const refusals = { ...state.refusals };
    const hidden = field === 'description' && !isEmptyText(typed);
    refusals[field] = result.ok || hidden ? undefined : result.reason;
    if (result.ok) {
      onChange(result.pipeline);
    }
    setEdits({ target, drafts, refusals });
  }

  // The key press check of the description (device fix 2026-11-24): its error is the parser's reason for an empty value
  // while the text is empty, and nothing once text is typed.
  function checkDescription(text: string) {
    const refusals = { ...state.refusals };
    refusals.description = emptyReasonOf(text, () =>
      refusalOf(editConditionDescription(pipelineState, rules, flow.id, block.id, '')),
    );
    setEdits({ target, drafts: state.drafts, refusals });
  }

  // The refusal of a Condition field sits in its field's control box, 4 px under the field (device fix 2026-11-24).
  const refusal = (field: ConditionTextField) => {
    const reason = state.refusals[field];
    return reason === undefined ? null : (
      <Typography id={`block-condition-${field}-refusal`} component="p" sx={styles.controlRefusal}>
        {reason}
      </Typography>
    );
  };

  const describedBy = (field: ConditionTextField, ...extra: string[]): string | undefined => {
    const ids = state.refusals[field] === undefined ? extra : [...extra, `block-condition-${field}-refusal`];
    return ids.length === 0 ? undefined : ids.join(' ');
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography component="h2" sx={styles.title}>
          {`Condition: ${kind}`}
        </Typography>
        <Typography component="p" sx={styles.subtitle}>
          {trueTarget === undefined ? 'Check on the arrow' : `Check on the arrow before ${blockName(trueTarget)}`}
        </Typography>
      </Box>

      <Box sx={styles.scroll}>
        <Box sx={styles.group}>
          <Typography component="label" htmlFor="block-condition-description" sx={styles.fieldLabel}>
            What it checks
          </Typography>
          <Box sx={styles.control}>
            <TextField
              id="block-condition-description"
              value={shownDescription}
              onChange={(event) => {
                const value = event.target.value;
                settle(
                  'description',
                  editConditionDescription(pipelineState, rules, flow.id, block.id, value),
                  value,
                );
              }}
              sx={styles.field}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy('description', 'block-condition-description-counter'),
                  onKeyUp: keyUpText((text) => {
                    checkDescription(text);
                  }),
                },
              }}
            />
            {refusal('description')}
          </Box>
          <Typography id="block-condition-description-counter" component="p" sx={styles.counter}>
            {`${codePointCount(shownDescription)} / ${DESCRIPTION_LIMIT} characters`}
          </Typography>
        </Box>

        <Box sx={styles.group}>
          <Typography component="p" sx={styles.fieldLabel}>
            True goes to
          </Typography>
          <Typography component="p" sx={styles.routeText}>
            {trueRouteText(flow, block)}
          </Typography>
        </Box>

        <Box sx={styles.group}>
          <Typography component="p" sx={styles.fieldLabel}>
            False goes to
          </Typography>
          <Typography component="p" sx={styles.routeText}>
            {falseRouteText(flow, block)}
          </Typography>
        </Box>

        {route.kind === 'return' ? (
          <Box sx={styles.group}>
            <Typography component="label" htmlFor="block-condition-round-limit" sx={styles.fieldLabel}>
              Round limit
            </Typography>
            <Box sx={styles.control}>
              <Box sx={styles.roundRow}>
                <TextField
                  id="block-condition-round-limit"
                  value={shownRoundLimit}
                  onChange={(event) => {
                    const value = event.target.value;
                    settle(
                      'roundLimit',
                      setConditionRoundLimit(pipelineState, rules, flow.id, block.id, value),
                      value,
                    );
                  }}
                  sx={styles.roundField}
                  slotProps={{ htmlInput: { 'aria-describedby': describedBy('roundLimit') } }}
                />
                <Typography component="span" sx={styles.roundUnit}>
                  rounds
                </Typography>
              </Box>
              {refusal('roundLimit')}
            </Box>
          </Box>
        ) : null}
        <BlockFindings findings={findings} />
      </Box>

      <DeleteBlockFooter pipelineState={pipelineState} flow={flow} block={block} onChange={onChange} />
    </Box>
  );
}
