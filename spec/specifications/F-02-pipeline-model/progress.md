# Progress — Pipeline model and the default pipeline (F-02)

## Phase Status

| Phase    | Status     | Date | Notes |
| -------- | ---------- | ---- | ----- |
| Research | ➖ Optional |      |       |
| Specify  | ✅ Complete | 2026-11-19 | 17 stories, 88 criteria, all [auto]; re-specified from the final schema and approved by the user |
| UX       | ➖ Not needed |  | No user interface (F-02 to F-06) |
| Plan     | ✅ Complete | 2026-11-19 | Approved by the user; 20 tasks (T001 to T020) |
| Build    | ✅ Complete | 2026-11-19 | 20 of 20 tasks committed |
| Verify   | ✅ Complete | 2026-11-19 | 89 criteria, all [auto] with passing tests; no manual checklist; re-run after the 2026-11-19 amendment (AC-054, AC-058) |

Status values: ⏳ Pending · 🔄 In Progress · ✅ Complete · ➖ Optional / not needed · ⛔ Blocked

---

## Current Task

_None. While a task is in flight, this holds its ID and the step reached: `implemented`, `reviewed` or `tested`. Cleared in the commit that completes the task._

---

## Task Log

| Task | Summary | Review | Tests |
| ---- | ------- | ------ | ----- |
| T001 | Model types, problem collector and value rules (`pipeline/model.ts`, `pipeline/check/primitives.ts`) | 0 blockers; 3 warnings fixed (test labels; dead export removed); 1 suggestion fixed (singular message) | task check passed: core 64, api 6, web 4 |
| T002 | Parser entry, root object and key rules (`pipeline/parse/project.ts`, `pipeline/parse/index.ts`) | 0 blockers; 2 warnings fixed (unknown keys and the missing-key order tested); 2 suggestions fixed (value named in the schemaVersion message; undefined input) | task check passed: api 6, web 4, core 87 |
| T003 | Rules and brief fields (`pipeline/parse/rules.ts`, `pipeline/parse/brief.ts`) | 0 blockers; 4 warnings fixed (conditional assertions split; dropping and no-throw tested; emoji limits for idea and architecture) | task check passed: api 6, web 4, core 131 |
| T004 | Argument rows (`pipeline/parse/argument.ts`) | 0 blockers; 0 warnings; 2 test-gap suggestions fixed; 1 suggestion deferred (shared key-loop helper) | task check passed: api 6, web 4, core 167 |
| T005 | Start and End blocks (`pipeline/parse/start.ts`, `pipeline/parse/end.ts`) | 0 blockers; 1 warning fixed (missing negative and edge tests); 1 suggestion deferred (shared key loop) | task check passed: api 6, web 4, core 212 |
| T006 | Condition block and routes (`pipeline/parse/condition.ts`, `pipeline/parse/route.ts`) | 0 blockers; 0 warnings; 2 suggestions fixed (test labels) | task check passed: api 6, web 4, core 255 |
| T007 | Agent block and the text and tag lists (`pipeline/parse/agent.ts`, `pipeline/parse/lists.ts`) | 0 blockers; 0 warnings open; 3 warnings and 3 suggestions fixed (emoji limits, repeats, list-field types) | task check passed: api 6, web 4, core 310 |
| T008 | Block dispatch on kind and the block count (`pipeline/parse/block.ts`) | 0 blockers; 2 warnings fixed (invalid items not counted; non-object items); 1 suggestion not applied | task check passed: api 6, web 4, core 333 |
| T009 | Artifacts of a flow (`pipeline/parse/artifact.ts`) | 0 blockers; 1 warning fixed (all Unicode line terminators refused in a label); 1 suggestion fixed (cross-flow label test) | task check passed: api 6, web 4, core 366 |
| T010 | Flow object: keys, scalar fields, lists and tags (`pipeline/parse/flow.ts`) | 0 blockers; 3 warnings and 1 suggestion fixed (tests only) | task check passed: api 6, web 4, core 421 |
| T011 | Pipeline object and its flow list (`pipeline/parse/pipeline.ts`) | 0 blockers open; 1 blocker fixed (empty or all-invalid flow list gave a pipeline; now undefined), 1 warning fixed (AC-086 test asserts undefined), 1 suggestion fixed | task check passed: api 6, web 4, core 456 |
| T012 | Ids unique across the project (`pipeline/check/ids.ts`) | 0 blockers; 1 warning and 2 suggestions fixed (repeat tests; grouping by id; path constants) | task check passed: api 6, web 4, core 480 |
| T013 | Block references and routes inside a flow (`pipeline/check/block-links.ts`) | 0 blockers, 0 warnings; 4 suggestions fixed (owner set, start-route and later-condition tests, line widths). Open: self-loop on an agent `next` (see Deferred Findings) | task check passed: api 6, web 4, core 509 |
| T014 | Flow names and next links between flows (`pipeline/check/flow-links.ts`) | 0 blockers, 0 warnings; 2 suggestions fixed (array build; loop entered from outside test) | task check passed: api 6, web 4, core 530 |
| T015 | Rule tags name rules of the project (`pipeline/check/rule-tags.ts`); with the Amendment of 2026-11-19 | 0 blockers open; one test removed (could not fail); index amendment applied; 547 core tests | task check passed: api 6, web 4, core 547 |
| T016 | End names an artifact of its flow (`pipeline/check/end-artifact.ts`) | 0 blockers, 0 open warnings; 1 warning fixed (document-index tests); 1 suggestion deferred (empty value message) | task check passed: api 6, web 4, core 559 |
| T017 | Default pipeline as data, imported, with its tests (`templates/pipeline/default.json`, `pipeline/default.ts`) | 0 open warnings; build check moved before the commit (owner option 2, Amendment 2026-11-19) | task check passed: api 6, web 4, core 577 |
| T018 | Public namespace and the purity scan (`pipeline/index.ts`, core `index.ts`, `purity.test.ts`) | 0 blockers; 5 warnings and 2 suggestions fixed (globalThis, require, element access, scan fixtures, AC-089 test) | task check passed: api 6, web 4, core 586 |
| T019 | Every problem returned, typed result and table tests (`pipeline/parse/index.ts`, `config.test.ts`, `problems-of.ts`) | 0 blockers open; 1 blocker fixed (false neighbour problems: cross-checks skip a list that lost an item), 3 warnings fixed (exact lists, typed brief test). Staged change over the 400-line guard; committed as one change by owner decision. Plan amendment for the gating is pending the owner | task check passed: api 6, web 4, core 632 |
| T020 | Docs: architecture §6 decision 33 and §11 flow note point to the final schema (`spec/documents/architecture.md`) | 0 blockers; docs only. Condition false route (retry or stop) clarified by the owner 2026-11-19; decision 40 amended | task check passed: api 6, web 4, core 632 |

---

## Deferred Findings

_Review suggestions intentionally not applied, with the reason._

- T002 (`source/packages/core/src/pipeline/check/primitives.ts`, `visitKeys`): JavaScript lists array-index-like keys (such as `"1"`) before the others, so the written position of such an unknown key is lost after parsing. Only the relative order of unknown keys is affected; known keys keep their order. Not changed.

- T002 `source/packages/core/src/pipeline/check/primitives.ts` `visitKeys`: JavaScript lists array-index-like keys (for example `"1"`) before other keys, so the written position of such unknown keys is lost once the input is parsed. Only the relative order of unknown keys is affected, and a parsed value cannot recover it. Not fixed.

- T003 (`source/packages/core/src/pipeline/parse/block.ts`, `parseBlock`): an `agent` or `check` block is refused with a placeholder problem at `kind`, although the kind is valid (AC-009). Planned: removed in T005, when the Agent and Check parsers exist. Not changed.

- T003 (`source/packages/core/src/pipeline/parse/block.ts`, `parseStart` and `parseApproval`): a `connectedTo` key was reported as unknown until T004. Resolved in T004: allowed on Start and Approval, absent when not written.

- T004 (`source/packages/core/src/pipeline/parse/link.ts`, `parseRoute`): the `if (found.to === undefined) return undefined;` guard is unreachable in practice (a refused `to` has already added a problem), kept only to narrow the type. Not changed: removing it needs a restructure with no behaviour gain.

- T004 (`spec/documents/architecture.md` §6 decision 33, parser rules): a `roundLimit` on a `{ stop: true }` route is refused by the code, which follows from the type (the stop variant has no `roundLimit`), but the parser rules do not say so. Owner to confirm the reading and add it to the rules. Not changed: a decision text is the owner's.

- T006 (`source/packages/core/src/pipeline/parse/flow.ts`, `parseFlow` and `parseGate`): the callback's `const value` shadows the parameter of the same name. It is legal and clear in context; renaming it touches about ten lines with no behaviour gain. Not changed.

- T009 (`source/templates/pipeline/default.json`, flow `specify` block `specify-start`): the Start block's link label is `feature-id`, an argument name, while decision 33 types a block link label as an artifact. §11 names no label for block links. Not changed: the label is the implementer's choice and is only a naming question for the owner.

- T010 (`source/templates/pipeline/default.json`, flow `build`, block links `build-implement` → `change`, `build-review` → `review`, `build-test` → `test report`, `build-start` → `task-id`, `build-commit` → `commit`): the labels are not artifacts, as decision 33 types them, and §11 names none. Same question as T009. Not changed: owner to decide.

- T011 (`source/templates/pipeline/default.json`, the `build` → `verify` gate): architecture §11 asks for a false output that stops, on the flow link. Decision 33's `Gate` has no route field and refuses unknown keys, and the decision says a gate's fail output stops the process, so the link carries no route and the stop is implicit. Not changed: a route on a gate would change decision 33; owner to confirm.

- T012 (`source/packages/core/test/pipeline/purity.test.ts`, `FORBIDDEN`): the scan covers exactly the six modules that AC-035 names. Other I/O modules, such as `fs/promises`, `node:fs/promises` and `node:process`, are not flagged, so a file could import them and pass. Not changed: the list is the criterion's, and widening it is a spec change the owner should decide. No core file imports them today.

- T013 (`source/packages/core/src/pipeline/index.ts`): the namespace does not export the type `ParseResult` that `parseProjectConfig` returns, so an API caller cannot name the result type without `ReturnType`. The plan lists the exact names the namespace exposes (model types, `parseProjectConfig`, `defaultPipeline`), so the type is not added. Owner or the API task (F-03 onward) to decide whether it joins the namespace. Not changed.

- T004 (`source/packages/core/src/pipeline/parse/argument.ts`, `readArgument`; `source/packages/core/src/pipeline/parse/rules.ts`, `readRule`): the unknown-key and missing-key loops are duplicated between the argument and rule readers, and a shared helper would serve the flow, block and agent readers too. Not changed: the shared helper would edit committed T003 code, which is outside T004's scope; take it with the next task that adds a keyed row reader.

- T005 (`source/packages/core/src/pipeline/parse/start.ts` `readStart` and `source/packages/core/src/pipeline/parse/end.ts` `readEnd`): the unknown-key and missing-key loops repeat the T004 pattern a third time. A shared helper would need the unknown-key path to be the key's path (AC-044, AC-063), which differs from the row readers' block-path report, so unifying them changes T004 behaviour. Not changed: owner or the next task that touches the row readers to decide.

- T006 (`spec/specifications/F-02-pipeline-model/stories.md` AC-058): the criterion says an unknown key on a route is refused "with the path of the route". The code, following T005 and AC-008, reports it at the key's path (for example `...true.gate`). Kept by the owner's decision on 2026-11-19. Owner to amend the wording of AC-058 to match. Not changed: the criterion text is the owner's.

- T011 (`source/packages/core/src/pipeline/parse/pipeline.ts` `readLongText`, and the key-check loops and `optional` helper in `readPipeline`): the same helpers are copied from `flow.ts`, and a shared helper would edit committed T010 code. Not changed: take it with the next task that touches the keyed readers (T019 or later).

- T013 (`source/packages/core/src/pipeline/check/block-links.ts`, `checkStartOrAgentNext`): an agent whose `next` names itself, or an earlier agent, is accepted with no round limit. AC-054 read literally accepts it, but `pipeline-schema.md` §3 says a route back to an earlier Agent comes only from a Condition and carries a `roundLimit`, and decision 38 forbids loops. Kept as the criterion reads; owner to decide whether AC-054 and the schema agree, and if a self-loop or back `next` is refused, the change is one check in `block-links.ts` plus tests. Not changed: a spec conflict for the owner.

- T015 list-index blocker, resolved by the Amendment of 2026-11-19 (every kept list item carries its document index; see Amendments).

- T016 (`source/packages/core/src/pipeline/check/end-artifact.ts`, message for an empty `producedArtifact`): the message reads `got ` with nothing after it. The parser already refuses the empty string (AC-063 path), so the check only sees it in direct calls. Not changed: the sibling checks print values unquoted, and quoting here alone would split the message style.

---

- WARNING, unresolved, owner decision (T017, `source/templates/pipeline/default.json`, flow `build`, `build-commit` → `build-check`): the check follows the commit agent, so a false route (`{stop: true}`) stops the flow only after the task is committed and cannot stop the commit. The order is kept because AC-080 requires the check "after its last agent and before its end"; with `commit` as an agent, a check before the commit would not be after the last agent. Decision 40 compares the check with the commit size check, which runs before the commit. Owner to choose: keep the order and accept that a failed check stops after the commit, or amend AC-080 and decision 40 so the check gates the commit (for example, by making the commit a step outside the agents). — resolved 2026-11-19: option 2, the build check now precedes the commit (see Amendments).

- SUGGESTION (T017, `source/packages/core/src/pipeline/parse/index.ts`, `parseProjectConfig`): the entry point runs the structural readers only; a config with a clashing block id passes it with no problems. The cross-project checks (ids, links, end artifacts, rule tags) are not wired in until T019. Until then the default's cross-project checks are tested directly in `default-pipeline.test.ts` (AC-077). Resolved by T019; no change here.

- T019 (`source/packages/core/src/pipeline/parse/index.ts`, `findShortened`): a cross-check is skipped while a list it reads is shortened by the shape pass (rule tags while a rule is refused; flow links while a flow is refused; block links while a flow or block is refused; End artifacts while an artifact is refused). Reason: a reference to a refused item would otherwise be reported as missing. The problem is reported once the refused item is fixed (tested in config.test.ts, F-02 AC-005). The plan rationale ("the cross-checks run on whatever part of the structure parsed") needs an owner amendment to match. Not changed in the plan.

- T019 (`source/packages/core/src/pipeline/parse/index.ts`, `parseProjectConfig`): an id that clashes with a refused item is not reported until that item is fixed. Missed, never spurious. Not changed: the refused item carries its own problem.

- T019 (`source/packages/core/src/pipeline/parse/pipeline.ts`): a refused scalar of the pipeline (`name`, `description`, `body`) drops the whole pipeline, so no cross-check runs. This follows the rule the plan sets (cross-checks run only when rules and pipeline parse). Not changed.

- T019 (`source/packages/core/test/pipeline/pipeline.test.ts`, `flow.test.ts`): earlier suites use `toContainEqual` for problem lists. Outside T019's scope; tighten to exact lists in a later task.

## Test Results

Verify run 2026-11-19 on `main`, working tree clean, 20 of 20 tasks ticked and committed. The **Current Task** line still reads "T020 — implemented"; this run did not change it.

**Suite:** `source/scripts/task-check.sh` passed (exit 0): typecheck clean; core 632 tests in 23 files, api 6 in 3, web 4 in 2; 642 passed, 0 failed. The F-02 tests are in `source/packages/core/test/pipeline/`: 612 test cases in 19 files, all passing in the verbose run, none skipped (no `.skip`, `.only` or `.todo`).

**Gaps:** none. Every one of AC-001 to AC-089 has at least one passing test whose title names it.

**Tests that do not prove the criterion as written:**
- AC-058: the criterion says an unknown key on a route is refused "with the path of the route". The test "refuses a route with an unknown key at the path of that key" (`condition.test.ts`) asserts the path of the key (`…true.gate`). This is the known open point (Deferred Findings, T006); the owner decided to keep the code and amend the wording. Not fixed here.
- AC-054 (no gap, a spec conflict): the test accepts an agent `next` that names itself or an earlier agent, as the criterion reads. `pipeline-schema.md` §3 and decision 38 disagree (Deferred Findings, T013). Not fixed here.

**Scope (`features.md` F-02):** covered by AC-001 to AC-004 and AC-086 (one pipeline, `schemaVersion` 2), AC-005 to AC-007 (every problem with its path, unknown keys refused), AC-008 (retired keys), AC-077 to AC-083 (default pipeline as data), AC-084 (no I/O in the pipeline sources) and AC-089 (namespace). The `features.md` F-02 text still describes the pre-amendment `connectedTo` model in its prose; that is a documentation point, not a verify gap.

**Manual checklist:** none. All 89 criteria are `[auto]`, so no `checklist.md` is written.

**Verify:** left ⏳ Pending, as instructed. Not marked complete; nothing committed.

Counts below are passing test cases whose title names the criterion (a table-driven test counts once per row; a title naming two criteria counts for both).

| Criterion | Tag | Covering test files (in `test/pipeline/`) | Passing runs | Result |
|---|---|---|---|---|
| AC-001 | auto | config.test | 3 | pass |
| AC-002 | auto | project.test | 4 | pass |
| AC-003 | auto | project.test | 5 | pass |
| AC-004 | auto | project.test | 3 | pass |
| AC-005 | auto | config.test,primitives.test,project.test | 14 | pass |
| AC-006 | auto | config.test | 11 | pass |
| AC-007 | auto | artifact.test,config.test,flow.test,project.test | 22 | pass |
| AC-008 | auto | condition.test,config.test,start-end.test | 25 | pass |
| AC-009 | auto | config.test,primitives.test | 12 | pass |
| AC-010 | auto | primitives.test,project.test | 9 | pass |
| AC-011 | auto | pipeline.test | 8 | pass |
| AC-012 | auto | pipeline.test,primitives.test | 10 | pass |
| AC-013 | auto | pipeline.test | 6 | pass |
| AC-014 | auto | pipeline.test | 3 | pass |
| AC-015 | auto | argument.test | 9 | pass |
| AC-016 | auto | argument.test,primitives.test | 23 | pass |
| AC-017 | auto | argument.test | 11 | pass |
| AC-018 | auto | ids.test | 10 | pass |
| AC-019 | auto | argument.test,block-links.test,flow-links.test,ids.test,pipeline.test,rule-tags.test | 12 | pass |
| AC-020 | auto | flow.test | 13 | pass |
| AC-021 | auto | flow.test | 6 | pass |
| AC-022 | auto | flow.test | 5 | pass |
| AC-023 | auto | flow.test | 9 | pass |
| AC-024 | auto | flow.test | 6 | pass |
| AC-025 | auto | flow.test | 5 | pass |
| AC-026 | auto | ids.test | 4 | pass |
| AC-027 | auto | flow.test | 5 | pass |
| AC-028 | auto | flow-links.test | 5 | pass |
| AC-029 | auto | flow.test,primitives.test | 6 | pass |
| AC-030 | auto | flow.test,pipeline.test,primitives.test | 19 | pass |
| AC-031 | auto | flow-links.test | 4 | pass |
| AC-032 | auto | flow-links.test | 2 | pass |
| AC-033 | auto | flow-links.test | 2 | pass |
| AC-034 | auto | flow-links.test | 5 | pass |
| AC-035 | auto | flow-links.test | 5 | pass |
| AC-036 | auto | artifact.test | 8 | pass |
| AC-037 | auto | artifact.test | 13 | pass |
| AC-038 | auto | artifact.test | 5 | pass |
| AC-039 | auto | artifact.test,flow.test | 4 | pass |
| AC-040 | auto | block.test | 6 | pass |
| AC-041 | auto | block.test | 10 | pass |
| AC-042 | auto | block.test | 4 | pass |
| AC-043 | auto | block.test,ids.test | 7 | pass |
| AC-044 | auto | start-end.test | 14 | pass |
| AC-045 | auto | block-links.test | 7 | pass |
| AC-046 | auto | block-links.test | 2 | pass |
| AC-047 | auto | agent.test | 14 | pass |
| AC-048 | auto | agent.test,ids.test | 8 | pass |
| AC-049 | auto | agent.test,primitives.test | 6 | pass |
| AC-050 | auto | agent.test | 10 | pass |
| AC-051 | auto | agent.test | 9 | pass |
| AC-052 | auto | rule-tags.test | 2 | pass |
| AC-053 | auto | agent.test | 8 | pass |
| AC-054 | auto | block-links.test | 6 | pass |
| AC-055 | auto | agent.test | 4 | pass |
| AC-056 | auto | condition.test | 11 | pass |
| AC-057 | auto | condition.test | 9 | pass |
| AC-058 | auto | condition.test | 11 | pass |
| AC-059 | auto | block-links.test | 7 | pass |
| AC-060 | auto | block-links.test,condition.test | 8 | pass |
| AC-061 | auto | block-links.test | 5 | pass |
| AC-062 | auto | block-links.test | 5 | pass |
| AC-063 | auto | start-end.test | 23 | pass |
| AC-064 | auto | end-artifact.test | 10 | pass |
| AC-065 | auto | end-artifact.test | 2 | pass |
| AC-066 | auto | rules-brief.test | 17 | pass |
| AC-067 | auto | rules-brief.test | 4 | pass |
| AC-068 | auto | ids.test | 4 | pass |
| AC-069 | auto | rule-tags.test,rules-brief.test | 2 | pass |
| AC-070 | auto | rule-tags.test | 10 | pass |
| AC-071 | auto | agent.test,pipeline.test | 10 | pass |
| AC-072 | auto | agent.test,pipeline.test | 5 | pass |
| AC-073 | auto | agent.test | 3 | pass |
| AC-074 | auto | rules-brief.test | 10 | pass |
| AC-075 | auto | rules-brief.test | 4 | pass |
| AC-076 | auto | rules-brief.test | 16 | pass |
| AC-077 | auto | default-pipeline.test | 4 | pass |
| AC-078 | auto | default-pipeline.test | 3 | pass |
| AC-079 | auto | default-pipeline.test | 2 | pass |
| AC-080 | auto | default-pipeline.test | 4 | pass |
| AC-081 | auto | default-pipeline.test | 1 | pass |
| AC-082 | auto | default-pipeline.test | 2 | pass |
| AC-083 | auto | default-pipeline.test | 2 | pass |
| AC-084 | auto | purity.test | 3 | pass |
| AC-085 | auto | config.test | 2 | pass |
| AC-086 | auto | pipeline.test | 1 | pass |
| AC-087 | auto | artifact.test | 3 | pass |
| AC-088 | auto | artifact.test,primitives.test,rules-brief.test | 10 | pass |
| AC-089 | auto | purity.test | 6 | pass |

---

## Amendments

```
### Amendment — 2026-11-29 (lead review: one key check, unknown keys at the key's path)
**Changed**: stories.md AC-066 now says an unknown key on a rule is refused at the path of that key, as AC-007 says. The nine readers share one `checkKeys` helper (check/primitives.ts); the argument and rule readers, which reported an unknown key at the row's path, now report it at the key's path like every other reader. The unused `readRequired` is removed. The path helpers of check/ and analyze/ are one module (check/paths.ts). `isFileSafeId` is renamed `isFileSafeName`, since ids are GUIDs (F-16 AC-028).
**Reason**: AC-007 and AC-066 disagreed; the code followed AC-066 for two readers only. Duplicated loops and helpers recorded in Deferred Findings (T004, T005, T011; F-03 T003, T007).
**Impact**: none on behaviour beyond the unknown-key path of an argument row or a rule. Tests updated.
```

### Amendment — 2026-11-19 (list-item document index)
**Changed**: `spec/specifications/F-02-pipeline-model/progress.md`; `source/packages/core/src/pipeline/model.ts` (Rule, Argument, Flow, the four block kinds gain `index: number`; `ruleTags` becomes `RuleTag { ruleId, index }`); parse readers `lists.ts`, `rules.ts`, `argument.ts`, `block.ts`, `start.ts`, `end.ts`, `condition.ts`, `agent.ts`, `flow.ts`, `pipeline.ts`; checks `ids.ts`, `block-links.ts`, `flow-links.ts`, `rule-tags.ts`; tests in ids, block-links, rule-tags, flow-links and the parser suites.
**Reason**: the readers drop refused items and compacted the list, so every path after a refused item pointed at the wrong item (for example `ruleTags ["Bad Id", "missing"]` reported the unknown rule at `ruleTags.0`). Owner decision 2026-11-19: option 1, each kept item carries its document index. Tools, reads, writes and artifacts stay plain: no cross-check reads them, and their readers already report at document positions.
**Impact**: T001–T014 code is changed in this commit; their tests are updated for the index and stay green. Architecture is unchanged (a model field, not an architecture rule). pipeline-schema.md is unchanged (it describes the file format). The task-check is green (core 547, api 6, web 4).


### Amendment — 2026-11-19 (build check before the commit)
**Changed**: `spec/specifications/F-02-pipeline-model/stories.md` (AC-080: the condition sits after the last work agent and before the commit agent and its end; its true route goes to the commit agent, not the end); `spec/documents/architecture.md` (decision 40 gains the placement; §11 item 4 and the build row of the flow table); `source/templates/pipeline/default.json` (build order is implement, review, test, condition, commit, end; the condition's true route is `build-commit`, the commit agent's next is `build-end`); `source/packages/core/test/pipeline/default-pipeline.test.ts` (AC-080 tests for the new order, the true route and the commit agent's next).
**Reason**: the build check ran after the commit, so the commit happened before the check could stop it. Owner decision 2026-11-19: option 2, the build check gates the commit. This also resolves the WARNING under Deferred Findings for `build-commit` → `build-check`.
**Impact**: T017 only. The T017 change is the one staged with this amendment; no task before T017 changes. The Current Task line is unchanged. Architecture is changed as stated above; pipeline-schema.md is unchanged.

### Amendment — 2026-11-19 (cross-check gating; approved by the user)
**Changed**: `plan.md` Rationale (the cross-checks run except when a list they read lost an item to a refusal).
**Reason**: a refused item made its neighbours produce false problems (a refused flow named by `next`, a refused agent named by a start `next`, a refused rule named by a tag, a refused artifact named by an end).
**Impact**: T019 only; the change is in `source/packages/core/src/pipeline/parse/index.ts`, committed in c22d318.

### Amendment — 2026-11-19 (no loops inside a flow; owner decisions 1 and 2)
**Changed**: `spec/specifications/F-02-pipeline-model/stories.md` (AC-054: an agent's `next` names a later block of the same flow, the allowed kinds unchanged; AC-058: an unknown key on a route is refused at the key's own path, e.g. `pipeline.flows.0.blocks.2.true.gate`, as the Start and End parsers already do; decision 1); `spec/documents/pipeline-schema.md` §3 (the Returns rule says that an Agent's or a Start's `next` names a later block; decision 2); `source/packages/core/src/pipeline/check/block-links.ts` (a start's or an agent's `next` that names its own block or an earlier block is refused at the path of `next` with "must name a later block of this flow; a return needs a condition with roundLimit"; the kind and same-flow checks are unchanged, and the plain-route rule of AC-059 is unchanged); `source/packages/core/test/pipeline/block-links.test.ts` (five tests named F-02 AC-054: self-loop refused, back `next` to an earlier agent refused, back `next` to an earlier condition refused, later agent accepted, start `next` to an earlier block refused).
**Reason**: owner decision 2026-11-19. A return is allowed only through a condition's false route with a roundLimit (AC-060, AC-061); a `next` that loops inside a flow is not a return and has no round limit, so it is refused. The code accepted such a `next` before this amendment; no existing test asserted that acceptance.
**Impact**: T013 checks (block links) change as stated; the AC-054 and AC-058 wording changes; AC-058's code and test already reported the unknown key at its own path, so only the wording changed. The default pipeline (`source/templates/pipeline/default.json`) has no back `next`, and `default-pipeline.test.ts` still passes unchanged. Architecture is unchanged.
