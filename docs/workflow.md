# B2D Workflow

This is the operator playbook. The normative rules live in
[`PIPELINE_CONTRACT.md`](../PIPELINE_CONTRACT.md); this document explains how to run them in
practice.

## 1. Roles

| Role | Responsibility |
| --- | --- |
| **Freelancer** | Owns the project, evidence quality, files, and internal approval. |
| **Client** | Supplies facts and materials, reviews curated outputs, approves decision gates. |
| **OpenCode agent** | Facilitates the stage, organizes files, records findings, drafts outputs, runs validation. |
| **Human approver** | Explicitly approves each gate; never the agent alone. |

The agent may recommend. It may not approve, invent, or skip.

## 2. One-time setup

```bash
cd ~/Developer/business-to-design   # or your checkout
npm install
npm run validate -- --schemas
npm run install:global
opencode reload
```

The installer copies the global command and registers the global skills directory. Existing
model, provider, agent, plugin, and permission settings are preserved.

Client projects default to `~/Developer/business-to-design/projects`. Override the projects
root with `B2D_PROJECTS_ROOT` or `--root`:

```bash
export B2D_PROJECTS_ROOT="$HOME/Documents/B2D-Clients"
```

Set `B2D_HOME` only if the framework is not at `~/Developer/business-to-design`. See
[`architecture.md`](architecture.md#8-opencode-integration).

## 3. Start a project

1. Confirm the real client name, decision-maker, and project request.
2. Choose a lowercase kebab-case slug.
3. Create the workspace:

```bash
npm run new-client -- acme-studio "Acme Studio"
```

4. Run `/b2d` from any directory and choose the project, or name the slug/path explicitly.

`/b2d new` loads the `b2d-intake` skill for P0. After P0 is approved, `/b2d continue`
loads `b2d-discovery` for P1, `b2d-research` for P2, `b2d-brand-interpretation` for P3,
`b2d-art-direction` for P4, `b2d-ux-architecture` for P5, `b2d-design-system` for P6, and
`b2d-visual-qa` for P7. The skills write structured profiles under `research/`, strategy under
`strategy/`, art direction and design-system specifications under `design/`, UX structure under
`experience/`, intake material under `inputs/`, QA and handover records under `delivery/`, and
the contract's stage records under `internal/stages/`. No stage skill approves its own gate or
starts the next stage.

P2 research records findings in `research/business_analysis.json` and a readable
`research/research-report.md`. It may identify business opportunities and design constraints,
but it must not choose colors, fonts, layouts, or components.

P3 brand interpretation records `strategy/brand_interpretation.json` and
`strategy/brand-strategy.md`, keeping existing identity, client-desired identity, and the B2D
proposal separate. P4 art direction records three distinct concepts in
`design/art-direction.json` and `design/art-direction-proposal.md`, recommends one, and stops
for human selection. P4 defines direction only; exact tokens and component styles remain P6.

P5 UX and IA records `experience/sitemap.json`, `experience/user-flows.json`,
`experience/page-structure.json`, `experience/content-requirements.json`, and
`experience/ux-proposal.md`. It defines page purposes, journeys, conversion points, content
requirements, and scope, but not visual styling or components.

P6 design system records `design/design-tokens.json`, `design/typography.json`,
`design/color-palette.json`, `design/layout-spec.json`, `design/components.json`,
`design/interaction-spec.json`, and `design/asset-direction.md`. It converts the approved art
direction and IA into implementable tokens, components, interaction rules, and asset briefs. It
does not implement the website; that remains P7.

P7 development and visual QA works in the client's existing website repository, implements the
approved pages and system, and inspects rendered output at 390px, 768px, and 1440px. It records
content verification in `delivery/content-integrity.json`, the structured QA verdict in
`delivery/qa-report.json`, readable QA and handover reports in `delivery/`, build and launch
records in `internal/stages/P7-build-qa/v<N>/`, and the production site in
`deliverables/website/`. Content approval, design approval, visual QA, functional QA,
accessibility review, and publication readiness are recorded as six separate gates. It does not
declare completion before human approval.

The workspace starts at P0 with empty stage directories and no approved gate. Create the
stage's `v1/` directory when the stage starts, not before.

## 4. The stage loop

For each stage `Pn`:

### Step 1 — Check entry

- Previous stage is `approved` in `project.json`.
- The approved version directory exists.
- Required inputs from the contract are present or explicitly accepted as missing.
- No downstream stage has started.

If entry conditions fail, stop and fix the earlier stage. Do not "catch up" by skipping.

### Step 2 — Open a version

Use the next unused version directory:

```text
internal/stages/P1-discovery/v2/
```

Create a draft `gate.json` listing inputs and intended outputs. If the previous version was
approved, use `revisionOf` to point to it.

### Step 3 — Gather inputs

- Ask one focused round of questions at a time.
- Accept uploaded files and images into `internal/sources/`.
- Record provenance in `source-inventory.md` and `findings.json`.
- For interviews, keep the client's wording where it matters.
- Never fill a gap with an assumption.

### Step 4 — Process and produce

- Follow the stage responsibilities in the contract.
- Write internal outputs first.
- Record every important business finding in `internal/findings.json`.
- Draft the curated client-facing version separately; do not copy internal commentary.
- Keep unresolved questions visible in `open-questions.md`.

### Step 5 — Validate

Run:

```bash
npm run validate -- <workspace>
```

Then complete the stage-specific human checks from the contract. The CLI checks structure, not
judgement.

### Step 6 — Review

- Present the curated output to the client where required.
- Separate facts, observations, inferences, and unknowns.
- Ask for explicit corrections and decisions.
- Record feedback; do not silently rewrite approved history.

### Step 7 — Approve the gate

Only after validation and explicit human approval:

- Set `gate.status` to `approved`.
- Set `validation.passed`, `validatedAt`, `validatedBy`.
- Set `approval.approvedBy`, `approvedAt`, and notes.
- Update `project.json`: stage `status: approved`, `approvedVersion`, `currentStage`.
- Append a line to the workspace `CHANGELOG.md`.

Approval must be for the exact version. Any later edit requires a new version.

### Step 8 — Advance

Only then start the next stage. The contract's next-stage section lists the exact dependencies.

## 5. Stage quick reference

| Stage | Ask the client | Produce | Client gate |
| --- | --- | --- | --- |
| P0 Intake | Who are you, what do you need, what can you provide, who decides? | Intake brief, source inventory, open questions, intake confirmation | Confirm facts and scope |
| P1 Discovery | How does the business work, who buys, why, what proof exists? | Discovery notes, business context, discovery summary | Correct and confirm summary |
| P2 Research | May we research the market and competitors? | Research plan/log, competitor analysis, audience insights, summary | Review facts and research summary |
| P3 Brand | What should the brand mean and never claim? | Brand platform, messaging, brand summary | Approve brand platform |
| P4 Art direction | Which direction fits the brand and audience? | Directions, references, concept boards, presentation | Select direction |
| P5 UX/IA | What must each page accomplish and in what order? | Sitemap, journeys, content inventory, wireframes, UX summary | Approve sitemap and flows |
| P6 Design system | What reusable rules will govern the interface? | Tokens, components, usage docs, client summary | Approve core system |
| P7 Build/QA | Is the built site acceptable and ready to launch? | Site, design system delivery, QA report, checklist, handoff | Accept and authorize launch/handoff |

## 6. Recording an approval

A minimal approved gate looks like this:

```json
{
  "schemaVersion": "1.0.0",
  "stage": "P1",
  "version": 1,
  "revisionOf": null,
  "status": "approved",
  "inputs": [
    { "path": "internal/stages/P0-intake/v1/engagement.md", "kind": "stage_output" },
    { "path": "internal/sources/discovery-interview.md", "kind": "client_input" }
  ],
  "outputs": [
    { "path": "client/brief/discovery-summary.md", "audience": "client" },
    { "path": "internal/stages/P1-discovery/v1/discovery-notes.md", "audience": "internal" },
    { "path": "internal/findings.json", "audience": "internal" }
  ],
  "validation": {
    "passed": true,
    "validatedAt": "2026-12-03T10:00:00.000Z",
    "validatedBy": "freelancer",
    "checks": [
      { "id": "schema", "status": "pass" },
      { "id": "client-confirmation", "status": "pass" },
      { "id": "no-invented-facts", "status": "pass" }
    ]
  },
  "approval": {
    "required": true,
    "approvedBy": "Client Name",
    "approvedAt": "2026-12-03T10:05:00.000Z",
    "notes": "Client corrected the founding year and confirmed the summary."
  },
  "openIssues": [],
  "nextStage": "P2"
}
```

Keep the actual approval message in `internal/approvals/` when available.

## 7. Handling corrections and revisions

### Client corrects a fact

1. Add a new finding that supersedes the old one; do not silently edit away history.
2. Update affected stage outputs in the current draft or new version.
3. If an approved stage is affected, reopen it with a new version.
4. Mark downstream stages `needs_review`.

### Reopening an approved stage

1. Create `v<N+1>` with `revisionOf` set to the approved version.
2. Explain the trigger in the gate and `CHANGELOG.md`.
3. Preserve the approved version untouched; it remains the last known-good record.
4. Immediately mark every downstream stage `needs_review` in `project.json`.
5. After the new version is approved, update `project.json` with the new `approvedVersion`.
6. Revalidate every downstream stage:
   - no output change → record a revalidation note and restore `approved`;
   - output change → new version and new approval.

### Abandoning a draft

Set the draft gate to `superseded` and create a newer version. Never delete an approved
version.

## 8. Handling blockers

When the stage cannot proceed:

1. Set `project.json` stage status to `blocked`.
2. Put the missing input and owner in `gate.openIssues`.
3. Tell the user exactly what is needed.
4. Keep partial work as a draft.
5. Do not advance, invent, or mark the gate approved.

Common blockers:

- client cannot confirm scope;
- required content does not exist;
- access to analytics or accounts is missing;
- a claim cannot be supported;
- licensed assets are unavailable;
- accessibility or performance target cannot be met.

## 9. Working with uploads and images

- Store originals in `internal/sources/` with descriptive names.
- Record who supplied them, when, and any usage restrictions.
- Never assume an image is licensed for production.
- Extract business information into findings; do not treat a screenshot as proof of an
  unsupported claim.
- Before using an asset in `deliverables/`, confirm rights and final approval.

## 10. Audience discipline

Before sending anything to a client, check:

- Is it in `client/` or `deliverables/`?
- Does it contain internal speculation, scoring, or unresolved notes?
- Is every factual claim evidenced or labelled as an assumption?
- Is it marked **DRAFT** if not approved?
- Does it avoid exposing another client's data?

If unsure, keep it internal.

## 11. Project closeout

At the end of P7:

- Confirm the final gate is approved and the client accepted delivery.
- Confirm all six quality gates passed, or that every accepted exception is recorded with an
  approver and reason.
- Verify `deliverables/` is self-contained.
- Ensure `handoff.md` explains ownership, credentials transfer, and maintenance boundaries.
- Keep `internal/` for audit; do not deliver it.
- Archive superseded material.
- Record the final version in `project.json` and `CHANGELOG.md`.

## 12. Command reference

```bash
# Validate schemas only
npm run validate -- --schemas

# Validate one JSON artifact against its schema
npm run validate -- --artifact projects/acme-studio/design/color-palette.json

# Create a workspace
npm run init-project -- "Acme Studio" --root ./projects

# Report stage status and missing artifacts
npm run project-status -- projects/acme-studio

# List projects without modifying them
npm run list-projects -- --root ./projects

# Import a supplied asset and record it in the inventory
node scripts/asset-add.mjs projects/acme-studio ./logo.png \
  --category logo --description "Primary logo" --inspected --method image

# Ask for the next adaptive discovery question
node scripts/interview-plan.mjs --category cafe \
  --known business_model,products_services

# Run the utility script tests and P0–P7 scenario tests
npm run test:scripts
npm run test:scenarios

# Reinstall the global command and skills registration
npm run install:global
```

In OpenCode, from any working directory:

```text
/b2d
/b2d new
/b2d status
/b2d continue
/b2d research
/b2d design
/b2d help
```

`/b2d research` means P2 Business Research and `/b2d design` means P4 Art Direction. Explicit
stage forms (`/b2d p0` … `/b2d p7`) and stage aliases are also accepted. The router interprets
arguments; it does not bypass the contracts.
