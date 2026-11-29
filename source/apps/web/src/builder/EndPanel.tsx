import { useState } from 'react';
import { Box, TextField, Typography, useTheme } from '@mui/material';
import {
  editEndArtifact,
  editEndOutcome,
  END_OUTCOMES,
  producedArtifactChoices,
  producedArtifactNote,
  type EndBlock,
  type EndField,
  type EndFieldResult,
  type EndOutcome,
} from './blockEnd.js';
import { getBlockPanelStyles } from './blockPanelStyles.js';
import type { Pipeline, Rule } from './fields.js';
import type { Flow } from './model.js';
import type { PlacedFinding } from './marks.js';
import { noFindings, BlockFindings, DeleteBlockFooter } from './blockPanelShared.js';

// The End panel of the flow tab (F-12 AC-035, AC-036, AC-043; F-16 AC-024, AC-031, AC-032), as screen 01 draws
// it. The shared findings list and Delete block footer are in blockPanelShared.tsx.

export interface EndPanelProps {
  readonly pipelineState: Pipeline;
  readonly rules: readonly Rule[];
  readonly flow: Flow;
  readonly block: EndBlock;
  readonly onChange: (pipelineState: Pipeline) => void;
  // The structure marks of this block and its arrows, listed read-only (F-12 AC-045). None when not given.
  readonly findings?: readonly PlacedFinding[];
}

// What the End panel holds beyond the saved pipeline: the reason of each refused field. The state belongs to
// one block; another block starts with none.
interface EndEdits {
  readonly target: string;
  readonly refusals: Partial<Record<EndField, string | undefined>>;
}

function emptyEndEdits(target: string): EndEdits {
  return { target, refusals: {} };
}

// The End panel (AC-035, AC-036, AC-043), as screen 01 draws it: the title "End", the subtitle, Outcome and
// Produced artifact, then the Delete block control at the foot. Delete is disabled on the flow's last End, with
// its reason shown under it.
export function EndPanel({ pipelineState, rules, flow, block, onChange, findings = noFindings }: EndPanelProps) {
  const styles = getBlockPanelStyles(useTheme());
  const target = `${flow.id}/${block.id}`;
  const [edits, setEdits] = useState<EndEdits>(() => emptyEndEdits(target));
  const state = edits.target === target ? edits : emptyEndEdits(target);

  const choices = producedArtifactChoices(flow);
  const artifactNote = producedArtifactNote(flow);
  // A saved value the flow does not offer (the structure check marks it, and for `none` the reason is refused) is kept as
  // one disabled option, so the control shows the saved value without offering it as a choice (F-16 AC-032). A blank
  // value is None: the End produces no artifact (AC-024).
  const saved = block.producedArtifact;
  const staleArtifact = saved !== '' && !choices.includes(saved) ? saved : undefined;

  // Settles one edit: an accepted edit reports the new pipeline and clears the field's refusal; a refused one
  // records its reason, and the saved value stays in the select.
  function settle(field: EndField, result: EndFieldResult) {
    const refusals = { ...state.refusals };
    refusals[field] = result.ok ? undefined : result.reason;
    if (result.ok) {
      onChange(result.pipeline);
    }
    setEdits({ target, refusals });
  }

  const refusal = (field: EndField) => {
    const reason = state.refusals[field];
    return reason === undefined ? null : (
      <Typography id={`block-end-${field}-refusal`} component="p" sx={styles.refusal}>
        {reason}
      </Typography>
    );
  };

  const describedBy = (field: EndField): string | undefined =>
    state.refusals[field] === undefined ? undefined : `block-end-${field}-refusal`;

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography component="h2" sx={styles.title}>
          End
        </Typography>
        <Typography component="p" sx={styles.subtitle}>
          The flow's exit, last on the canvas
        </Typography>
      </Box>

      <Box sx={styles.scroll}>
        <Box sx={styles.group}>
          <Typography component="label" htmlFor="block-end-outcome" sx={styles.fieldLabel}>
            Outcome
          </Typography>
          <TextField
            id="block-end-outcome"
            select
            value={block.outcome}
            onChange={(event) => {
              const outcome = END_OUTCOMES.find((item) => item === event.target.value);
              if (outcome !== undefined) {
                settle('outcome', editEndOutcome(pipelineState, rules, flow.id, block.id, outcome));
              }
            }}
            sx={styles.select}
            slotProps={{ select: { native: true }, htmlInput: { 'aria-describedby': describedBy('outcome') } }}
          >
            {END_OUTCOMES.map((outcome: EndOutcome) => (
              <option key={outcome} value={outcome}>
                {outcome}
              </option>
            ))}
          </TextField>
          {refusal('outcome')}
        </Box>

        <Box sx={styles.group}>
          <Typography
            component={artifactNote === undefined ? 'label' : 'p'}
            htmlFor={artifactNote === undefined ? 'block-end-artifact' : undefined}
            sx={styles.fieldLabel}
          >
            Produced artifact
          </Typography>
          {artifactNote === undefined ? (
            <TextField
              id="block-end-artifact"
              select
              value={block.producedArtifact}
              onChange={(event) => {
                settle(
                  'producedArtifact',
                  editEndArtifact(pipelineState, rules, flow.id, block.id, event.target.value),
                );
              }}
              sx={styles.select}
              slotProps={{
                select: { native: true },
                htmlInput: { 'aria-describedby': describedBy('producedArtifact') },
              }}
            >
              <option value="">None</option>
              {staleArtifact !== undefined && (
                <option value={staleArtifact} disabled>
                  {staleArtifact}
                </option>
              )}
              {choices.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </TextField>
          ) : (
            <Typography component="p" sx={styles.routeText}>
              {artifactNote}
            </Typography>
          )}
          {refusal('producedArtifact')}
        </Box>
        <BlockFindings findings={findings} />
      </Box>

      <DeleteBlockFooter pipelineState={pipelineState} flow={flow} block={block} onChange={onChange} />
    </Box>
  );
}
