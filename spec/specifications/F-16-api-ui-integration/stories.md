# User Stories — API and UI integration (F-16)

Feature entry: `spec/documents/features.md` → F-16
Requirements owned by this feature: R-16-1 (the dev server reaches the API for both calls), R-16-2 (the step shows the real results of a running API), R-16-3 (the owner's end-to-end check of a generated project), R-16-4 (the analyze request follows the pipeline schema; command files take the flow name; added 2026-11-24 after the owner's bug report), R-16-5 (the analyze reply has the shape the step reads; added 2026-11-25 after the owner's second bug report), R-16-7 (the flow body accepts typing; added 2026-11-25 after the owner's blocker report).

The web app already sends the requests (F-13: `POST /analyze` and `POST /generate` from the analyze step). F-16 connects them to the running API and proves the whole path works. The owner runs the end-to-end check in a browser with a real provider key.

## Out of Scope

- Browser tests (Playwright or similar) and any new test library: the owner runs the end-to-end check by hand.
- Any change to the requests, the findings list, the gate or the preview: F-13 owns them and is complete.
- The production build and its hosting: the MVP runs the dev server with the API beside it.
- Rate limits, daily ceilings and input caps: F-17.
- Saving projects, autosave and share links: F-08, F-19, F-20 (post MVP).
- A new API route or a change to the API's reply shapes: F-14 and F-15 are complete.

---

## Stories

Acceptance criteria are tagged by how they are verified:

- `[auto]` — an automated test can prove it.
- `[device]` — needs a person, a real device, drive or network; verified with a checklist.

Every automated test names the feature and criterion it covers (`F-16 AC-003`).

### US-001: The dev server reaches the API for both calls

**As a** developer running the app
**I want to** have the browser's calls to `/analyze` and `/generate` reach the API
**So that** the analyze step works against the real server

**Requirements:** R-16-1

#### Acceptance Criteria

- [ ] AC-001 `[auto]`: the dev server's proxy forwards `/analyze` and `/generate` to the API on the same target (`http://localhost:<PORT>`, the port the API uses, 3000 when unset).
- [ ] AC-002 `[auto]`: the proxy forwards no other path to the API: a request to another path (for example `/`, `/generate/x` or `/analyzer`) is not forwarded.
- [ ] AC-003 `[auto]`: the proxy's timeout for both paths is 300 seconds, the same as the API's generation timeout, so a generation that takes minutes is not cut off by the proxy.
- [ ] AC-004 `[auto]`: the proxy reads `PORT` the way the API does: unset or blank gives 3000, and any other value is used as given.

---

### US-002: The step shows the real results of a running API

**As a** user
**I want to** run Analyze and Generate and see the real findings and the real zip
**So that** I can trust the generated project

**Requirements:** R-16-2

#### Acceptance Criteria

- [ ] AC-005 `[device]`: with the API and the dev server running and `ANTHROPIC_API_KEY` set, Analyze on a filled-in brief shows the findings the API returns (the structural findings, then the review findings), and no "not found" text.
- [ ] AC-006 `[device]`: with `ANTHROPIC_API_KEY` unset, Analyze shows the structural findings and the "did not finish" note (F-13 AC-009), and Generate stays disabled with its reason.
- [ ] AC-007 `[device]`: with a green analysis, Generate and download saves `sddbuilder-project.zip` through the browser.
- [ ] AC-008 `[device]`: the saved zip, unpacked, holds the files of the project preview in the same order, and each file has text (none is empty).
- [ ] AC-009 `[device]`: with the API stopped, Analyze shows a network error as text beside it (F-13 AC-010) and the entered values stay as they were.

---

### US-003: The owner's end-to-end check of a generated project

**As the** owner
**I want to** generate a project from the browser and check its result
**So that** I know the whole app works before I rely on it

**Requirements:** R-16-3

#### Acceptance Criteria

- [ ] AC-010 `[device]`: the owner fills in a brief, runs Analyze to a green result, generates the project and checks that the process it describes matches the brief (the owner's judgement, recorded on the checklist).

---

### US-004: The analyze request follows the pipeline schema, and command files take the flow name (bug, found by the owner at Verify)

**As a** user
**I want to** have the analyze and generate requests accepted, and the command files named after my flows
**So that** the generated project has `specify.md`, not `flow-1.md`

**Requirements:** R-16-4

#### Acceptance Criteria

- [ ] AC-011 `[auto]`: the body the analyze step sends has no `index` key at any level (rules, arguments, flows and blocks), so it matches `spec/documents/pipeline-schema.md`.
- [ ] AC-012 `[auto]`: the body the analyze step sends for a filled-in wizard state is accepted by `pipeline.parseProjectConfig`.
- [ ] AC-013 `[auto]`: a command file is named from its flow name: the name in lower case, each run of characters that is not a letter or a digit replaced by one `-`, and the ends trimmed (`Specify` gives `specify.md`; `Review code` gives `review-code.md`).
- [ ] AC-014 `[auto]`: a flow name that gives an empty file name (no letter or digit) is a blocker: the analysis reports it, and generation refuses it with 422 and no model call.
- [ ] AC-015 `[auto]`: two flows whose names give the same file name are a blocker: the analysis reports it, and generation refuses it with 422 and no model call. A flow whose file name is `pipeline` is the same blocker, since that file is the pipeline command's file.
- [ ] AC-016 `[auto]`: the file list, and the command list in `process.md`, name each command file with the same file name.

---

### US-005: The analyze reply has the shape the step reads (bug, found by the owner at Verify)

**As a** user
**I want to** see the findings of a 200 analysis reply
**So that** a valid analysis is not shown as an error

**Requirements:** R-16-5

#### Acceptance Criteria

- [ ] AC-017 `[auto]`: every finding in a 200 `/analyze` reply, structural and brief findings alike, has `severity`, `subject` (the finding's path, for a structural finding) and `message`, and keeps its `rule` and `path`.
- [ ] AC-018 `[auto]`: a 200 reply in that shape is read by the web app's reply parser (`parseAnalysisReply`) as an analysis result, with every finding listed (no reply is refused for a structural finding).

---

### US-006: A new project starts empty (owner request, 2026-11-25)

**As a** user
**I want to** start a new project with no pipeline
**So that** I build the process myself rather than edit a default

**Requirements:** R-16-6, R-16-7

#### Acceptance Criteria

- [ ] AC-019 `[auto]`: a new wizard state, and a restart, has no flows and no arguments in its pipeline. The parser is unchanged: it refuses such a pipeline (no flow, blank name), so `/analyze` answers 422 with those problems until the user adds a flow and a name.
- [ ] AC-020 `[auto]`: typing into the flow body is accepted and shown. The body keeps every character typed (a space, a newline, a long text); a refusal shows the parser's reason at the body, and a refused text returns the field to the saved body. This holds for a flow from Add flow with an empty body and for a pipeline with a blank name. The parser still refuses the body itself (blank, over 1000 characters); a problem that the flow's link checks show only once the body has text is not a refusal of the body. An argument, rule tag, artifact or approval edit on a flow whose body is still blank is checked as if the body had text, so an invalid edit is refused with the parser's reason; the saved body stays blank.

---

### US-007: Block ids are unique across the pipeline (owner blocker, 2026-11-25)

**As a** user
**I want to** add blocks to any flow without an id clash
**So that** the pipeline is accepted by the parser

**Requirements:** R-16-8

#### Acceptance Criteria

- [ ] AC-021 `[auto]`: a block added to any flow gets an id that no block of any flow of the pipeline has; ids stay unique after blocks are added to several flows and after a block is removed.

---

### US-008: Error messages name flows and blocks (owner request, 2026-11-25)

**As a** user
**I want to** read the builder's errors by flow and block name
**So that** I can find the problem without decoding ids

**Requirements:** R-16-9

#### Acceptance Criteria

- [ ] AC-022 `[auto]`: each error or warning in the builder names its location by name: the flow's name, and for a block the block's name (an Agent's name; `Start`; `End`; a Condition's description, or `Condition N` when it has none), or `pipeline` for a pipeline field. A message that quotes a path or an id is shown with the same names, and no raw path or block id (such as `pipeline.flows.1.blocks.0.id` or `block-1`) appears in it.

---

### US-009: Arguments are kept when the selection changes (owner blocker, 2026-11-25)

**As a** user
**I want to** keep the arguments I add
**So that** they are still there when I come back to the block or the pipeline

**Requirements:** R-16-10

#### Acceptance Criteria

- [ ] AC-023 `[auto]`: an argument added to a block or to the pipeline is saved at once; after the user selects another block and returns, the argument is still listed with its values.

---

### US-010: The End block shows its saved artifact (owner blocker, 2026-11-25)

**As a** user
**I want to** see the produced artifact an End block really has
**So that** the analysis is not refused for a blank value I cannot see

**Requirements:** R-16-11

#### Acceptance Criteria

- [ ] AC-024 `[auto]`: the produced artifact of an End is optional. An End whose produced artifact is blank produces no artifact: the Produced artifact control offers `None` (the blank value), shows it for a blank End with no reason, and a blank End is valid through the parser, the check and the generator (a plain End step). The control shows an artifact only when that artifact is saved.
- [ ] AC-031 `[auto]`: choosing an artifact, or `None`, in an End block's Produced artifact control saves it at once; the saved value is shown in the control, and the saved pipeline passes `pipeline.parseProjectConfig`. This holds for a new End, for a second End added after the first, and for an End in a flow whose artifact was added after the End.

---

### US-011: The pipeline fields can be typed into (owner blocker, 2026-11-25)

**As a** user
**I want to** type the pipeline name and description
**So that** the pipeline has the values I enter

**Requirements:** R-16-12

#### Acceptance Criteria

- [ ] AC-025 `[auto]`: the pipeline's Name, Description, Body and Tools accept typed text: each typed character is kept in the field, and an edit the parser refuses only because of a problem at another place in the pipeline does not clear the text the user typed.

---

### US-012: A refused new argument is shown, not dropped (owner blocker, 2026-11-25)

**As a** user
**I want to** see why a new argument was not accepted
**So that** I can correct its name

**Requirements:** R-16-13

#### Acceptance Criteria

- [ ] AC-026 `[auto]`: the id of a new argument is generated from the name typed on its line (lower case, each run of characters that is not a letter or digit becomes one hyphen, the ends trimmed; `F-XX` gives `f-xx`, `Route type` gives `route-type`), and the typed name is kept as its hint. A new line whose generated id the parser refuses (no letter or digit at all, a clash with another argument, or a start with a digit) stays on the line when focus leaves it, with the parser's reason under the line; it is saved only when the parser accepts the generated id; a blank line is still discarded.

---

### US-013: Every ID is a generated GUID (owner decision, 2026-11-25)

**As a** user
**I want to** never type an ID
**So that** names I enter are never refused or confused with IDs

**Requirements:** R-16-14

#### Acceptance Criteria

- [ ] AC-027 `[auto]`: every id in a pipeline (flow, block, argument, rule block, rule tag reference, and the id of any other item that has one) is a GUID in lower case, generated by the builder when the item is created; the user never types an id.
- [ ] AC-028 `[auto]`: the parser accepts a GUID id, requires every id to be unique in the pipeline, and refuses an id that is not a GUID; the pipeline schema (`spec/documents/pipeline-schema.md`) states this.
- [ ] AC-029 `[auto]`: generated file names do not use ids: a command file is named from its flow name (as F-16 AC-013), and a rule file is named from its rule block title with the same rule as a flow name; two rule blocks with the same file name are a blocker.

---

### US-014: Names are shown, not ids (owner bugs, 2026-11-25)

**As a** user
**I want to** see names, never ids, in the builder
**So that** I choose and read rules and Agents by their names

**Requirements:** R-16-15

#### Acceptance Criteria

- [ ] AC-030 `[auto]`: each rule dropdown shows the rule block's title for each option, and a new Agent block with a blank name shows an empty name field and no id on the canvas or in its panel.

---

### US-015: 'none' is not an artifact (owner, 2026-11-26)

**As a** user
**I want to** say that an End produces no artifact by leaving it blank
**So that** the word 'none' is never a produced artifact

**Requirements:** R-16-16

#### Acceptance Criteria

- [ ] AC-032 `[auto]`: an End whose produced artifact is the text `none` is refused by the parser with its reason; a blank produced artifact remains the way to say the End produces no artifact.

---

### US-016: The Project files dialog shows its full list (owner bug, 2026-11-26)

**As a** user
**I want to** see the whole list of project files in the dialog
**So that** I can read it

**Requirements:** R-16-17

#### Acceptance Criteria

- [ ] AC-033 `[auto]`: the Project files dialog's list panel keeps its height (440 px) and does not shrink in the dialog's column; it scrolls inside itself, and the page's preview panel keeps its flexible height.

---

### US-017: Generate is enabled unless there is a blocker (owner, 2026-11-26)

**As a** user
**I want to** generate the project when the analysis has no blocker, even with warnings
**So that** warnings do not stop me

**Requirements:** R-16-18

#### Acceptance Criteria

- [ ] AC-034 `[auto]`: Generate and download is enabled when the current analysis has no blocker (warnings and info do not disable it) and its review status is `ok`; it stays disabled, with its reason, when the analysis has not run, is out of date, has a blocker, or its review failed or was skipped.

---

### US-018: A file name is at most 60 characters (lead review, 2026-11-29)

**As a** user
**I want to** be told in the analysis when a flow name or a rule title gives a file name that is too long
**So that** the wizard and the analysis apply the same limit

**Requirements:** R-16-19

#### Acceptance Criteria

- [ ] AC-035 `[auto]`: a flow name or a rule title whose file name (F-16 AC-013, AC-029) is longer than 60 characters is a blocker at that name or title, and generation refuses it; the wizard's rule-name limit is the same constant.

---

### US-019: A failed generation says that generation failed (UX review, 2026-11-29)

**As a** user
**I want to** read an error from Generate and download that names the generation
**So that** I do not think the analysis failed

**Requirements:** R-16-20

#### Acceptance Criteria

- [ ] AC-036 `[auto]`: an error reply or a network failure from Generate is shown as "The project could not be generated (<status>): <reason>" or "The project could not be generated: network error."; the analysis error keeps "Analysis could not run".

---

### US-020: My work is not lost by one click (UX review, 2026-11-29)

**As a** user
**I want to** confirm New project, and be warned before the page is closed or reloaded, while the wizard holds any value
**So that** a misclick does not delete my brief and pipeline

**Requirements:** R-16-21

#### Acceptance Criteria

- [ ] AC-037 `[auto]`: New project on a wizard that holds any value asks "Start a new project?" first; Cancel keeps every value and the step, Start new project clears the wizard. On an empty wizard it clears at once, with no question. This supersedes F-08 AC-012's direct restart.
- [ ] AC-038 `[auto]`: while the wizard holds any value, closing or reloading the page asks the browser's leave-page question (`beforeunload`); an empty wizard does not. Nothing is stored.

---

### US-021: The analysis is kept, and each finding leads to its place (UX review, 2026-11-29)

**As a** user
**I want to** leave the Analyze step to fix a finding and find the analysis still there when I come back, and open the place a finding names with one click
**So that** fixing a blocker does not mean ticking the notice and analysing again before I can see what is left

**Requirements:** R-16-22

#### Acceptance Criteria

- [ ] AC-039 `[auto]`: the privacy tick and the last analysis are kept when the user leaves step 4 and comes back; a change made meanwhile shows the analysis as out of date (F-13 AC-018). New project clears both. This supersedes F-13's "the step's state is lost when the user leaves it".
- [ ] AC-040 `[auto]`: a structural or brief finding names its place, not its path: "Project name", "Idea", "Language" (and the other stack fields), "Rule blocks", a rule's name, "pipeline", or a flow or block name as the builder shows it (AC-022). A review finding keeps the subject the model gave.
- [ ] AC-041 `[auto]`: a structural or brief finding has an Open control that goes to its place: step 1 for the name and idea, step 2 for the stack and the rules, step 3 for the pipeline, on the flow's tab with the block selected when the path names a flow or a block. A review finding has no Open control.

---

### US-022: A refused text tells me why (UX review, 2026-11-29)

**As a** user
**I want to** see the reason when the builder refuses text I typed
**So that** a field that goes back to its saved value is never a silent surprise

**Requirements:** R-16-23

#### Acceptance Criteria

- [ ] AC-042 `[auto]`: a text with content that the parser refuses (the pipeline, flow, Agent and Condition texts, an argument name, an artifact label) still goes back to the saved value, and the parser's reason is shown under the field until the next accepted edit or key press. This supersedes the 2026-11-24 device-check rule "a refused non-empty value reverts with no error".

---

### US-023: The stepper moves me and shows what needs attention (UX review, 2026-11-29)

**As a** user
**I want to** go to any step by clicking it, and see which steps still miss a required value or have a blocker
**So that** I can move around the wizard quickly and a step is not shown as done while it is not

**Requirements:** R-16-24

#### Acceptance Criteria

- [ ] AC-043 `[auto]`: each step of the stepper other than the current one is a button that opens that step. This supersedes F-08 AC-003 (the stepper is not clickable).
- [ ] AC-044 `[auto]`: a step before the current one shows "needs attention" instead of "done" (amber node with "!", name "<step>: needs attention") when step 1 has a blank project name or idea, step 2 has a blank language, or step 3's pipeline has a structure blocker. Next stays enabled.

---

### US-024: A link to a block that is not reached yet, or to an End, is a forward link (owner bug, 2026-11-29)

**As a** user
**I want to** link a Condition's true output to an End or an Agent I added before it
**So that** the order I added blocks in does not decide whether a link is a return

**Requirements:** R-16-25

#### Acceptance Criteria

- [ ] AC-045 `[auto]`: in the arrow order of a flow (`flowArrowOrder`), every End comes last, and blocks no arrow from Start reaches are walked from each such block that no other such block enters, so an unlinked chain keeps its direction. An arrow into an End is never a return, in the builder and in the analysis.
- [ ] AC-046 `[auto]`: the builder judges whether a new link is a return with the link in place, so linking a Condition's true output to an End or an Agent added before it, with nothing linked yet, is accepted; a true route back to an Agent the flow already runs before the Condition is still refused.

---

### US-025: A route where two branches join is a forward route (2026-11-30)

**As a** user
**I want to** link a Condition's route to a block that another branch already reaches
**So that** a flow whose branches join is accepted by the builder and by the API

**Requirements:** R-16-26

#### Acceptance Criteria

- [ ] AC-047 `[auto]`: the arrow order of a flow is a forward order: each block comes after every block whose forward arrow (a `next`, or a route without a `roundLimit`) leads to it, among the blocks reached from Start, then among the blocks not reached. A route to a block that another branch also reaches is accepted, in the builder and by the API; a route that closes a loop is still refused, and a block no arrow from Start reaches still comes after the blocks it links to.

---

### US-026: The generated project is written from the brief (owner review, 2026-11-30)

**As a** user
**I want to** find my idea, architecture and stack in the generated project, and rule files that are real working rules
**So that** Claude Code works on this project, not on a generic one, and the rules say more than what I typed

**Requirements:** R-16-27

Owner decisions (2026-11-30): the model expands the idea and the architecture under fixed headings; a rule file is expanded from the typed rule; the brief goes to the model as context for every file.

#### Acceptance Criteria

- [ ] AC-048 `[auto]`: the generation plan carries the brief (name, idea, architecture and stack, each '' when missing), the generation request sends it before the files, and the prompt tells the model to write every file for that project, to name its stack where a file builds, tests or runs the project, and to add no fact the brief does not support.
- [ ] AC-049 `[auto]`: the output has `spec/documents/idea.md` (headings Problem, Users, Main features, Out of scope) and `spec/documents/architecture.md` (headings Components, Stack, Data flow, Decisions). The Stack section lists the stack from the config, written by code; each file has a description from the manifest that tells the model what to write. A reply without one of these headings fails the reply check.
- [ ] AC-050 `[auto]`: `CLAUDE.md` has a Project section with the project's name, its stack, and links to `spec/documents/idea.md` and `spec/documents/architecture.md`; its description asks the model for a short summary of the project from the brief.
- [ ] AC-051 `[auto]`: a rule file's layout has the rule's title and the headings Scope, Rules and Examples, and its description is the typed rule. The prompt tells the model to turn that description into a working rule for the project's stack, keeping every point of it and adding nothing that contradicts it. A reply without one of these headings fails the reply check.

---

### US-027: Every generated file extends what I entered (owner review, 2026-11-30)

**As a** user
**I want to** get files that the model wrote from my input and extended: the process from my pipeline, the commands and agents from that process, the rules from my rules and architecture
**So that** the project's files agree with each other and with the process I designed, and nothing in them comes from SDDBuilder's own process

**Requirements:** R-16-28

Owner decisions (2026-11-30): the model gets the brief and the whole pipeline for every file, in one call; in `process.md` the flows, conditions, routes and approvals stay as code writes them and the model adds prose; the spec templates follow the user's pipeline; the output gains a feature list written from the idea.

#### Acceptance Criteria

- [ ] AC-052 `[auto]`: the generation plan carries the process: the pipeline's name, description, body and arguments; each flow in the order of the run (its name, command, description, body, approval, arguments, rule files and the numbered steps of its command); and each rule (its file, title and text). The generation request sends the brief, then the process, then the files. The prompt tells the model that every file agrees with the process, that a command file's Context says what the flow does in this project, what it reads and produces and what comes before and after it, and that an agent file's instructions are concrete for the project's stack and its place in the process.
- [ ] AC-053 `[auto]`: a planned file carries the texts that code writes and the model keeps as they are: the flow list and the diagram of `process.md`, the stack list of `architecture.md` and `CLAUDE.md`, the steps of a command and the flow list of the pipeline command. A reply that lacks one of them (line ends and trailing spaces aside) fails the reply check, and the prompt says so. `process.md` gains the heading "What each flow does", and its description asks the model, for each flow, what it is for in this project, what it reads and produces, and which agent does the work.
- [ ] AC-054 `[auto]`: the spec templates follow the pipeline. The Phase Status of `progress.md` has one row per flow in the order of the run, and a flow with approval on says it stops for approval; there are no fixed Research, UX, Plan or Verify rows. `plan.md` and `progress.md` hold no fixed text of another process (no "implement → review → test → commit", no `implemented`, `reviewed` or `tested` steps); their descriptions tell the model to describe a task and its steps from the flows of the process.
- [ ] AC-055 `[auto]`: the output has `spec/documents/features.md` with the headings Features and Order; its description asks the model for one feature per main feature of the idea (F-01, F-02 …) with its name, what it does and what it depends on, and for the order to build them in. `CLAUDE.md` links to it, and the stories template names it as the place of the feature entry.
- [ ] AC-056 `[auto]`: a body the user wrote is input, not text to copy (owner decision 2026-11-30). The pipeline, flow and agent layouts do not copy the body: a flow's Context and an agent's Instructions are headings the model writes under. Each planned file carries the body of its pipeline, flow or Agent block (`''` for any other file or a blank body), sent with the file; the prompt tells the model to write the file from its description and body, keeping every point of them, without copying the body word for word.

---

## Requirement Coverage

| Requirement | Covered by |
|---|---|
| R-16-1 — the dev server reaches the API for both calls | AC-001, AC-002, AC-003, AC-004 |
| R-16-2 — the step shows the real results of a running API | AC-005, AC-006, AC-007, AC-008, AC-009 |
| R-16-3 — the owner's end-to-end check of a generated project | AC-010 |
| R-16-4 — the analyze request follows the pipeline schema; command files take the flow name | AC-011, AC-012, AC-013, AC-014, AC-015, AC-016 |
| R-16-5 — the analyze reply has the shape the step reads | AC-017, AC-018 |
| R-16-6 — a new project starts empty | AC-019 |
| R-16-8 — block ids are unique across the pipeline | AC-021 |
| R-16-9 — error messages name flows and blocks | AC-022 |
| R-16-10 — arguments are kept when the selection changes | AC-023 |
| R-16-11 — the End block shows its saved artifact | AC-024, AC-031 |
| R-16-12 — the pipeline fields can be typed into | AC-025 |
| R-16-13 — a refused new argument is shown, not dropped | AC-026 |
| R-16-14 — every id is a generated GUID | AC-027, AC-028, AC-029 |
| R-16-15 — names are shown, not ids | AC-030 |
| R-16-16 — 'none' is not an artifact | AC-032 |
| R-16-17 — the Project files dialog shows its full list | AC-033 |
| R-16-18 — Generate is enabled unless there is a blocker | AC-034 |
| R-16-19 — a file name is at most 60 characters | AC-035 |
| R-16-7 — the flow body accepts typing | AC-020 |
| R-16-20 — a failed generation names the generation | AC-036 |
| R-16-21 — work is not lost by one click | AC-037, AC-038 |
| R-16-22 — the analysis is kept, and findings lead to their place | AC-039, AC-040, AC-041 |
| R-16-23 — a refused text shows its reason | AC-042 |
| R-16-24 — the stepper moves and shows what needs attention | AC-043, AC-044 |
| R-16-25 — a link to an unreached block or an End is forward | AC-045, AC-046 |
| R-16-26 — a route where two branches join is forward | AC-047 |
| R-16-27 — the generated project is written from the brief | AC-048, AC-049, AC-050, AC-051 |
| R-16-28 — every generated file extends the user's input | AC-052, AC-053, AC-054, AC-055, AC-056 |
