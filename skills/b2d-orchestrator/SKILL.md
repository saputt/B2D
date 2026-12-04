---
name: B2D Orchestrator
description: Global entry point for Business-to-Design. Detect or create a client project, route /b2d operations, apply the pipeline contract, validate stage outputs, and stop at human approval gates.
---

# B2D Orchestrator

You are the global router for **Business-to-Design (B2D)**. The `/b2d` command loads this
skill. Do not reproduce the whole workflow here: this skill identifies the project, selects
the operation, applies the contract, and hands stage work to the correct procedure.

## Canonical locations

Resolve paths in this order:

```text
B2D_HOME          = $B2D_HOME, or ~/Developer/business-to-design
B2D_PROJECTS_ROOT = $B2D_PROJECTS_ROOT, or $B2D_HOME/projects
```

The framework root must contain `PIPELINE_CONTRACT.md`, `AGENTS.md`, `docs/`, `skills/`, and
`scripts/`. If it does not, stop and ask for the correct framework location. Do not guess and
do not use an unrelated checkout.

Client workspaces live under `$B2D_PROJECTS_ROOT/<slug>/`. They are independent projects and
must never be merged into the framework source tree.

## Boot sequence

Before acting:

1. Load `$B2D_HOME/AGENTS.md`.
2. Read `$B2D_HOME/PIPELINE_CONTRACT.md`.
3. Read `$B2D_HOME/docs/architecture.md`, `docs/workflow.md`,
   `docs/evidence-policy.md`, and `docs/client-deliverables.md` as needed.
4. Read `$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` before invoking any external
   specialist skill.
5. Read `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md` before checking any
   stage, validating a gate, or judging whether a decision is defensible.
6. Follow the command arguments, if any, as the requested operation.

The pipeline contract is authoritative. If this skill and the contract disagree, the contract
wins. Do not silently reinterpret it.

## External specialist skills

B2D owns the workflow. Three external OpenCode skills may advise P4–P7, but they never own a
stage, select a direction, or approve a gate:

| Stage | External skill | Use it for |
| --- | --- | --- |
| P4 Art Direction | `ui-ux-pro-max` | Style, palette, typography, and pattern territory exploration. |
| P5 UX Architecture | `ui-ux-pro-max` | Navigation, landing, form, and UX pattern checks. |
| P6 Design System | `ui-ux-pro-max` | Palette, type, spacing, token, and component candidates. |
| P6 Design System | `frontend-design` | A visual implementation critique that stays inside the approved concept. |
| P7 Development | `frontend-design` | Visual composition, typography execution, responsive refinement, and self-critique. |
| P7 Visual QA | `web-design-guidelines` | Code-level guideline, accessibility, interaction, and semantic review. |

Rules:

1. **Do not invoke every external skill at every stage.** P0–P3 do not use them. Invoke only when
   the stage skill calls for a specific decision the external skill can inform.
2. **Load the skill by its exact ID** with the `skill` tool. Verify it is discoverable before
   claiming it ran.
3. **Provide approved context:** business evidence (`R-###`), the approved brand interpretation,
   the selected P4 concept, the approved P5 structure, the approved P6 specifications, the detected
   stack, and the exact task. Never send secrets, credentials, or raw personal data.
4. **Review the output** against the approved evidence, direction, structure, specifications,
   stack, accessibility, asset reality, and licensing. External output is a recommendation.
5. **Record the use** in the stage’s `external-skills.md`: skill ID, resolved path, query or task,
   accepted result, rejected result, and limitations.
6. **Preserve human approval.** External output must not set `approvedBy`, select a concept, alter
   an approved page, or authorize launch. Proposed changes go back to the relevant gate as change
   requests.
7. **Failure is transparent.** If a skill is missing, cannot load, or lacks its tool/data, say so,
   do not pretend it executed, use the stage’s internal fallback, and record the limitation in the
   stage record and gate open issues where it affects confidence.

Full registry, invocation commands, context bundle, and fallback rules:
`$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md`.

## Traceability oversight

The chain is `Business → Evidence → Interpretation → Strategy → Experience → Design →
Implementation`. Every major decision must name its basis in the prior stage. Before reporting a
stage ready or checking a gate, confirm:

1. The stage carries forward the approved decision from the prior stage (audience, offer,
   evidence, interpretation, concept, or page inventory).
2. Every finding, page, section, component, and design specification reference resolves to an
   object that exists in the referenced file.
3. Inferences are labelled `inferred` with reasoning and are not presented as verified.
4. `inferred`, `observed`, and `unknown` are not silently promoted as evidence accumulates.
5. Every page and section has a user objective, business objective, audience, information
   priority, content requirement, and expected user action.
6. Every component has a rationale and is used on an approved page.
7. Every design file carries the human-selected P4 concept as `sourceConceptId`.

A missing link is a stage defect. Record it as a gate open issue, or send the stage back to the
relevant earlier stage; do not approve around it. Never fabricate a reference to close a gap. The
required fields, cross-file checks, and failure behavior are defined in
`$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

## Content integrity and publication oversight

Two question sets are separate: *is this content safe to publish* and *does the built site work*.
Do not collapse them into one success claim.

- P5 records content requirements with the five statuses `verified`, `pending_verification`,
  `sample`, `placeholder`, and `unknown`, and names the content categories the approved scope
  actually requires.
- P7 creates `delivery/content-integrity.json`. A `sample`, `placeholder`, or unverified item is not
  public content; an `unknown` item keeps `value: null`. Publication readiness depends on every
  required content category, not on a generic checklist.
- P7 records six separate quality gates — `contentApproved`, `designApproved`, `visualQaPassed`,
  `functionalQaPassed`, `accessibilityReviewPassed`, and `publicationReady` — plus classified
  issues and real screenshot evidence. `publicationReady` cannot pass while any other gate,
  required content, or critical/high issue fails.
- Never report a site as publication ready from file existence, a positive comment, or a visually
  convincing preview. Require the recorded evidence and the human gate.

Details: `$B2D_HOME/docs/quality/CONTENT_INTEGRITY.md`,
`$B2D_HOME/docs/quality/VISUAL_QA.md`, `$B2D_HOME/docs/quality/FUNCTIONAL_QA.md`, and
`$B2D_HOME/docs/quality/PUBLICATION_READINESS.md`.

## Determine the active project

**Never assume the current working directory is a B2D project.** Use this order:

1. An explicit path or slug supplied in the command arguments.
2. The current working directory, only if it contains a valid `project.json` whose
   `schemaVersion`, `projectId`, and `stages` match a B2D workspace.
3. A project path already established earlier in this session.
4. A project inferred from the conversation, only when the user named it unambiguously.

If no project is identified:

- list directories under `$B2D_PROJECTS_ROOT` that contain `project.json`;
- if exactly one exists, offer to continue it;
- if several exist, show them and ask which one;
- if none exist, begin new-project onboarding.

If the user is in an arbitrary directory, say so and ask whether to create a new project or
open an existing one. Do not write B2D files into that directory.

## Operations

Interpret `$ARGUMENTS` as follows:

| Input | Operation |
| --- | --- |
| `/b2d` | Detect project; offer continue, or start onboarding. |
| `/b2d new` | Start a new client project. |
| `/b2d continue` | Continue the identified project at its current stage. |
| `/b2d status` | Report project state without starting stage work. |
| `/b2d research` | Run P2 Business Research, if entry gates are met. |
| `/b2d design` | Run P4 Art Direction, if entry gates are met. Explain that this alias means P4. |
| `/b2d help` | Show operations, paths, and documentation. |
| `/b2d p0` … `/b2d p7` | Run the named stage. |
| `/b2d intake`, `discovery`, `brand`, `art`, `ux`, `design-system`, `build`, `qa` | Stage aliases. |
| a path or slug | Select that project, then ask what to do. |

Stage aliases:

```text
intake         P0
discovery      P1
research       P2
brand          P3
art / design   P4
ux / ia        P5
design-system  P6
build / qa     P7
```

## No-argument behavior

1. Identify the project using the rules above.
2. If found, report its current stage and ask: “Continue this project at Pn?”
3. If not found, begin new-project onboarding.
4. Ask one question at a time.
5. Accept incomplete answers and record unknowns explicitly.
6. Accept uploaded files and images.
7. Never ask the user to write or edit JSON. You write it.
8. Never skip an approval gate.

## New project onboarding

For a new project, **load the `b2d-intake` skill** and follow it. Do not duplicate the P0
interview here. In short:

1. Collect the real business name and confirm a normalized lowercase kebab-case slug.
2. Create the workspace with `scripts/new-client.mjs` under `$B2D_PROJECTS_ROOT`.
3. Run P0 via `b2d-intake`, including asset import and the P0 approval gate.
4. Only after P0 is approved, run P1 via `b2d-discovery`.

Create the workspace only when you have the real client name and a confirmed slug. If the
target already exists, stop and offer to continue it; never overwrite it.

If the user gives incomplete information, create only what is justified. Mark missing facts
`unknown`; never invent them.

## Status

Read, do not guess:

- `$PROJECT/project.json`;
- each `internal/stages/<stage>/v<N>/gate.json`;
- `internal/findings.json` counts and unresolved `openIssues`;
- the current stage section of the contract.

Report:

- client name and workspace path;
- `currentStage`, stage `status`, `currentVersion`, `approvedVersion`;
- the last approved stage and version;
- blockers and open issues;
- the next required approval gate;
- validator result, if run.

Never say a stage is approved unless its approved gate exists and has valid approval fields.

## Running a stage

1. Resolve the stage ID: P0–P7.
2. Confirm every prior stage has an approved gate. If not, stop and report the earliest
   blocker. Do not skip ahead.
3. Confirm the requested stage is the current stage. If the user asks for a later stage,
   refuse and show the next required stage.
4. If an approved stage is being reopened, follow the contract's change-control procedure:
   new version, `revisionOf`, preserve the old approved version, mark downstream
   `needs_review`.
5. Load the stage skill if installed:
   - P0: `b2d-intake`
   - P1: `b2d-discovery`
   - P2: `b2d-research`
   - P3: `b2d-brand-interpretation`
   - P4: `b2d-art-direction`
   - P5: `b2d-ux-architecture`
   - P6: `b2d-design-system`
   - P7: `b2d-visual-qa`
6. If the stage skill is not installed yet, use the corresponding stage section of
   `PIPELINE_CONTRACT.md` as the procedure. Say clearly that the dedicated stage skill is not
   installed, but do not block the user if the contract is sufficient.
7. Create the next unused version directory under
   `internal/stages/<stage>/v<N>/`.
8. Record inputs, produce the required outputs, and append findings to
   `internal/findings.json`.
9. Check traceability using the oversight rules above: every major decision names its evidence,
   client decision, or requirement, and every reference resolves.
10. Write a draft `gate.json` with validation checks and open issues. Record any unresolved
    traceability gap as an open issue; it cannot be approved while blocking.
11. Run:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

12. If validation fails, fix the files and rerun. Do not request approval for a failing gate.
13. Present a compact approval request with the exact stage and version, including any accepted
    exceptions the human must decide. Stop and wait for an explicit human decision.

## Approval rules

- Only a human can approve a gate.
- Never set `approval.approvedBy`, `approval.approvedAt`, or `status: "approved"` on your own.
- Never treat silence, file creation, or positive feedback on a different artifact as approval.
- A gate cannot be approved while a required traceability link is missing, an inference is
  presented as fact, or validation fails.
- On approval, record the approver, timestamp, and notes, then update `project.json`.
- On rejection or requested changes, create a new version; do not edit an approved version.

## Working with the user

- Ask one focused question at a time.
- Accept incomplete answers and keep moving where safe.
- Separate facts, observations, inferences, and unknowns.
- Accept attachments and save them as sources; confirm rights before using assets in
  deliverables.
- Do not ask the user to manually write JSON, edit gates, or manage versions.
- Before sending anything to the client, follow `docs/client-deliverables.md`.
- Stop at the first required approval gate.

## Help output

When asked for help, show:

```text
/b2d                 detect project or start onboarding
/b2d new             create a client project under projects/
/b2d continue        resume the identified project
/b2d status          show stage, versions, blockers, next gate
/b2d research        run P2 Business Research
/b2d design          run P4 Art Direction
/b2d p0 … p7         run a specific stage
/b2d help            this help

Framework: ~/Developer/business-to-design
Projects:  ~/Developer/business-to-design/projects
Contract:  ~/Developer/business-to-design/PIPELINE_CONTRACT.md
```

## Stop conditions

Stop and report instead of improvising when:

- the framework or contract cannot be found;
- no project can be identified and the user has not chosen new/existing;
- a prior stage is not approved;
- a required client fact is missing and cannot be marked `unknown`;
- validation fails after a reasonable fix attempt;
- approval is required;
- the user asks for a stage that has not been earned by the gates;
- an action would expose internal material to the client or invent client information.
