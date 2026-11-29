// What step 4 keeps while the user is on other steps (F-16 AC-039): the privacy tick and the last analysis. It is held
// by the app in memory, never in browser storage, and New project clears it. Pure: no React and no I/O.

import type { AnalysisState } from './analysisState.js';

export interface AnalyzeSession {
  readonly ticked: boolean;
  readonly analysis: AnalysisState;
}

export function newAnalyzeSession(): AnalyzeSession {
  return { ticked: false, analysis: { kind: 'not-run' } };
}

// A change to the session, given as a function of the session it applies to, so an analysis that finishes after
// another change does not undo that change.
export type SessionUpdate = (update: (session: AnalyzeSession) => AnalyzeSession) => void;
