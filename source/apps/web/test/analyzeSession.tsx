import { useState } from 'react';
import { AnalyzeStep, type AnalyzeStepProps } from '../src/analyze/AnalyzeStep.js';
import { newAnalyzeSession, type AnalyzeSession } from '../src/analyze/session.js';

// Step 4 with its session held as the app holds it (F-16 AC-039), for the tests that render the step alone. Open goes
// to `onOpen` when a test gives one.
export type SessionStepProps = Omit<AnalyzeStepProps, 'session' | 'onSessionChange' | 'onOpen'> &
  Partial<Pick<AnalyzeStepProps, 'onOpen'>>;

export function SessionAnalyzeStep({ onOpen = () => {}, ...props }: SessionStepProps) {
  const [session, setSession] = useState<AnalyzeSession>(newAnalyzeSession);
  return <AnalyzeStep {...props} session={session} onSessionChange={setSession} onOpen={onOpen} />;
}
