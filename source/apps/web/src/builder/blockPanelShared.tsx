import { useState } from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import { blockName, type Block } from './blockArrows.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import { arrowsRemovedBy, deleteBlock, deleteRefusal } from './deleteBlock.js';
import { getBlockPanelStyles } from './blockPanelStyles.js';
import type { Pipeline } from './fields.js';
import type { Flow } from './model.js';
import type { PlacedFinding } from './marks.js';
import { getMarkViewsStyles } from './markViewsStyles.js';

// The block panels of the flow tab (F-12 AC-022 to AC-034). The Agent panel (AgentPanel.tsx) is drawn as screen 02
// draws it: a title "Agent: <name>", the subtitle "Agent block in the <flow> flow", then Name, Description,
// Arguments, Model, Tools, Reads, Writes, Rule tags and Body with its counter, in the order of AC-022. It also
// holds the Condition panel (`ConditionPanel`), as screens 03 and 04 draw it, the End panel (`EndPanel`), as screen
// 01 draws it, and the Start panel (`StartPanel`), built as the Agent panel. Every block panel ends with the Delete
// block control (`DeleteBlockFooter`), as screen 05 shows it.
//
// Each edit goes through the parser (blockFields.ts and blockAgentFields.ts). An accepted edit is reported to
// the caller as the new pipeline. A refused edit keeps the saved value in the field and shows its reason
// beneath the field. Every text field of the Agent is required (device fix 2026-11-24): a refusal shows only while
// the text is empty, and a refused text with content is shown as the saved value again, with no error. The drafts
// belong to the flow and block they were typed for (`target`); another block starts with none.
// Only the edited Agent changes (AC-029).
//
// This file holds what every block panel shares: the read-only list of structure marks and the Delete block footer.

// The findings of a block when the caller gives none: the list of a block without a mark is empty.
export const noFindings: readonly PlacedFinding[] = [];

// The read-only list of a block's structure marks (F-12 AC-045, AC-048): each finding with its kind and its
// message, in the analyzer's order. It holds no control. Nothing is drawn when the block has no finding.
export function BlockFindings({ findings }: { readonly findings: readonly PlacedFinding[] }) {
  const styles = getMarkViewsStyles(useTheme());
  if (findings.length === 0) {
    return null;
  }
  return (
    <Box component="section" aria-label="Structure marks" sx={styles.findings}>
      <Box component="h3" sx={styles.findingsTitle}>
        Structure marks
      </Box>
      <Box component="ul" sx={styles.findingsList}>
        {findings.map((entry, index) => (
          <Box component="li" key={`${entry.finding.path}-${index}`} sx={styles.findingItem}>
            <Box component="span" sx={styles.findingKind[entry.finding.severity]}>
              {entry.finding.severity === 'blocker' ? 'Blocker' : 'Warning'}
            </Box>
            <Box component="span" sx={styles.findingMessage}>
              {entry.label.message}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// The number of arrows as the confirmation names them (AC-039).
function arrowCountText(count: number): string {
  return count === 1 ? '1 arrow' : `${count} arrows`;
}

// The pipeline with the flow of the same id replaced by `flow`; every other flow is kept.
function withFlow(pipelineState: Pipeline, flow: Flow): Pipeline {
  return { ...pipelineState, flows: pipelineState.flows.map((item) => (item.id === flow.id ? flow : item)) };
}

interface DeleteBlockFooterProps {
  readonly pipelineState: Pipeline;
  readonly flow: Flow;
  readonly block: Block;
  readonly onChange: (pipelineState: Pipeline) => void;
}

// The Delete block control at the foot of a block panel (F-12 AC-039 to AC-043), as screen 05 draws it. It is
// disabled with its reason when the block is the flow's Start or its last End. Pressing it asks first: the
// confirmation names the block and the arrows that go with it. Cancel changes nothing; Delete removes the block and
// its arrows through deleteBlock, and the other blocks keep their properties.
export function DeleteBlockFooter({ pipelineState, flow, block, onChange }: DeleteBlockFooterProps) {
  const styles = getBlockPanelStyles(useTheme());
  const [confirming, setConfirming] = useState(false);
  const reason = deleteRefusal(flow, block.id);
  const arrows = arrowCountText(arrowsRemovedBy(flow, block.id));

  const deleteButton = (
    <Button
      variant="contained"
      disabled={reason !== null}
      aria-describedby={reason === null ? undefined : 'block-delete-refusal'}
      onClick={() => {
        setConfirming(true);
      }}
      sx={styles.deleteButton}
    >
      Delete block
    </Button>
  );

  return (
    <>
      {reason === null ? (
        <Box sx={styles.footer}>
          {deleteButton}
          <Typography component="p" sx={styles.footerNote}>
            Asks first
          </Typography>
        </Box>
      ) : (
        <Box sx={styles.stackedFooter}>
          {deleteButton}
          <Typography id="block-delete-refusal" component="p" sx={styles.footerNote}>
            {reason}
          </Typography>
        </Box>
      )}

      <ConfirmDialog
        open={confirming}
        title={`Delete block '${blockName(block)}'?`}
        text={`${arrows} will be removed. Routes that pointed to this block are cleared, not rewired.`}
        confirmLabel="Delete"
        onCancel={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          setConfirming(false);
          const result = deleteBlock(flow, block.id);
          if (!result.ok) {
            // The control is disabled for a refused block, so a refusal here is a programmer error.
            throw new Error(`F-12: ${result.reason}`);
          }
          onChange(withFlow(pipelineState, result.flow));
        }}
      />
    </>
  );
}
