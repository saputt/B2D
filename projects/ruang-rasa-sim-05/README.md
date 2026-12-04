# Client Workspace — Ruang Rasa

This workspace is managed with the [Business-to-Design (B2D)](/home/sauki/Documents/PROJECT/B2D) framework. It is independent of the framework repository and contains client-confidential material.

## Start here

1. Read `AGENTS.md`.
2. Read `project.json` to find `currentStage` and stage versions.
3. Read the current stage section of `/home/sauki/Documents/PROJECT/B2D/PIPELINE_CONTRACT.md`.
4. Continue from the first incomplete stage. Do not skip gates.

## Layout

| Path | Purpose | Sharing |
| --- | --- | --- |
| `client/` | Approved client-facing briefs and review documents | Client-safe after approval |
| `inputs/` | Intake brief, asset inventory, original supplied files | Internal only |
| `research/` | Structured client and business profiles, discovery report | Internal only |
| `strategy/` | Brand interpretation and messaging platform | Internal only |
| `design/` | Art direction and P6 design system specifications | Internal only |
| `experience/` | Sitemap, user flows, page structure, content requirements | Internal only |
| `delivery/` | P7 content-integrity register, QA report, and handover records | Internal only |
| `internal/` | Evidence, notes, stage work, gates | Private by default |
| `deliverables/` | Design system and website outputs | Final deliverables |
| `archive/` | Retired historical material, preserved for audit | Internal record |

Every stage version lives in `internal/stages/<stage>/v<N>/` and contains its outputs plus `gate.json`. The gate records the inputs used, validation results, open issues, and the human approval.

## Workspace rules

- `project.json` is the source of truth for stage status and versions.
- `internal/findings.json` is the evidence register.
- A stage is complete only when its gate is approved by a human.
- Internal notes are never sent to the client automatically.
- Missing business facts are recorded as `unknown`; they are never invented.
- Client feedback goes in `client/reviews/`; internal scoring and raw evidence stay in `internal/`.

## Validation

From the framework repository:

```sh
npm run validate -- "/path/to/this/workspace"
```

The validator checks schemas, required folders, stage versions, gate approval completeness, output placement, and evidence IDs.
