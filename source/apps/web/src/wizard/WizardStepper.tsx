import type { StepIconProps } from '@mui/material';
import { Box, Step, StepButton, StepConnector, StepLabel, Stepper, useTheme } from '@mui/material';
import { STEP_NUMBERS, stepState, stepTitle } from './steps.js';
import type { StepNumber, StepState } from './steps.js';
import { getWizardStepperStyles } from './wizardStyles.js';

// The vertical stepper of the wizard (F-08 AC-001, AC-002, AC-014). It names the four steps and shows the state of
// each from the current step. Every step other than the current one is a button that opens it (F-16 AC-043, which
// supersedes F-08 AC-003). A step before the current one that misses a required value or has a blocker shows "needs
// attention" (F-16 AC-044). The state is passed to each Step, and the step node reads it through the Material UI step
// context: attention is the label's error flag.

export interface WizardStepperProps {
  readonly current: StepNumber;
  // The steps that need attention (F-16 AC-044); only a step before the current one shows it.
  readonly attention: ReadonlySet<StepNumber>;
  // Opens a step (F-16 AC-043).
  readonly onGo: (step: StepNumber) => void;
}

const STATE_WORDS: Readonly<Record<StepState, string>> = {
  done: 'done',
  attention: 'needs attention',
  current: 'current step',
  'to-do': 'to do',
};

// The node of one step: a number in an outlined circle (to do), a violet number with a soft
// ring (current), or a green circle with a white check mark (done). The check mark is an
// inline SVG path, not a glyph. The node names its step and state (screens.md, usability U-03):
// "Project: done" as its accessible name and hover text. Material UI numbers the steps from 1,
// so the icon is the step number.
function StepNode({ active, completed, error, icon }: StepIconProps) {
  const styles = getWizardStepperStyles(useTheme());
  const state: StepState = completed ? (error === true ? 'attention' : 'done') : active ? 'current' : 'to-do';
  const name = `${stepTitle(Number(icon) as StepNumber)}: ${STATE_WORDS[state]}`;
  return (
    <Box component="span" data-state={state} role="img" aria-label={name} title={name} sx={styles.node[state]}>
      {state === 'done' ? (
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path
            d="M2.5 6.5l2.25 2.25L9.5 3.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : state === 'attention' ? (
        '!'
      ) : (
        icon
      )}
    </Box>
  );
}

export function WizardStepper({ current, attention, onGo }: WizardStepperProps) {
  const styles = getWizardStepperStyles(useTheme());
  return (
    // nonLinear: a linear stepper disables every step after the active one, and any step can be opened here.
    <Stepper nonLinear orientation="vertical" connector={<StepConnector sx={styles.connector} />} sx={styles.root}>
      {STEP_NUMBERS.map((step) => {
        const state = stepState(step, current, attention.has(step));
        const label = (
          <StepLabel
            error={state === 'attention'}
            slots={{ stepIcon: StepNode }}
            slotProps={{ label: { sx: styles.label[state] } }}
          >
            {stepTitle(step)}
          </StepLabel>
        );
        return (
          <Step key={step} active={state === 'current'} completed={state === 'done' || state === 'attention'}>
            {state === 'current' ? (
              label
            ) : (
              <StepButton
                onClick={() => {
                  onGo(step);
                }}
                sx={styles.button}
              >
                {label}
              </StepButton>
            )}
          </Step>
        );
      })}
    </Stepper>
  );
}
