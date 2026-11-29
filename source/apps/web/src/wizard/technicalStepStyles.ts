import type { SxProps, Theme } from '@mui/material/styles';
import { ATTACHED_GAP, CARD_INSET, FIELD_GAP, SECTION_GAP, getCommonStyles } from '../styles/common.js';

// Style getter for the technical details step (.claude/rules/web-styling.md). It takes the theme and
// returns the style objects TechnicalStep passes to `sx`. Colours come from the theme's palette only.
// Positions follow the approved F-10 screen 01 (1280 x 800, the card's content box at x 308 to 1232):
// the left column is x 308 to 740, 432 px wide, and the rule list is x 788 to 1232.
// The shared label, field and help shapes are in common.ts.

export interface TechnicalStepStyles {
  readonly root: SxProps<Theme>;
  readonly divider: SxProps<Theme>;
  readonly column: SxProps<Theme>;
  readonly sectionTitle: SxProps<Theme>;
  readonly stackGrid: SxProps<Theme>;
  readonly stackCell: SxProps<Theme>;
  readonly fieldLabel: SxProps<Theme>;
  readonly required: SxProps<Theme>;
  readonly singleField: SxProps<Theme>;
  readonly help: SxProps<Theme>;
  readonly stackHelp: SxProps<Theme>;
  readonly architectureLabel: SxProps<Theme>;
  readonly architectureField: SxProps<Theme>;
  readonly architectureHelp: SxProps<Theme>;
}

// A single-line field is 40 px high; the architecture box is 120 px high (5 rows of 20 px and 10 px above and below).
const SINGLE_FIELD_HEIGHT = 40;
// The number of rows of the architecture field; TechnicalStep renders the field with this many rows.
export const ARCHITECTURE_ROWS = 5;

export function getTechnicalStepStyles(theme: Theme): TechnicalStepStyles {
  const common = getCommonStyles(theme);
  return {
    // The two columns sit side by side in the card: the stack on the left, the rule list on the right.
    root: {
      boxSizing: 'border-box',
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'row',
      p: CARD_INSET,
    },
    // The divider is 1 px at x 772; it is 32 px from the stack column and 15 px from the rule list.
    divider: {
      width: '1px',
      flexShrink: 0,
      alignSelf: 'stretch',
      bgcolor: theme.palette.divider,
      // The two sections, Stack and Rule blocks, are 24 px from the line between them.
      mx: SECTION_GAP,
    },
    column: {
      boxSizing: 'border-box',
      flex: 1,
      minWidth: 0,
    },
    // As tall as the Rule blocks title row (28 px, its plus button), so the two section titles line up.
    sectionTitle: { ...common.sectionTitle, lineHeight: '28px', mb: FIELD_GAP },
    // Two 208 px columns with a 16 px gap; a row of fields is 64 px high (label, 8 px, field) and rows sit 8 px apart.
    stackGrid: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
      columnGap: FIELD_GAP,
      rowGap: FIELD_GAP,
    },
    stackCell: {
      minWidth: 0,
    },
    fieldLabel: common.fieldLabel,
    required: common.requiredMark,
    singleField: {
      width: '100%',
      ...common.formField,
      '& .MuiInputBase-root': {
        height: SINGLE_FIELD_HEIGHT,
      },
      '& .MuiInputBase-input': {
        ...common.fieldText,
        height: '100%',
        py: 0,
      },
    },
    help: common.secondaryText,
    stackHelp: {
      ...common.secondaryText,
      mt: ATTACHED_GAP,
    },
    architectureLabel: {
      ...common.fieldLabel,
      mt: FIELD_GAP,
    },
    architectureField: common.textArea,
    architectureHelp: {
      ...common.secondaryText,
      mt: ATTACHED_GAP,
    },
  };
}
