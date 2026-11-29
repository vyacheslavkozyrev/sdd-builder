import type { Theme } from '@mui/material/styles';
import { FIELD_HEIGHT, FIELD_TEXT_INSET, getCommonStyles } from '../styles/common.js';
import type { StyleObject } from '../styles/common.js';

// Style getter for the flow panel (.claude/rules/web-styling.md). It takes the theme and returns the
// style objects FlowPanel passes to `sx`. Colours come from the theme's palette; the label, the field
// surface are the shared shapes of common.ts. The pipeline panel uses the same field shapes, so it
// takes this getter too. The list sections have their own getter (rowEditorStyles.ts).

export interface FlowPanelStyles {
  // The panel: a column that fills its place, with the fields above and the footer fixed below.
  readonly root: StyleObject;
  // The fields, in the order of AC-019: the shared panelFields shape of common.ts (a scrolling column, 24 px
  // between groups, 16 px side inset).
  readonly scroll: StyleObject;
  // One field group: the shared fieldGroup shape of common.ts (8 px between its label and its field).
  readonly group: StyleObject;
  // The footer under the fields: the Delete flow control (AC-019, AC-029).
  readonly footer: StyleObject;
  readonly deleteButton: StyleObject;
  // The line of the footer that says what the footer cannot do (the pipeline cannot be removed).
  readonly footerNote: StyleObject;
  // One field: its label above it (the shared groupLabel shape), its input, and the lines under it.
  readonly fieldLabel: StyleObject;
  // One field is FIELD_HEIGHT (40 px) high, with its text centred (screen 01).
  readonly field: StyleObject;
  readonly multilineField: StyleObject;
  readonly select: StyleObject;
  // The count under the body field, at the right: it is the body group's third line, 8 px under the box, so its
  // baseline sits 20 px below the box (screen 03).
  readonly counter: StyleObject;
  // The reason an optional field's value was refused, in red, as a line of its own after the field's group (F-11 screen 07).
  readonly refusal: StyleObject;
  // A field and its reason in one control box (the shared control shape): the reason sits 4 px under its field.
  readonly control: StyleObject;
  // The reason of a refused required field, inside its control box: the box's 4 px gap is the only space above it.
  readonly controlRefusal: StyleObject;
  // The Human approval checkbox row and its label.
  readonly approval: StyleObject;
  readonly approvalCheckbox: StyleObject;
  readonly approvalLabel: StyleObject;
}

export function getFlowPanelStyles(theme: Theme): FlowPanelStyles {
  const common = getCommonStyles(theme);
  return {
    root: common.panelRoot,
    scroll: common.panelFields,
    group: common.fieldGroup,
    footer: common.panelFooter,
    deleteButton: common.panelDeleteButton,
    footerNote: common.secondaryText,
    fieldLabel: common.groupLabel,
    field: {
      width: '100%',
      ...common.formField,
      '& .MuiInputBase-root': {
        height: FIELD_HEIGHT,
      },
      '& .MuiOutlinedInput-input': {
        boxSizing: 'border-box',
        height: '100%',
        px: FIELD_TEXT_INSET,
        py: 0,
        fontSize: 13,
        lineHeight: `${FIELD_HEIGHT}px`,
        color: theme.palette.text.primary,
      },
    },
    multilineField: common.textArea,
    select: {
      width: '100%',
      ...common.formField,
      '& .MuiInputBase-root': {
        height: FIELD_HEIGHT,
      },
      '& .MuiNativeSelect-select': {
        boxSizing: 'border-box',
        height: '100%',
        py: 0,
        pl: FIELD_TEXT_INSET,
        // The room for the native select's arrow at the right.
        pr: '40px',
        fontSize: 13,
        lineHeight: `${FIELD_HEIGHT}px`,
        color: theme.palette.text.primary,
      },
    },
    counter: common.counter,
    // The reason of a field outside a control box: the last child of its field group, whose 8 px gap it closes to the
    // 4 px that every reason sits under its field.
    refusal: { ...common.inlineError, mt: '-4px' },
    control: common.control,
    controlRefusal: common.inlineError,
    approval: common.checkboxRow,
    approvalCheckbox: common.checkbox,
    approvalLabel: common.checkboxLabel,
  };
}
