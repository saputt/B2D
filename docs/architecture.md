# B2D Architecture

## 1. Purpose and constraints

B2D is a framework for running evidence-driven website projects. It must be usable in real
freelance work through OpenCode, while keeping the framework reusable across clients.

Architectural constraints:

- Node.js and ES modules.
- JSON for structured state; Markdown for human-readable documents.
- JSON Schema draft-07 validated with Ajv.
- Git for version control.
- OpenCode commands, skills, and instructions for the agent interface.
- No dashboard, backend server, database, queue, or autonomous agent swarm.

## 2. Three layers

```text
┌─────────────────────────────────────────────────────────────┐
│ OpenCode interface                                          │
│ /b2d command · future stage skills · AGENTS.md · config     │
└───────────────────────────┬─────────────────────────────────┘
                            │ reads rules, runs scripts
┌───────────────────────────▼─────────────────────────────────┐
│ B2D framework repository                                    │
│ contracts · schemas · templates · docs · scripts            │
│ reusable, contains no client data                           │
└───────────────────────────┬─────────────────────────────────┘
                            │ creates / validates
┌───────────────────────────▼─────────────────────────────────┐
│ Client workspace (one per client, under projects/)          │
│ project.json · findings · stage outputs · client · final    │
└─────────────────────────────────────────────────────────────┘
```

### Layer 1: OpenCode interface

- `.opencode/commands/b2d.md` is the versioned source of the thin router invoked as `/b2d`.
- `skills/` holds reusable skills: `b2d-orchestrator`, `b2d-intake` (P0),
  `b2d-discovery` (P1), `b2d-research` (P2), `b2d-brand-interpretation` (P3),
  `b2d-art-direction` (P4), `b2d-ux-architecture` (P5), `b2d-design-system` (P6), and
  `b2d-visual-qa` (P7).
- `scripts/install-global.mjs` copies the command to `~/.config/opencode/commands/b2d.md`
  and registers `~/Developer/business-to-design/skills` in the global config.
- `AGENTS.md` is auto-discovered project instruction.
- `opencode.json` is intentionally minimal; skills are registered globally, not twice.
- External specialist skills (`ui-ux-pro-max`, `frontend-design`, `web-design-guidelines`) are
  integrated at P4–P7 as advisors. They never own a stage or approve a gate. See
  [`docs/architecture/EXTERNAL_SKILL_INTEGRATION.md`](architecture/EXTERNAL_SKILL_INTEGRATION.md).
- Every major design decision must be traceable from business evidence through implementation.
  See [`docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`](architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md).
- No custom agent or plugin is required for the foundation.

### Layer 2: Framework repository

- `PIPELINE_CONTRACT.md` — normative stage behavior.
- `core/schemas/` — machine-checkable contracts.
- `core/templates/client-workspace/` — scaffold copied per client.
- `scripts/` — workspace creation and validation.
- `docs/` — operating, evidence, architecture, and delivery guidance.

Framework files are versioned together and reused. They never contain a specific client's
private data.

### Layer 3: Client workspace

One directory per client, created under the projects root:

```text
<projects-root>/<slug>/
├── project.json
├── inputs/          # intake brief, asset inventory, original supplied files
├── research/        # structured client and business profiles, discovery report
├── strategy/        # brand interpretation and messaging platform
├── design/          # art direction plus P6 design-system specifications
├── experience/      # sitemap, user journeys, page structure, content requirements
├── delivery/        # P7 QA report, handover record, screenshot evidence
├── internal/        # private working material
├── client/          # curated client-facing material
├── deliverables/    # final website and design system
├── archive/
└── CHANGELOG.md
```

The default projects root is `~/Developer/business-to-design/projects`, which is inside the
canonical framework path but excluded from Git. This separation is the primary safety boundary:
the framework can be shared or globally installed without leaking client material.

## 3. Directory responsibilities

| Path | Responsibility | Mutable? |
| --- | --- | --- |
| `PIPELINE_CONTRACT.md` | Stage contracts and gates | Rarely, versioned |
| `AGENTS.md` | Agent operating rules | Rarely, versioned |
| `core/schemas/` | JSON contracts | Versioned |
| `core/templates/` | Workspace scaffold | Versioned |
| `scripts/` | Creation and validation | Versioned |
| `docs/` | Human guidance | Versioned |
| `.opencode/commands/` | Source of the slash-command router | Versioned |
| `skills/` | Reusable global skills (orchestrator, P0–P7) | Versioned |
| `projects/` | Local client workspaces, Git-ignored | Per project |
| Client `inputs/` | Intake brief, asset inventory, original files | Per project |
| Client `research/` | Structured client and business profiles | Per project |
| Client `strategy/` | Brand interpretation and messaging platform | Per project |
| Client `design/` | Art direction and P6 design-system specifications | Per project |
| Client `experience/` | Sitemap, journeys, page structure, content requirements | Per project |
| Client `delivery/` | P7 content-integrity register, QA report, handover record, screenshots | Per project |
| Client `internal/` | Private research and drafts | Per project |
| Client `client/` | Curated client documents | Per project |
| Client `deliverables/` | Final output | Per release |

## 4. Data model

### `project.json`

The root manifest. It records project identity, stage status, current and approved versions,
and workspace paths. It is a navigation aid and state mirror, not the authoritative approval
record.

Key stage states:

```text
not_started → in_progress → in_review → approved
                    │            │
                    ├─ blocked   └─ rejected (revise)
                    └─ needs_review (upstream changed)
```

### `internal/findings.json`

The evidence register. Each finding carries a category, statement, sources, evidence status,
confidence, design implication, client-facing permission, stage, and timestamp. This is what
prevents design decisions from becoming detached from evidence.

### `internal/stages/<stage>/v<N>/gate.json`

The authoritative gate record for a stage version. It lists inputs, outputs, validation
results, approval, open issues, and the next stage. It must validate against
`core/schemas/stage-gate.schema.json`.

### Stage output Markdown

Human-readable deliverables for each stage. Internal outputs stay internal; curated client
copies are written separately into `client/`.

## 5. Stage flow and state transitions

```text
P0 intake
  └─ gate approved + client scope confirmation
P1 discovery
  └─ gate approved + client discovery confirmation
P2 research
  └─ gate approved + client factual review
P3 brand
  └─ gate approved + client brand approval
P4 art direction
  └─ gate approved + client direction selection
P5 UX/IA
  └─ gate approved + client IA approval
P6 design system
  └─ gate approved + client system approval
P7 build and QA
  └─ gate approved + client launch/handoff acceptance
```

A new stage version never mutates an approved one. When an upstream output changes, downstream
stages become `needs_review` and must be revalidated or re-approved.

## 6. Workspace creation and path resolution

`scripts/new-client.mjs`:

1. Requires a real client name and kebab-case slug.
2. Resolves the projects root from `--root`, then `B2D_CLIENTS_ROOT`, then `projects/` inside
   the framework repository.
3. Refuses to create a workspace anywhere in the framework source tree except `projects/`.
4. Copies the template and replaces identity placeholders.
5. Creates the eight stage directories without a version; the first `v1/` is created when a
   stage actually starts.

Client workspaces may be separate Git repositories. The framework's `.gitignore` ignores
`/projects/*` (except `.gitkeep`) and keeps `/clients/` and `/b2d-clients/` as an alternate-root
safety net.

## 7. Validation architecture

`scripts/validate.mjs` combines schema and cross-file checks:

- Schema validation: `project.json`, `findings.json`, every `gate.json`,
  `research/client_profile.json`, `inputs/asset-inventory.json`,
  `research/business_profile.json`, `research/business_analysis.json`,
  `strategy/brand_interpretation.json`, `design/art-direction.json`,
  `experience/sitemap.json`, `experience/user-flows.json`,
  `experience/page-structure.json`, `experience/content-requirements.json`,
  `design/design-tokens.json`, `design/typography.json`, `design/color-palette.json`,
  `design/layout-spec.json`, `design/components.json`, `design/interaction-spec.json`, and
  `delivery/qa-report.json`, and `delivery/content-integrity.json`.
- Referential checks: findings `projectId` matches project; gate stage/version matches path;
  research finding references resolve; page and section references resolve across experience
  files; design files trace to the selected concept; token paths, contrast ratios, component
  page usage, and interaction references resolve; QA viewports, pages, and screenshot evidence
  resolve; content-integrity items reference known pages and required categories; and ready
  verdicts do not hide blocking issues.
- Quality checks: content statuses obey publication rules, screenshot PNG dimensions match the
  record and are not duplicated placeholders, issues are classified, responsive checks are
  complete, functional tests cover navigation and CTA, and the six quality gates are consistent
  with the evidence. See `docs/quality/`.
- Approval checks: approved gates must have passed validation and approval fields.
- Output checks: declared outputs exist, do not escape the workspace, and match their audience
  directory.
- Manifest checks: `approvedVersion` and `currentVersion` align with actual directories.

The validator does not judge research quality, design taste, or whether a recorded verification is
honest. Those remain human gates.

## 8. OpenCode integration

### Canonical locations

```text
Framework  ~/Developer/business-to-design      (or $B2D_HOME)
Projects   ~/Developer/business-to-design/projects (or $B2D_PROJECTS_ROOT)
Command    ~/.config/opencode/commands/b2d.md
Skills     ~/Developer/business-to-design/skills
```

If the checkout lives elsewhere, make `~/Developer/business-to-design` point at it. On this
machine it is a symlink to `/home/sauki/Documents/PROJECT/B2D`.

### Global setup

`npm run install:global` runs `scripts/install-global.mjs`, which is idempotent:

1. Copies `.opencode/commands/b2d.md` to `~/.config/opencode/commands/b2d.md`.
2. Reads `~/.config/opencode/opencode.json`, preserving model, providers, agents, plugins,
   permissions, and unrelated keys.
3. Appends `~/Developer/business-to-design/skills` to `skills` only if it is absent.
4. Writes the merged config back in one place.

Run `opencode reload` after installing or editing the command/skill.

### Discovery

OpenCode exposes discovery through `/api/command` and `/api/skill`. Query a location with the
documented deep-object parameter:

```bash
opencode api get '/api/command?location%5Bdirectory%5D=%2Ftmp'
opencode api get '/api/skill?location%5Bdirectory%5D=%2Ftmp'
```

The first query for a new location can return the pre-load snapshot; repeat the query once the
location is initialized. Discovery from `/tmp`, the repository, and `projects/` includes `b2d`
and `b2d-orchestrator`.

### Local vs global

Project-level `.opencode` discovery walks ancestors. Client workspaces are separate locations,
so global registration is what makes `/b2d` available from any working directory. Skills are
registered once, globally; the project `opencode.json` does not duplicate them.

Design constraints for future skills:

- Use unique lowercase kebab-case IDs prefixed with `b2d-`.
- Keep each skill self-contained in its own directory with `SKILL.md`.
- Reference framework docs through `B2D_HOME`; do not hardcode a user's absolute path.
- Never embed client data in a skill.
- Stop at approval gates; do not auto-approve.

### Why not use a project-local `.opencode` symlink in every client workspace?

A symlink would work, but it couples each client workspace to the framework's location and
makes the boundary less obvious. Global command/skill registration plus `B2D_HOME` is simpler
and keeps client workspaces portable.

## 9. Extension points

Future work should add:

- Stage document templates under `core/templates/stages/`.
- A stage-version helper that creates `v<N>/gate.json` safely.
- A client-facing redaction checklist generator.
- Optional reference assets, not a web application.

These extend the file-based model. They must not introduce a server, database, or autonomous
orchestration layer.

## 10. Security and privacy

- Client workspaces are private by default; only `client/` and `deliverables/` are shareable.
- Never commit `.env`, API keys, credentials, or client secrets to the framework.
- The validator refuses output paths that escape a workspace.
- Client files remain in the client workspace; skills and framework files contain no client
  data.
- Deleting client data requires an explicit client or legal decision; archive before deletion.

## 11. Trade-offs

| Decision | Benefit | Cost |
| --- | --- | --- |
| Markdown + JSON files | Portable, diffable, AI-readable | No query UI or relational integrity |
| Immutable stage versions | Auditable history | Duplicate files across revisions |
| Human approval gates | Prevents autonomous drift | Slower, requires client availability |
| Separate workspace root | Strong client isolation | Two directories to manage |
| Ajv-only dependency | Minimal footprint | Hand-written scripts instead of a framework |

The trade-offs are intentional for a small freelance operation that values auditability over
throughput.
