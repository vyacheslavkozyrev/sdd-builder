# Manual test input — Drive and Guide

Use these values to test the wizard by hand, from a new project. Enter them exactly. The builder refuses an invalid block and shows the reason.

## Step 1 — Project

- **Project name:** `Drive and Guide`
- **Idea:** `DriveAndGuide is an iPhone app for long road trips. The driver sets a destination and how long they can drive before they need a rest (for example 4 hours). The app plans the route and picks rest stops worth visiting, based on the driver's interests. While driving, an AI voice tells the driver interesting facts about places along the route, within a radius the driver chooses.`

## Step 2 — Technical details

- **Architecture (optional):** `Single iOS app. SwiftUI views, a view model per screen, a route service that wraps MapKit directions, a points-of-interest service, and a voice service for spoken facts. No backend in the MVP.`
- **Stack:**
  - Language: `Swift`
  - Framework: `SwiftUI`
  - Platform: `iOS`
  - Build tool: `xcodebuild`
  - Test framework: `XCTest`

  Blank stack fields give warnings.
- **Rule block 1:**
  - Name: `Swift`
  - Text: `Use Swift 5.9 or later. Prefer value types. Keep views thin and move logic into view models. Use async/await for I/O.`
- **Rule block 2:**
  - Name: `QA`
  - Text: `Every acceptance criterion has a test that names it. Unit-test view models and services. No test calls the network or the wall clock.`

## Step 3 — Workflow (builder)

- **Pipeline name:** `SDD process` (required; Analyze refuses a blank name)
- **Pipeline description:** `Spec-driven development: specify, plan, build, verify.`

### Flow 1 — click **Add flow**

- **Name:** `Specify`
- **Description:** `Turns the feature into user stories with acceptance criteria.`
- **Body:** `Read features.md, find the feature, and write stories.md with testable acceptance criteria.`
- **Artifact:** label `stories.md`, template `User stories and acceptance criteria`
- **Human approval:** on
- **Blocks:**
  1. Start
  2. Agent `Writer` — description `Writes stories.md from the feature entry.`, model `sonnet`, tools `Read`, `Write`
  3. End — outcome `done`, produced artifact `stories.md`

  Connect the arrows by dragging: Start → Writer → End.

### Flow 2 — click **Add flow**

- **Name:** `Build`
- **Description:** `Implements the approved plan task by task, with tests.`
- **Body:** `Take the next unchecked task in plan.md, implement it with its tests, and run the checks.`
- **Artifact:** label `build report`, template `Task results and check output`
- **Human approval:** off
- **Blocks:**
  1. Start
  2. Agent `Implementer` — description `Implements one task with its tests.`, model `opus`, tools `Read`, `Write`, `Bash`
  3. Agent `Reviewer` — description `Reviews the change against the criteria.`, model `sonnet`, tools `Read`
  4. Condition `Checks pass?` — true → End (outcome `done`); false → stop
  5. End — outcome `done`

  Connect the arrows: Start → Implementer → Reviewer → Checks pass? → End.

Then draw the flow arrow from `Specify` to `Build` on the Pipeline canvas.

## What to expect

- **New project:** no flows, so the canvas is empty and Analyze returns 422 until you add a flow and a name.
- **After the test project is entered:** the parser accepts it. The analysis findings are advice; a green result needs no blocker and no warning, so review warnings will keep Generate disabled.
- **Generated files:** `.claude/commands/specify.md` and `.claude/commands/build.md`, named from the flow names.
