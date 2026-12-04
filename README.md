# Business-to-Design (B2D)

B2D is a modular, file-based AI-assisted workflow for freelance website development. It
starts with the client's actual business, records what is known and unknown, and only then
moves into brand interpretation, art direction, UX, design systems, and implementation.

The framework is operated through [OpenCode](https://opencode.ai) and is designed for real
client production work, not a design experiment.

> **Status: foundation.** The repository structure, contracts, schemas, workspace
> scaffolding, global `/b2d` command, orchestrator, and P0–P7 stage skills exist. The full
> interactive workflow is intentionally not implemented yet.

## Why B2D exists

Most website projects fail before visual design begins: nobody established what the
business actually does, who it serves, what evidence supports its claims, or what the
website must accomplish. B2D forces those questions into an explicit, auditable pipeline.

B2D is built on these rules:

- Modular stages with explicit inputs and outputs.
- File-based project management, not a database or dashboard.
- A human approval gate at every important decision.
- Evidence-based findings with visible confidence.
- No stage skipping and no autonomous multi-agent orchestration.
- No invented client information.
- One independent workspace per client.
- Framework files and client project files never mix.

## Pipeline

| Stage | Name | Core question |
| --- | --- | --- |
| P0 | Intake | What are we doing, for whom, with what materials? |
| P1 | Business discovery | How does the client describe the business and its goals? |
| P2 | Business research | What does independent evidence show about the market and audience? |
| P3 | Brand interpretation | What should the brand mean, and to whom? |
| P4 | Art direction | What should it look, feel, and sound like? |
| P5 | UX and information architecture | How should people understand and navigate the offer? |
| P6 | Design system | What reusable rules turn direction into an interface? |
| P7 | Website development and visual QA | Does the built site meet the approved direction and quality bar? |

Each stage is defined in [`PIPELINE_CONTRACT.md`](PIPELINE_CONTRACT.md).

## Repository layout

```text
B2D/
├── AGENTS.md                     # Rules for AI agents working in this repo
├── PIPELINE_CONTRACT.md          # Canonical P0–P7 contracts and gates
├── README.md
├── opencode.json                 # Minimal OpenCode project configuration
├── .opencode/
│   └── commands/b2d.md           # Versioned source of the /b2d router
├── skills/
│   ├── b2d-orchestrator/         # Global routing skill loaded by /b2d
│   ├── b2d-intake/               # P0 intake procedure
│   ├── b2d-discovery/            # P1 discovery procedure
│   ├── b2d-research/             # P2 business research procedure
│   ├── b2d-brand-interpretation/ # P3 brand interpretation procedure
│   ├── b2d-art-direction/        # P4 art direction procedure
│   ├── b2d-ux-architecture/      # P5 UX and information architecture procedure
│   ├── b2d-design-system/        # P6 design system and asset direction procedure
│   └── b2d-visual-qa/            # P7 development and visual QA procedure
├── projects/                     # Client workspaces (Git-ignored)
├── core/
│   ├── schemas/                  # JSON Schemas (project, findings, gates, profiles, research, strategy, design)
│   └── templates/
│       └── client-workspace/     # Scaffold copied into each client workspace
├── docs/
│   ├── architecture.md
│   ├── architecture/           # External skills and business-to-design traceability
│   ├── audits/                 # Architecture audit and findings
│   ├── quality/                # Content integrity, visual/functional QA, publication readiness
│   ├── client-deliverables.md
│   ├── evidence-policy.md
│   └── workflow.md
├── tests/
│   ├── scenarios/                # Café, restaurant, clinic, incomplete, etc.
│   └── run-scenarios.mjs         # Generates fixtures and validates them
└── scripts/
    ├── asset-add.mjs             # Copies an asset and updates the inventory
    ├── init-project.mjs          # Creates and normalizes a project workspace
    ├── install-global.mjs        # Installs the global command and registers skills
    ├── interview-plan.mjs        # Adaptive P1 question planner
    ├── list-projects.mjs         # Lists projects and their status
    ├── new-client.mjs            # Backward-compatible init-project alias
    ├── project-status.mjs        # Reports stage and missing-artifact status
    ├── lib/                      # Shared filesystem and status helpers
    └── validate.mjs              # Validates workspace JSON and gate consistency
```

Client workspaces live under `projects/`, which is Git-ignored, so the framework never ships
client data. The default is `~/Developer/business-to-design/projects/<slug>`. Override with
`B2D_PROJECTS_ROOT` (or the legacy `B2D_CLIENTS_ROOT`) or `--root`.

## Quick start

Requirements: Node.js 20 or newer, Git, and OpenCode.

```bash
npm install
npm run validate -- --schemas
npm run init-project -- "Acme Studio" --root ./projects
npm run validate -- projects/acme-studio
npm run project-status -- projects/acme-studio
```

Install the global OpenCode integration once:

```bash
npm run install:global
opencode reload
```

This copies the command to `~/.config/opencode/commands/b2d.md` and registers
`~/Developer/business-to-design/skills` in the global config without touching unrelated
settings. Then `/b2d` works from any working directory:

```text
/b2d
```

If the framework checkout is not at `~/Developer/business-to-design`, make that path a symlink
to the checkout, or set `B2D_SKILLS_PATH` to its skills directory before running the installer.

## Client workspace layout

```text
<projects-root>/<slug>/
├── project.json                  # Stage status and workspace paths
├── AGENTS.md                     # Workspace operating rules
├── CHANGELOG.md
├── README.md
├── inputs/                       # Internal intake material
│   ├── client-brief.md           # Written during P0
│   ├── asset-inventory.json      # Written during P0
│   └── assets/                   # Original supplied files, unmodified
├── research/                     # Internal structured research
│   ├── client_profile.json       # Written during P0
│   ├── business_profile.json     # Written during P1
│   ├── discovery-report.md       # Written during P1
│   ├── business_analysis.json    # Written during P2
│   └── research-report.md        # Written during P2
├── strategy/                     # Internal brand strategy
│   ├── brand_interpretation.json # Written during P3
│   └── brand-strategy.md         # Written during P3
├── design/                       # Internal art direction and design system
│   ├── art-direction.json        # Written during P4
│   ├── art-direction-proposal.md # Written during P4
│   ├── design-tokens.json        # Written during P6
│   ├── typography.json           # Written during P6
│   ├── color-palette.json        # Written during P6
│   ├── layout-spec.json          # Written during P6
│   ├── components.json           # Written during P6
│   ├── interaction-spec.json     # Written during P6
│   └── asset-direction.md        # Written during P6
├── experience/                   # Internal UX and IA
│   ├── sitemap.json              # Written during P5
│   ├── user-flows.json           # Written during P5
│   ├── page-structure.json       # Written during P5
│   ├── content-requirements.json # Written during P5
│   └── ux-proposal.md            # Written during P5
├── delivery/                     # Internal P7 QA and handover records
│   ├── content-integrity.json    # Written during P7
│   ├── qa-report.json            # Written during P7
│   ├── qa-report.md              # Written during P7
│   └── handover-report.md        # Written during P7
├── internal/                     # Freelancer-only
│   ├── findings.json             # Structured evidence findings
│   ├── sources/                  # Supplied and captured source material
│   ├── stages/
│   │   ├── P0-intake/v1/         # created when P0 starts
│   │   ├── P1-discovery/v1/      # created when P1 starts
│   │   └── ...                   # P7
│   └── approvals/
├── client/                       # Approved or clearly labelled client-facing docs
│   ├── brief/
│   └── reviews/
├── deliverables/                 # Final website and design-system output
│   ├── design-system/
│   └── website/
└── archive/                      # Preserved historical material
```

Every stage version directory contains its outputs plus a `gate.json` recording the inputs
used, validation results, open issues, and human approval.

## Document map

| Document | Purpose |
| --- | --- |
| [PIPELINE_CONTRACT.md](PIPELINE_CONTRACT.md) | Canonical stage contracts, gates, repeatability, preservation |
| [AGENTS.md](AGENTS.md) | Operating rules for AI agents |
| [docs/architecture.md](docs/architecture.md) | System layers, data flow, OpenCode integration |
| [docs/workflow.md](docs/workflow.md) | Operator playbook for running a client project |
| [docs/evidence-policy.md](docs/evidence-policy.md) | Finding categories, confidence, anti-fabrication rules |
| [docs/client-deliverables.md](docs/client-deliverables.md) | Internal vs client-facing vs final deliverables |
| [docs/testing-report.md](docs/testing-report.md) | Integration and acceptance test results, including failures |
| [docs/known-limitations.md](docs/known-limitations.md) | Current constraints and safe operating guidance |
| [docs/architecture/EXTERNAL_SKILL_INTEGRATION.md](docs/architecture/EXTERNAL_SKILL_INTEGRATION.md) | External specialist skill registry, stage integration, and fallback rules |
| [docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md](docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md) | Required business-to-design traceability chain, stage fields, and cross-file validation |
| [docs/quality/CONTENT_INTEGRITY.md](docs/quality/CONTENT_INTEGRITY.md) | Content status model, usage rules, and publication readiness |
| [docs/quality/VISUAL_QA.md](docs/quality/VISUAL_QA.md) | Real-screenshot visual QA, responsive checks, and issue recording |
| [docs/quality/FUNCTIONAL_QA.md](docs/quality/FUNCTIONAL_QA.md) | Interaction testing, evidence, and honesty rules |
| [docs/quality/PUBLICATION_READINESS.md](docs/quality/PUBLICATION_READINESS.md) | Six separate quality gates and the publication-ready rule |

## Utility scripts

### Create a project

```bash
node scripts/init-project.mjs "Acme Studio" --root ./projects
node scripts/init-project.mjs acme-studio "Acme Studio" \
  --root ./projects \
  --metadata contact=hello@acme.test \
  --description "Website redesign"
```

The slug is normalized to lowercase kebab-case. The command copies the workspace template,
creates all standard directories, writes `project.json`, and initializes every stage as
`not_started` with no approved version. It refuses to overwrite an existing project and removes
only the partial directory it created if initialization fails.

Options:

| Option | Purpose |
| --- | --- |
| `--root <dir>` | Projects root; defaults to `B2D_PROJECTS_ROOT`, `B2D_CLIENTS_ROOT`, or `projects/` |
| `--slug <slug>` | Explicit slug, normalized before use |
| `--name <name>` | Client name when not supplied as the second positional |
| `--metadata key=value` | Add a metadata field; repeatable |
| `--description <text>` | Shorthand for `--metadata description=<text>` |
| `--json` | Print a machine-readable creation result |

`new-client.mjs` remains as a backward-compatible alias.

### Check project status

```bash
node scripts/project-status.mjs projects/acme-studio
node scripts/project-status.mjs projects/acme-studio --json
node scripts/project-status.mjs projects/acme-studio --strict
```

Status reports the current stage, each stage's status and versions, incomplete stages, and
missing required artifacts. `--strict` exits non-zero when any stage is incomplete or any
artifact is missing. Status never changes project data or approves a stage.

### List projects

```bash
node scripts/list-projects.mjs
node scripts/list-projects.mjs --root ./projects --json
```

Lists projects found under the projects root. Projects with invalid manifests are reported
without modifying their files. A missing root is an error; an empty root is not.

### Validate JSON

```bash
# Whole workspace: schemas, references, gates, and stage sequencing
node scripts/validate.mjs projects/acme-studio
node scripts/validate.mjs --all ./projects

# Compile every schema
node scripts/validate.mjs --schemas

# Validate one JSON file against a selected schema
node scripts/validate.mjs --schema project projects/acme-studio/project.json
node scripts/validate.mjs --schema qa-report delivery/qa-report.json

# Infer the schema from a known project artifact path
node scripts/validate.mjs --artifact projects/acme-studio/design/color-palette.json
```

Failures print the file, the schema, and readable instance paths, and exit non-zero. Invalid
JSON and missing files are reported without writing anything.

## Validation

The validator checks:

- `project.json` against the project schema;
- `internal/findings.json` against the finding schema;
- `research/client_profile.json`, `inputs/asset-inventory.json`,
  `research/business_profile.json`, `research/business_analysis.json`,
  `strategy/brand_interpretation.json`, `design/art-direction.json`,
  `experience/sitemap.json`, `experience/user-flows.json`,
  `experience/page-structure.json`, `experience/content-requirements.json`,
  `design/design-tokens.json`, `design/typography.json`, `design/color-palette.json`,
  `design/layout-spec.json`, `design/components.json`, `design/interaction-spec.json`,
  `delivery/content-integrity.json`, and `delivery/qa-report.json` against their schemas when
  present;
- brand, art-direction, UX, and design-system finding references resolve to existing research
  findings;
- page and section references resolve across the experience files;
- design specifications trace to the selected art-direction concept, token file paths exist,
  recorded contrast ratios are recomputed and must pass, and component/interaction references
  resolve;
- content statuses obey publication rules, required content categories have verified public
  content, and unknown items carry no invented value;
- QA reports include 390px, 768px, and 1440px viewports, reference existing pages, provide
  classified issues and responsive checks, point to real PNG screenshots with matching dimensions
  and no duplicates, and do not claim a ready verdict while critical or high issues remain or a
  quality gate fails;
- every `internal/stages/*/v*/gate.json` against the stage-gate schema;
- gate stage/version consistency, approval completeness, output existence, output audience
  placement, and `currentStage` sequencing.

```bash
npm run validate -- <workspace>
npm run validate -- --all <projects-root>
npm run validate -- --schema <name> <json-file>
npm run validate -- --artifact <project-relative-json-file>
npm run test:scripts
npm run test:scenarios
npm test
```

## Scope

This foundation does not include a web dashboard, backend server, database, autonomous agent
orchestration, or a client-facing application inside the framework repository. Those are out of
scope by design.
