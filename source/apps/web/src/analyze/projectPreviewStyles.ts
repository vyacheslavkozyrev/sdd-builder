import type { Theme } from '@mui/material/styles';
import { ATTACHED_GAP, CARD_INSET, FIELD_GAP, SECTION_GAP, getCommonStyles } from '../styles/common.js';
import type { StyleObject } from '../styles/common.js';

// Style getter for the project preview and its dialog (.claude/rules/web-styling.md). Colours come from the theme's
// palette only. Positions follow the approved F-13 screens 01, 06 and 08 (1280 x 800); shared shapes are in common.ts.

export interface ProjectPreviewStyles {
  readonly root: StyleObject;
  readonly heading: StyleObject;
  readonly count: StyleObject;
  readonly panel: StyleObject;
  readonly list: StyleObject;
  // A row of the tree, indented 16 px per level; a folder is in secondary text.
  readonly row: (depth: number, folder: boolean) => StyleObject;
  // The "rule" tag of a rule file: a 16 px pill in the pale violet fill.
  readonly tag: StyleObject;
  readonly fullTree: StyleObject;
  readonly generate: StyleObject;
  // The 28 px line under Generate: the reason, or the progress line while the files are written. It keeps the note
  // at the same place in every state (F-13 screens 01 to 11).
  readonly status: StyleObject;
  // The progress line under Generate while the files are written (F-13 screen 08): 4 px high, primary on the divider.
  readonly progress: StyleObject;
  readonly reason: StyleObject;
  // The red box of a generate error (the pattern of screens 07 and 09) and its lines.
  readonly error: StyleObject;
  // The line of the error box: with problem lines under it, it has 4 px below it.
  readonly errorText: (detailed: boolean) => StyleObject;
  readonly errorDetail: StyleObject;
  readonly note: StyleObject;
  readonly dialogPaper: StyleObject;
  readonly dialogTitle: StyleObject;
  readonly dialogCount: StyleObject;
  readonly dialogPanel: StyleObject;
  readonly dialogActions: StyleObject;
  readonly close: StyleObject;
}

export function getProjectPreviewStyles(theme: Theme): ProjectPreviewStyles {
  const common = getCommonStyles(theme);
  const panel: StyleObject = {
    boxSizing: 'border-box',
    // The tree takes the free height of the preview column, above the buttons (the approved screens draw 424 px).
    flex: '1 1 0',
    minHeight: 0,
    overflowY: 'auto',
    // 16 px and 8 px from the panel's edge, its 1 px border included.
    px: '15px',
    py: '7px',
    borderRadius: '8px',
    border: `1px solid ${theme.palette.divider}`,
    bgcolor: theme.palette.background.paper,
  };
  return {
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0,
      flex: '1 1 auto',
      minHeight: 0,
    },
    // The heading's line is 24 px: its baseline sits at y 66 and the count's at y 86 (F-13 screens 01 to 11).
    heading: { ...common.sectionTitle, lineHeight: '24px' },
    count: { ...common.secondaryText, mb: FIELD_GAP },
    panel,
    list: { m: 0, p: 0, listStyle: 'none' },
    row: (depth, folder) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      height: 20,
      pl: `${depth * 16}px`,
      fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
      fontSize: 12,
      lineHeight: '20px',
      whiteSpace: 'nowrap',
      color: folder ? theme.palette.text.secondary : theme.palette.text.primary,
    }),
    tag: {
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      ml: 'auto',
      mr: '4px',
      height: 16,
      minWidth: 44,
      px: '6px',
      borderRadius: '8px',
      fontSize: 10,
      fontWeight: 500,
      lineHeight: '16px',
      color: theme.palette.primary.main,
      bgcolor: theme.palette.primary.light,
    },
    fullTree: { ...common.outlineButton, width: '100%', mt: FIELD_GAP },
    generate: { ...common.primaryButton, width: '100%', mt: FIELD_GAP },
    status: { boxSizing: 'border-box', flexShrink: 0, height: 28 },
    progress: {
      mt: '12px',
      height: 4,
      borderRadius: '2px',
      bgcolor: theme.palette.divider,
      '& .MuiLinearProgress-bar': { borderRadius: '2px', bgcolor: theme.palette.primary.main },
    },
    reason: { ...common.secondaryText, lineHeight: '16px', mt: '8px' },
    error: { ...common.errorNote, mt: '8px', mb: '8px' },
    errorText: (detailed) => (detailed ? common.errorNoteHead : common.errorNoteText),
    errorDetail: common.errorNoteDetail,
    note: { ...common.secondaryText, lineHeight: '16px' },
    dialogPaper: {
      boxSizing: 'border-box',
      width: 600,
      maxWidth: '100%',
      p: CARD_INSET,
      borderRadius: '12px',
      bgcolor: theme.palette.background.paper,
    },
    dialogTitle: { ...common.dialogTitle, textAlign: 'left' },
    dialogCount: { ...common.secondaryText, fontSize: 13, mt: ATTACHED_GAP },
    // The dialog's list keeps its 440 px and scrolls inside itself: it does not take the page panel's flexible height.
    dialogPanel: { ...panel, flex: '0 0 auto', minHeight: 'auto', height: 440, mt: FIELD_GAP },
    dialogActions: { display: 'flex', justifyContent: 'flex-end', mt: SECTION_GAP },
    close: { ...common.outlineButton, minWidth: 92 },
  };
}
