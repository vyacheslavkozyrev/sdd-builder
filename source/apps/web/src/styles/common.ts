import type { SxProps, Theme } from '@mui/material/styles';
import { cardShadow } from '../theme.js';

// A single style object (not an array, not a function), so a shared shape can be spread
// into another style object.
export type StyleObject = Exclude<SxProps<Theme>, ReadonlyArray<unknown> | ((theme: Theme) => unknown)>;

// Style objects shared by more than one component (.claude/rules/web-styling.md). Each is
// built from the theme, so a colour is always a palette value. Components take them through
// getCommonStyles and never write a style object of their own for these shapes.

export interface CommonStyles {
  // A white surface with a 1 px divider border, a 12 px radius and the approved soft shadow.
  readonly card: StyleObject;
  // The outlined secondary button (New project, Prev, form Cancel): white fill, 8 px radius, 40 px high.
  // The caption does not wrap; the width comes from the caption.
  readonly outlineButton: StyleObject;
  // Small secondary text, such as the footer note.
  readonly secondaryText: StyleObject;
  // The label above a text field: 12 px, medium weight, primary text, 8 px above the field.
  readonly fieldLabel: StyleObject;
  // The outline and fill of a text field: white, 8 px radius, the grey border of the approved screens.
  readonly formField: StyleObject;
  // The red mark that follows a required field's label.
  readonly requiredMark: StyleObject;
  // The text inside a field, set on the input element: 13 px, 20 px line, primary text, 12 px side padding.
  // A field sets its own height and vertical padding.
  readonly fieldText: StyleObject;
  // The amber note box under a field (F-09 screen 03, F-10 screens 03 and 06): a 1 px amber outline,
  // an amber fill, a 6 px radius and the text centred. A component sets its own size and margin.
  readonly warningBox: StyleObject;
  // The text of an amber note: 12 px, medium weight, the dark amber text colour.
  readonly warningText: StyleObject;
  // The red box of a review note and of an error (F-13 screens 05, 07 and 09): a pale red fill, 8 px radius, 44 px high
  // at least, its lines centred with 12 px above and below. A component sets its own margin.
  readonly errorNote: StyleObject;
  // The line of a red box: 11 px, the dark red text colour.
  readonly errorNoteText: StyleObject;
  // The line of a red box that has problem lines under it: 4 px above the first problem line (F-13 screen 09).
  readonly errorNoteHead: StyleObject;
  // A problem line under the error line of a red box: 12 px, secondary text.
  readonly errorNoteDetail: StyleObject;
  // The title of a section of a step (Stack, Rule blocks) and of a panel: 14 px, weight 500, primary text.
  readonly sectionTitle: StyleObject;
  // The 28 px plus and minus buttons: a 6 px radius, a primary outline and an 18 px primary glyph on white (F-00).
  // The caption does not wrap; the width is at least 28 px.
  readonly plusMinusButton: StyleObject;
  // The confirmation dialog (F-11 screen 04, F-10 remove): a white 400 px card with 24 px padding.
  readonly dialogPaper: StyleObject;
  // The dialog's title (H5, 24 px, weight 500) and its muted line (13 px), centred (F-00 sheet 10).
  readonly dialogTitle: StyleObject;
  readonly dialogText: StyleObject;
  // The row of the dialog's two buttons, centred.
  readonly dialogActions: StyleObject;
  // The Cancel button of a dialog: the outlined secondary button, 40 high, at least 120 wide.
  readonly dialogCancel: StyleObject;
  // The confirming button of a dialog that removes something: the danger button, 40 high, at least 120 wide.
  readonly dialogConfirm: StyleObject;
  // The danger button (F-11 screens 03 and 04): a red fill with white text, 8 px radius, no size.
  // The caption does not wrap; the width comes from the caption.
  readonly dangerButton: StyleObject;
  // The primary button (F-13 screens 01 to 08): a 40 px primary fill with white text and an 8 px radius. Disabled, it
  // takes the grey fill and grey text of the screens. The caption does not wrap; the width comes from the caller.
  readonly primaryButton: StyleObject;
  // The footer of a properties panel: fixed under the scrolling fields, with a space above.
  readonly panelFooter: StyleObject;
  // The root column of a properties panel: fills its place and may shrink inside its parent.
  readonly panelRoot: StyleObject;
  // The Delete button of a properties panel's footer: the danger button, 40 high, at least 130 wide.
  // The caption does not wrap; the width comes from the caption.
  readonly panelDeleteButton: StyleObject;
  // The fields of a properties panel: a column that scrolls inside the panel, the footer stays in view.
  // It carries the 24 px side inset of the properties card, so its scrollbar sits on the card's edge. A field
  // group ends 16 px above the next label (FIELD_GAP).
  readonly panelFields: StyleObject;
  // One field group: its label and its field, a column with 8 px between them. It is a child of panelFields, so the
  // 16 px gap applies between groups only.
  readonly fieldGroup: StyleObject;
  // The label of a field inside a field group: the group's gap is the 8 px, so the label has no margin of its own.
  readonly groupLabel: StyleObject;
  // A field and the reason it was refused, one column with 4 px between them, so the reason sits directly under its
  // field. It is a child of a field group, so the group's gap separates the label from it.
  readonly control: StyleObject;
  // The checkbox of the UI language (F-00 sheet 04): a 16 px box with no padding of its own and 12 px before its label.
  readonly checkbox: StyleObject;
  // The label of a checkbox: 11 px, primary text (F-00 difference 11).
  readonly checkboxLabel: StyleObject;
  // The row of a checkbox and its label, with no margin of its own.
  readonly checkboxRow: StyleObject;
  // The reason of a refused value under its field: 11 px, the error colour (F-00, inline error).
  readonly inlineError: StyleObject;
  // The counter under a text area: 11 px, secondary text, right-aligned (F-00 difference 7).
  readonly counter: StyleObject;
  // A multi-line text field: the outline of a field, no padding on the outlined root (MUI adds its own), and the
  // text padded 10 px and 12 px, so its first line sits where a single-line field's text sits.
  readonly textArea: StyleObject;
}

// The vertical rhythm of every form (owner decision 2026-11-29, F-00): a label sits 8 px above its field; a line
// that belongs to the field (help, counter, note, reason) sits 4 px under it; the next field's label is 16 px under
// the field and its lines; sections and titled lists are 24 px apart. Cards and panels have a 24 px inset.
export const LABEL_GAP = '8px';
export const ATTACHED_GAP = '4px';
export const FIELD_GAP = '16px';
export const SECTION_GAP = '24px';
export const CARD_INSET = '24px';
// The text inset inside a field (F-00: text 13 px inset 12 px), and the padding of a text area, whose first line
// sits where a single-line field's text sits.
export const FIELD_TEXT_INSET = '12px';
export const TEXT_AREA_PADDING = '10px 12px';

// The height of a single-line field: screens 01, 03 and 05 draw each field 40 px high, with its text centred.
export const FIELD_HEIGHT = 40;

const DIALOG_WIDTH = 400;
const DIALOG_BUTTON_MIN_WIDTH = 120;
const DIALOG_BUTTON_HEIGHT = 40;
const PANEL_DELETE_BUTTON_MIN_WIDTH = 130;
const PLUS_MINUS_SIZE = 28;

export function getCommonStyles(theme: Theme): CommonStyles {
  // Every button caption is one line: a caption never wraps, and the width follows the caption.
  const captionNoWrap: StyleObject = { whiteSpace: 'nowrap' };
  const outlineButton: StyleObject = {
    ...captionNoWrap,
    height: 40,
    borderRadius: '8px',
    borderColor: theme.palette.grey[300],
    color: theme.palette.text.primary,
    bgcolor: theme.palette.background.paper,
    textTransform: 'none',
  };
  const dangerButton: StyleObject = {
    ...captionNoWrap,
    borderRadius: '8px',
    textTransform: 'none',
    bgcolor: theme.palette.error.main,
    color: theme.palette.background.paper,
    '&:hover': { bgcolor: theme.palette.error.dark },
  };
  const primaryButton: StyleObject = {
    ...captionNoWrap,
    boxSizing: 'border-box',
    height: 40,
    borderRadius: '8px',
    border: `1px solid ${theme.palette.divider}`,
    fontSize: 14,
    fontWeight: 500,
    textTransform: 'none',
    boxShadow: 'none',
    bgcolor: theme.palette.primary.main,
    color: theme.palette.background.paper,
    '&:hover': { bgcolor: theme.palette.primary.dark, boxShadow: 'none' },
    '&.Mui-disabled': {
      bgcolor: theme.palette.background.default,
      color: theme.palette.text.disabled,
    },
  };
  const errorNoteText: StyleObject = {
    m: 0,
    fontSize: 11,
    lineHeight: '16px',
    color: theme.palette.error.dark,
  };
  const fieldLabel: StyleObject = {
    display: 'block',
    m: 0,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: '16px',
    color: theme.palette.text.primary,
    mb: LABEL_GAP,
  };
  return {
    card: {
      bgcolor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: '12px',
      boxShadow: cardShadow,
      boxSizing: 'border-box',
    },
    outlineButton,
    secondaryText: {
      m: 0,
      fontSize: 12,
      lineHeight: '20px',
      color: theme.palette.text.secondary,
    },
    fieldLabel,
    groupLabel: { ...fieldLabel, mb: 0 },
    formField: {
      '& .MuiOutlinedInput-root': {
        bgcolor: theme.palette.background.paper,
        borderRadius: '8px',
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.grey[300],
      },
      '& .MuiInputBase-input::placeholder': {
        color: theme.palette.text.secondary,
        opacity: 1,
      },
    },
    requiredMark: {
      color: theme.palette.error.dark,
    },
    fieldText: {
      boxSizing: 'border-box',
      px: FIELD_TEXT_INSET,
      fontSize: 13,
      lineHeight: '20px',
      color: theme.palette.text.primary,
    },
    warningBox: {
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      px: '16px',
      py: '8px',
      borderRadius: '6px',
      border: `1px solid ${theme.palette.warning.main}`,
      bgcolor: theme.palette.warning.light,
    },
    warningText: {
      m: 0,
      fontSize: 12,
      fontWeight: 500,
      lineHeight: '20px',
      color: theme.palette.warning.dark,
    },
    errorNote: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      minHeight: 44,
      px: '16px',
      py: '12px',
      borderRadius: '8px',
      bgcolor: theme.palette.error.light,
    },
    errorNoteText,
    errorNoteHead: { ...errorNoteText, mb: '4px' },
    errorNoteDetail: {
      m: 0,
      fontSize: 12,
      lineHeight: '18px',
      color: theme.palette.text.secondary,
    },
    sectionTitle: {
      m: 0,
      fontSize: 14,
      fontWeight: 500,
      lineHeight: '20px',
      color: theme.palette.text.primary,
    },
    plusMinusButton: {
      ...captionNoWrap,
      height: PLUS_MINUS_SIZE,
      minWidth: PLUS_MINUS_SIZE,
      p: 0,
      fontSize: 18,
      fontWeight: 500,
      lineHeight: 1,
      borderRadius: '6px',
      borderColor: theme.palette.primary.main,
      color: theme.palette.primary.main,
      bgcolor: theme.palette.background.paper,
      textTransform: 'none',
    },
    dialogPaper: {
      boxSizing: 'border-box',
      width: DIALOG_WIDTH,
      maxWidth: '100%',
      p: CARD_INSET,
      borderRadius: '12px',
      bgcolor: theme.palette.background.paper,
    },
    dialogTitle: {
      m: 0,
      fontSize: 24,
      fontWeight: 500,
      lineHeight: '32px',
      color: theme.palette.text.primary,
      textAlign: 'center',
    },
    dialogText: {
      m: 0,
      fontSize: 13,
      lineHeight: '20px',
      color: theme.palette.text.secondary,
      mt: LABEL_GAP,
      textAlign: 'center',
    },
    dialogActions: {
      display: 'flex',
      justifyContent: 'center',
      gap: FIELD_GAP,
      mt: SECTION_GAP,
    },
    dialogCancel: {
      ...outlineButton,
      minWidth: DIALOG_BUTTON_MIN_WIDTH,
      height: DIALOG_BUTTON_HEIGHT,
    },
    dialogConfirm: {
      ...dangerButton,
      minWidth: DIALOG_BUTTON_MIN_WIDTH,
      height: DIALOG_BUTTON_HEIGHT,
    },
    dangerButton,
    primaryButton,
    panelFooter: {
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      px: CARD_INSET,
      pt: FIELD_GAP,
      pb: CARD_INSET,
    },
    panelRoot: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
    panelDeleteButton: {
      ...dangerButton,
      minWidth: PANEL_DELETE_BUTTON_MIN_WIDTH,
      height: DIALOG_BUTTON_HEIGHT,
    },
    panelFields: {
      boxSizing: 'border-box',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: FIELD_GAP,
      px: CARD_INSET,
      minWidth: 0,
    },
    fieldGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: LABEL_GAP,
      minWidth: 0,
    },
    control: {
      display: 'flex',
      flexDirection: 'column',
      gap: ATTACHED_GAP,
      minWidth: 0,
    },
    checkbox: {
      p: 0,
      mr: '12px',
      color: theme.palette.grey[300],
      '&.Mui-checked': { color: theme.palette.primary.main },
      '& .MuiSvgIcon-root': { fontSize: 16 },
    },
    checkboxLabel: {
      fontSize: 11,
      lineHeight: '16px',
      color: theme.palette.text.primary,
    },
    checkboxRow: { m: 0, alignItems: 'center' },
    inlineError: {
      m: 0,
      fontSize: 11,
      lineHeight: '16px',
      color: theme.palette.error.main,
    },
    counter: {
      m: 0,
      fontSize: 11,
      lineHeight: '16px',
      color: theme.palette.text.secondary,
      textAlign: 'right',
    },
    textArea: {
      width: '100%',
      '& .MuiOutlinedInput-root': {
        bgcolor: theme.palette.background.paper,
        borderRadius: '8px',
        p: 0,
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.grey[300],
      },
      '& .MuiInputBase-input::placeholder': {
        color: theme.palette.text.secondary,
        opacity: 1,
      },
      '& .MuiOutlinedInput-input': {
        boxSizing: 'border-box',
        padding: TEXT_AREA_PADDING,
        fontSize: 13,
        lineHeight: '20px',
        color: theme.palette.text.primary,
      },
    },
  };
}
