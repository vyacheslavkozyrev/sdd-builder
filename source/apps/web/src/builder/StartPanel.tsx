import { Box, Typography, useTheme } from '@mui/material';
import type { pipeline as core } from '@sddbuilder/core';
import { getBlockPanelStyles } from './blockPanelStyles.js';
import type { Pipeline } from './fields.js';
import type { Flow } from './model.js';
import type { PlacedFinding } from './marks.js';
import { noFindings, BlockFindings, DeleteBlockFooter } from './blockPanelShared.js';

// The Start panel of the flow tab (F-12 AC-011, AC-042). The shared findings list and Delete block footer are in
// blockPanelShared.tsx.

type StartBlock = core.StartBlock;

export interface StartPanelProps {
  readonly pipelineState: Pipeline;
  readonly flow: Flow;
  readonly block: StartBlock;
  readonly onChange: (pipelineState: Pipeline) => void;
  // The structure marks of this block and its arrows, listed read-only (F-12 AC-045). None when not given.
  readonly findings?: readonly PlacedFinding[];
}

// The Start panel (F-12 AC-011, AC-042). It has no field: the title, the subtitle, and the Delete block control,
// disabled with "A flow keeps its Start block." because a flow keeps its Start. The empty scroll area pushes the
// footer to the foot of the panel.
export function StartPanel({ pipelineState, flow, block, onChange, findings = noFindings }: StartPanelProps) {
  const styles = getBlockPanelStyles(useTheme());

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography component="h2" sx={styles.title}>
          Start
        </Typography>
        <Typography component="p" sx={styles.subtitle}>
          {`Start block in the ${flow.name} flow`}
        </Typography>
      </Box>

      <Box sx={styles.scroll}>
        <BlockFindings findings={findings} />
      </Box>

      <DeleteBlockFooter pipelineState={pipelineState} flow={flow} block={block} onChange={onChange} />
    </Box>
  );
}
