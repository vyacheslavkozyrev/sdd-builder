import type { SxProps, Theme } from '@mui/material/styles';
import { ATTACHED_GAP, CARD_INSET, FIELD_GAP, FIELD_TEXT_INSET, getCommonStyles } from '../styles/common.js';

// Style getter for the project step (.claude/rules/web-styling.md). It takes the theme and returns
// the style objects ProjectStep passes to `sx`. Colours come from the theme's palette only.
// Positions follow the approved F-09 screen 01 (1280 x 800, the card's content box at x 308 to 1232).
// The label, field surface and required mark are the shared shapes of common.ts.

export interface ProjectStepStyles {
  readonly root: SxProps<Theme>;
  readonly nameLabel: SxProps<Theme>;
  readonly ideaLabel: SxProps<Theme>;
  readonly required: SxProps<Theme>;
  readonly nameField: SxProps<Theme>;
  readonly ideaField: SxProps<Theme>;
  readonly help: SxProps<Theme>;
  readonly nameHelp: SxProps<Theme>;
  readonly nameNote: SxProps<Theme>;
  readonly counterRow: SxProps<Theme>;
  readonly counterHelp: SxProps<Theme>;
  readonly counter: SxProps<Theme>;
  readonly limitCounter: SxProps<Theme>;
  readonly noteBox: SxProps<Theme>;
  readonly noteText: SxProps<Theme>;
  readonly helpAfterNote: SxProps<Theme>;
}

// The name field is 40 px high; the idea box is 200 px high (9 rows of 20 px plus 9 px padding above and below).
const NAME_FIELD_HEIGHT = 40;
// The number of rows of the idea field; ProjectStep renders the field with this many rows.
export const IDEA_ROWS = 9;
// A one-line amber note: a 20 px line with 8 px above and below.
const NOTE_MIN_HEIGHT = 36;

export function getProjectStepStyles(theme: Theme): ProjectStepStyles {
  const { palette } = theme;
  const common = getCommonStyles(theme);
  // A line that belongs to the field above it sits 4 px under it; the next label is 16 px under the field and its lines.
  const help: SxProps<Theme> = { ...common.secondaryText, mt: ATTACHED_GAP };
  const limitText: SxProps<Theme> = common.warningText;
  return {
    root: {
      boxSizing: 'border-box',
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      p: CARD_INSET,
    },
    nameLabel: common.fieldLabel,
    ideaLabel: { ...common.fieldLabel, mt: FIELD_GAP },
    required: common.requiredMark,
    nameField: {
      width: '100%',
      ...common.formField,
      '& .MuiInputBase-root': {
        height: NAME_FIELD_HEIGHT,
      },
      '& .MuiOutlinedInput-input': {
        boxSizing: 'border-box',
        height: '100%',
        px: FIELD_TEXT_INSET,
        py: 0,
        fontSize: 13,
        lineHeight: '20px',
        color: palette.text.primary,
      },
    },
    ideaField: common.textArea,
    help,
    nameHelp: help,
    nameNote: { ...limitText, mt: ATTACHED_GAP },
    counterRow: {
      mt: ATTACHED_GAP,
      height: 20,
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    },
    counterHelp: { ...help, mt: 0, flex: 1, minWidth: 0 },
    counter: { ...common.counter, ml: 'auto', flexShrink: 0 },
    limitCounter: { ...limitText, ml: 'auto', flexShrink: 0 },
    // The idea note box (screen 03): the amber note, 4 px under the counter.
    noteBox: {
      ...common.warningBox,
      mt: ATTACHED_GAP,
      minHeight: NOTE_MIN_HEIGHT,
    },
    noteText: { ...limitText, mt: 0 },
    helpAfterNote: help,
  };
}
