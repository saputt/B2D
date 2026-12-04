# AGENTS.md — B2D Operating Rules

This repository is the **B2D framework**. It is not a client project and must not contain
client deliverables or private client research.

Read this file, [`PIPELINE_CONTRACT.md`](PIPELINE_CONTRACT.md), and the relevant document
under [`docs/`](docs) before doing stage work.

## 1. Source of truth

When instructions conflict, use this order:

1. `PIPELINE_CONTRACT.md` for stage requirements, gates, and preservation.
2. `docs/evidence-policy.md` for finding status, confidence, and anti-fabrication rules.
3. `docs/quality/` for content status, visual and functional QA, and publication readiness.
4. `docs/client-deliverables.md` for audience and delivery boundaries.
5. `docs/architecture.md` for repository/workspace structure.
6. `docs/workflow.md` for the operator sequence.
7. This file for agent behavior.

Do not silently reinterpret the contract. If a rule is ambiguous or missing, stop and ask.

## 2. Scope boundaries

Do not add:

- a web dashboard, backend API, database, or queue;
- autonomous multi-agent orchestration;
- hidden background processes;
- a client-facing application inside this framework repository;
- stage skills or workflow implementations beyond the current approved task.

Use OpenCode's native mechanisms: markdown commands, skills, agents, instructions, and
configuration. Prefer files and JSON over new dependencies.

## 3. Non-negotiable behavior

- **Never invent client information.** No fabricated history, testimonials, customers,
  demographics, awards, product details, locations, certifications, or business claims.
- **Never promote an inference to fact.** A finding keeps its recorded `evidenceStatus`
  until reliable evidence or explicit client confirmation changes it.
- **Never skip a stage or gate.** A stage starts only after the previous stage is approved,
  unless an earlier stage is deliberately reopened.
- **Never self-approve.** Human approval is an explicit event recorded in `gate.json`.
- **Never mix audiences.** Internal research and strategy stay in `internal/`, `inputs/`,
  `research/`, `strategy/`, `design/`, `experience/`, or `delivery/`;
  client-facing material goes in `client/`; final artifacts go in `deliverables/`.
- **Never overwrite an approved version.** Create a new version directory, preserve the old
  one untouched, and point `project.json` at the new approved version.
- **Never expose internal notes automatically.** Client-facing documents are curated copies,
  not directory dumps.
- **Never create a client workspace inside the framework source tree.** The only permitted
  location inside the repository is the Git-ignored `projects/` directory; the creator script
  enforces this. Do not work around it.

## 4. Stage gate protocol

Before starting stage `Pn`:

1. Read `project.json` and the prior gate records.
2. Confirm the prior stage is `approved` and its approved version exists.
3. Create `internal/stages/<stage-dir>/v<N>/` using the next unused version.
4. Copy the stage's required inputs into the gate record.
5. Produce outputs and a draft `gate.json`.
6. Run validation.
7. Present the result to the human for review and approval.

A gate may be marked `approved` only when:

- validation passes;
- every required output exists;
- open issues are resolved or explicitly accepted;
- the human approval is recorded with approver and timestamp.

When reopening an approved stage, create a new version with `revisionOf` pointing at the
approved version and leave the approved version and its gate untouched. Immediately mark all
downstream stages `needs_review` in `project.json`; after the replacement is approved, they
must be revalidated or re-approved against the changed output.

## 5. File and audience rules

| Location | May contain | May be shared with client? |
| --- | --- | --- |
| `internal/` | raw research, notes, evidence, drafts, scoring | No, not directly |
| `inputs/` | intake brief, asset inventory, original supplied files | No, not directly |
| `research/` | structured client and business profiles, discovery report | No, not directly |
| `strategy/` | brand interpretation, messaging platform | No, not directly |
| `design/` | art direction, design tokens, typography, colour, layout, components, interactions | No, not directly |
| `experience/` | sitemap, user journeys, page structure, content requirements | No, not directly |
| `delivery/` | P7 content-integrity register, QA report, handover record, screenshot evidence | No, not directly |
| `client/` | curated briefs, summaries, decks, review material | Yes, when approved or marked draft |
| `deliverables/` | production site, assets, tokens, handoff docs | Yes, at delivery |

Do not move files between audiences without review. When creating a client-facing document,
write a new curated file; do not copy internal commentary wholesale.

## 6. Evidence rules

Record every important business finding in `internal/findings.json` using the schema. Each
finding needs:

- a stable ID (`F-001`, `F-002`, ...);
- the stage where it was established;
- a category;
- a single finding statement;
- at least one source with a type and reference;
- evidence status: `verified`, `observed`, `inferred`, or `unknown`;
- confidence: `high`, `medium`, or `low`;
- the design implication;
- whether it may be considered for client-facing material (`clientFacing`);
- the recording timestamp.

When evidence changes, add a new or superseding finding; do not quietly rewrite history to
look more certain. If the client corrects a fact, record the correction and, where needed,
invalidate dependent conclusions.

## 7. Interaction style

- Ask one focused round of questions at a time.
- Separate facts from assumptions in your own summaries.
- State what you do not know.
- Before an irreversible or client-visible action, ask for confirmation.
- When a stage cannot proceed, say why and what input is missing.
- Do not claim a stage is complete because files exist; completeness is defined by the
  contract and the gate.

## 8. Code and file conventions

- Node.js with ES modules; no CommonJS.
- JSON for structured data; Markdown for human-readable documents.
- JSON Schema draft-07; Ajv for validation.
- Keep scripts dependency-light. `ajv` is the only runtime dependency.
- Use lowercase kebab-case for project slugs and skill IDs.
- Use ISO 8601 timestamps.
- Validate after changing schemas, templates, or workspace data:

```bash
npm run validate -- --schemas
npm run validate -- <workspace>
```

## 9. Global OpenCode integration

The canonical framework path is `~/Developer/business-to-design` (override with `B2D_HOME`);
client projects live in `projects/` under it (override with `B2D_PROJECTS_ROOT`). If the
checkout is elsewhere, the canonical path may be a symlink to it.

Global integration is installed with `npm run install:global`, which:

- copies `.opencode/commands/b2d.md` to `~/.config/opencode/commands/b2d.md`;
- registers `~/Developer/business-to-design/skills` in the global OpenCode config;
- preserves unrelated model, provider, agent, plugin, and permission settings;
- does not duplicate an existing skills entry.

The command is a thin entry point. It loads `b2d-orchestrator` from `skills/`; detailed
procedure lives in the skill and the pipeline contract, not in the command file.

## 10. Current foundation status

Implemented: directory structure, contracts, evidence policy, schemas, client workspace
template, `init-project`, `new-client`, `project-status`, `list-projects`, and `validate`
scripts, docs, the global `/b2d` command, the
`b2d-orchestrator` skill, and the P0 `b2d-intake`, P1 `b2d-discovery`, P2 `b2d-research`,
P3 `b2d-brand-interpretation`, P4 `b2d-art-direction`, P5 `b2d-ux-architecture`,
P6 `b2d-design-system`, and P7 `b2d-visual-qa` stage skills with scenario tests.

Not implemented: document templates beyond the workspace scaffold, and the full interactive
workflow. Do not pretend they exist. If asked for missing workflow tooling, confirm scope
before implementing it.
