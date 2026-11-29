import { useId, useState } from 'react';
import type { FocusEventHandler, ReactNode } from 'react';
import { Box, Button, TextField, Typography, useTheme } from '@mui/material';
import { addFlowArtifact, editFlowArtifact, removeFlowArtifact } from './fields.js';
import type { ArtifactField, ArtifactRow, Pipeline } from './fields.js';
import { getRowEditorStyles } from './rowEditorStyles.js';
import { emptyReasonOf, isEmptyText, keyUpText, refusalOf } from './requiredText.js';
import {
  flowOf,
  attemptOf,
  settledRefusal,
  removedRefusal,
  Refusal,
  describedBy,
  endOnEnter,
  type ArtifactListProps,
} from './rowShared.js';

// The outcome artifact list editor of the flow panel (F-11 AC-025). The shared props and refusal display are in
// rowShared.tsx.

// The reasons of an artifact group, one for each field the parser refused.
type Refusals = Partial<Record<ArtifactField, string | undefined>>;

// The open new group of the artifact list: its draft and the reasons the parser gave for it.
interface ArtifactAdd {
  readonly draft: ArtifactRow;
  readonly refusals: Refusals;
}

// The last refusal of the artifact list: the row, the field (or the removal of the row), the parser's reason and a
// count that changes on each refusal. A label refused with text keeps no reason: it reverts with nothing shown.
interface ArtifactRefusal {
  readonly position: number;
  readonly target: ArtifactField | 'removal';
  readonly reason: string | undefined;
  readonly attempt: number;
}

// A refusal that shows: it has a reason.
type ShownRefusal = ArtifactRefusal & { readonly reason: string };

const EMPTY_ARTIFACT: ArtifactRow = { label: '', template: '' };

// The help text under an artifact's template (F-11 screen 10).
export const TEMPLATE_HELP_TEXT =
  'The template is the starting structure of this artifact: the headings or fields its file must have. The agent fills them in. May be empty.';

function artifactAt(pipelineState: Pipeline, flowId: string, position: number): ArtifactRow {
  const artifact = flowOf(pipelineState, flowId).artifacts[position];
  if (artifact === undefined) {
    throw new Error(`F-11: the flow "${flowId}" has no artifact row ${position}`);
  }
  return { label: artifact.label, template: artifact.template };
}

function refusalFor(field: ArtifactField, reason: string): Refusals {
  return field === 'label' ? { label: reason } : { template: reason };
}

// One artifact group as screen 03 draws it: a Label field with its minus and the refusal beneath it, then the
// Template box with its refusal and its help text beneath. The saved rows and the new group share this shape.
interface ArtifactGroupProps {
  readonly label: string;
  readonly labelId: string;
  readonly templateId: string;
  readonly labelField: ReactNode;
  readonly minus: ReactNode;
  readonly labelReason: ReactNode;
  readonly templateField: ReactNode;
  readonly templateReason: ReactNode;
  readonly onBlur?: FocusEventHandler<HTMLDivElement>;
}

function ArtifactGroup({
  label,
  labelId,
  templateId,
  labelField,
  minus,
  labelReason,
  templateField,
  templateReason,
  onBlur,
}: ArtifactGroupProps) {
  const styles = getRowEditorStyles(useTheme());
  return (
    <Box role="group" aria-label={label} sx={styles.artifact} onBlur={onBlur}>
      <Box sx={styles.artifactPart}>
        <Typography component="label" htmlFor={labelId} sx={styles.fieldLabel}>
          Label
        </Typography>
        <Box sx={styles.row}>
          <Box sx={styles.rowLine}>
            {labelField}
            {minus}
          </Box>
          {labelReason}
        </Box>
      </Box>
      <Box sx={styles.artifactPart}>
        <Typography component="label" htmlFor={templateId} sx={styles.fieldLabel}>
          Template
        </Typography>
        <Box sx={styles.control}>
          {templateField}
          {templateReason}
        </Box>
        <Typography component="p" sx={styles.helpText}>
          {TEMPLATE_HELP_TEXT}
        </Typography>
      </Box>
    </Box>
  );
}

// The outcome artifact list of a flow (F-11 AC-025; screens 03 and 10). A title with + in it, then one group per
// artifact as the screens draw it: a Label field with its minus on the right, then the Template box and its help
// text beneath. Editing is in place: a field is checked by the parser when it loses focus (or Enter in the label).
// A refused value shows its reason beneath its field and the field returns to the saved value; a required label shows
// the reason only while it is empty (device fix 2026-11-24). The section has no border. + adds one inline group after
// the list, with a Label field, a Template box and the help text, and no Cancel or Save. The new group is saved through
// the parser when focus leaves it (or Enter in its label); a blank label is discarded on blur, a refused label with text
// discards the group too (device fix 2026-11-24), and a refused template keeps the group with its reason. The group is
// closed until + is pressed.
export function ArtifactRows({ flowId, pipelineState, rules, onChange }: ArtifactListProps) {
  const styles = getRowEditorStyles(useTheme());
  const idBase = useId();
  const [adding, setAdding] = useState<ArtifactAdd | undefined>(undefined);
  const [refused, setRefused] = useState<ArtifactRefusal | undefined>(undefined);
  const artifacts = flowOf(pipelineState, flowId).artifacts;
  const newLabelId = `${idBase}-new-label`;
  const newTemplateId = `${idBase}-new-template`;

  // Each refusal draws the refused field again from the saved value. Only that field is redrawn, so the other rows
  // and the field the user moved to keep their focus.
  function refuse(position: number, target: ArtifactField | 'removal', reason: string) {
    setRefused((current) => ({ position, target, reason, attempt: (current?.attempt ?? 0) + 1 }));
  }

  // The last refusal of a field or of a removal at this position, when it is the one the list last refused.
  // A refusal with no reason shows nothing: it only redraws the field (device fix 2026-11-24).
  function refusalAt(position: number, target: ArtifactRefusal['target']): ShownRefusal | undefined {
    if (refused === undefined || refused.position !== position || refused.target !== target) return undefined;
    return refused.reason === undefined ? undefined : { ...refused, reason: refused.reason };
  }

  // The key press check of a saved label (device fix 2026-11-24): its error is the parser's reason for an empty label
  // while the text is empty, and nothing once text is typed. The row keeps its count, so its text is not drawn again.
  function checkLabel(position: number, text: string) {
    setRefused((current) => ({
      position,
      target: 'label',
      reason: emptyReasonOf(text, () =>
        refusalOf(editFlowArtifact(pipelineState, rules, flowId, position, { field: 'label', value: '' })),
      ),
      attempt: attemptOf(current, position),
    }));
  }

  // Sends one field to the parser. An unchanged value is not sent. A refused empty label keeps its text under the
  // parser's reason; a refused label with text reverts to the saved label with no error (device fix 2026-11-24).
  function commitField(position: number, field: ArtifactField, value: string) {
    if (value === artifactAt(pipelineState, flowId, position)[field]) return;
    const result = editFlowArtifact(pipelineState, rules, flowId, position, { field, value });
    if (result.ok) {
      onChange(result.pipeline);
      setRefused((current) => settledRefusal(current, position));
      return;
    }
    if (field === 'label') {
      setRefused((current) => ({
        position,
        target: 'label',
        reason: isEmptyText(value) ? result.reason : undefined,
        attempt: isEmptyText(value) ? attemptOf(current, position) : attemptOf(current, position) + 1,
      }));
      return;
    }
    refuse(position, field, result.reason);
  }

  // Sends the new group to the parser. A blank label discards the group, and so does a refused label with text, which
  // reverts to nothing saved (device fix 2026-11-24). A refused template keeps the group with its reason.
  function commitNew(draft: ArtifactRow) {
    if (draft.label.trim() === '') {
      setAdding(undefined);
      return;
    }
    const result = addFlowArtifact(pipelineState, rules, flowId, draft);
    if (result.ok) {
      onChange(result.pipeline);
      setAdding(undefined);
      return;
    }
    if (result.field === 'label') {
      setAdding(undefined);
      return;
    }
    setAdding({ draft, refusals: refusalFor(result.field, result.reason) });
  }

  // The key press check of the new group's label (device fix 2026-11-24): its error is the parser's reason for an empty
  // label while the text is empty, and nothing once text is typed.
  function checkNewLabel(label: string) {
    setAdding((current) =>
      current === undefined
        ? current
        : {
            ...current,
            refusals: {
              ...current.refusals,
              label: emptyReasonOf(label, () =>
                refusalOf(addFlowArtifact(pipelineState, rules, flowId, { label: '', template: '' })),
              ),
            },
          },
    );
  }

  function removeArtifact(position: number) {
    const result = removeFlowArtifact(pipelineState, rules, flowId, position);
    if (result.ok) {
      onChange(result.pipeline);
      setRefused((current) => removedRefusal(current, position));
      return;
    }
    refuse(position, 'removal', result.reason);
  }

  return (
    <Box sx={styles.list}>
      <Box sx={styles.titleRow}>
        <Typography component="p" sx={styles.title}>
          Outcome artifacts
        </Typography>
        <Button
          variant="outlined"
          aria-label="Add artifact"
          onClick={() => {
            setAdding((current) => current ?? { draft: EMPTY_ARTIFACT, refusals: {} });
          }}
          sx={styles.addButton}
        >
          +
        </Button>
      </Box>

      {artifacts.map((artifact, position) => {
        const labelId = `${idBase}-label-${position}`;
        const templateId = `${idBase}-template-${position}`;
        const labelRefusal = refusalAt(position, 'label');
        const labelAttempt = refused?.target === 'label' ? attemptOf(refused, position) : 0;
        const templateRefusal = refusalAt(position, 'template');
        const removalRefusal = refusalAt(position, 'removal');
        // A removal refusal is drawn beneath the row it belongs to, where a label refusal is drawn too.
        const rowReason = labelRefusal ?? removalRefusal;
        const rowReasonId = labelRefusal === undefined ? `${idBase}-removal-${position}` : `${labelId}-refusal`;
        return (
          <ArtifactGroup
            key={position}
            label={`Artifact ${position + 1}`}
            labelId={labelId}
            templateId={templateId}
            labelField={
              <TextField
                id={labelId}
                // Keyed by the saved label, so a row that moves up after a removal shows its own label; and by the
                // refusal count, so a refused label is drawn again from the saved one.
                key={`${artifact.label}-${labelAttempt}`}
                defaultValue={artifact.label}
                error={labelRefusal !== undefined}
                onBlur={(event) => {
                  commitField(position, 'label', event.target.value);
                }}
                sx={styles.input}
                slotProps={{
                  htmlInput: {
                    'aria-describedby': describedBy(labelRefusal !== undefined, `${labelId}-refusal`),
                    onKeyDown: endOnEnter,
                    onKeyUp: keyUpText((text) => {
                      checkLabel(position, text);
                    }),
                  },
                }}
              />
            }
            minus={
              <Button
                variant="outlined"
                aria-label={`Remove artifact ${position + 1}`}
                onClick={() => {
                  removeArtifact(position);
                }}
                sx={styles.minusButton}
              >
                −
              </Button>
            }
            labelReason={rowReason === undefined ? null : <Refusal id={rowReasonId} reason={rowReason.reason} />}
            templateField={
              <TextField
                id={templateId}
                key={`${artifact.template}-${templateRefusal?.attempt ?? 0}`}
                multiline
                minRows={3}
                defaultValue={artifact.template}
                error={templateRefusal !== undefined}
                onBlur={(event) => {
                  commitField(position, 'template', event.target.value);
                }}
                sx={styles.multilineInput}
                slotProps={{
                  htmlInput: {
                    'aria-describedby': describedBy(templateRefusal !== undefined, `${templateId}-refusal`),
                  },
                }}
              />
            }
            templateReason={
              templateRefusal === undefined ? null : (
                <Refusal id={`${templateId}-refusal`} reason={templateRefusal.reason} />
              )
            }
          />
        );
      })}

      {adding === undefined ? null : (
        <ArtifactGroup
          label="New artifact"
          labelId={newLabelId}
          templateId={newTemplateId}
          // The group is saved when focus leaves it, not when Tab moves it into its own Template box or minus.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (next instanceof Node && event.currentTarget.contains(next)) return;
            commitNew(adding.draft);
          }}
          labelField={
            <TextField
              id={newLabelId}
              value={adding.draft.label}
              error={adding.refusals.label !== undefined}
              onChange={(event) => {
                const label = event.target.value;
                setAdding((current) =>
                  current === undefined ? current : { ...current, draft: { ...current.draft, label } },
                );
              }}
              sx={styles.input}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy(adding.refusals.label !== undefined, `${newLabelId}-refusal`),
                  onKeyDown: endOnEnter,
                  onKeyUp: keyUpText((text) => {
                    checkNewLabel(text);
                  }),
                },
              }}
            />
          }
          minus={
            <Button
              variant="outlined"
              aria-label="Discard new artifact"
              // The press keeps the focus in the group, so the group is discarded and not saved on blur.
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              onClick={() => {
                setAdding(undefined);
              }}
              sx={styles.minusButton}
            >
              −
            </Button>
          }
          labelReason={
            adding.refusals.label === undefined ? null : (
              <Refusal id={`${newLabelId}-refusal`} reason={adding.refusals.label} />
            )
          }
          templateField={
            <TextField
              id={newTemplateId}
              multiline
              minRows={3}
              value={adding.draft.template}
              error={adding.refusals.template !== undefined}
              onChange={(event) => {
                const template = event.target.value;
                setAdding((current) =>
                  current === undefined ? current : { ...current, draft: { ...current.draft, template } },
                );
              }}
              sx={styles.multilineInput}
              slotProps={{
                htmlInput: {
                  'aria-describedby': describedBy(adding.refusals.template !== undefined, `${newTemplateId}-refusal`),
                },
              }}
            />
          }
          templateReason={
            adding.refusals.template === undefined ? null : (
              <Refusal id={`${newTemplateId}-refusal`} reason={adding.refusals.template} />
            )
          }
        />
      )}
    </Box>
  );
}
