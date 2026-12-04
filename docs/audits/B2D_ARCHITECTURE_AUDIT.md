# B2D Architecture Audit

**Audit type:** inspection-only architecture review  
**Repository:** `/home/sauki/Documents/PROJECT/B2D`  
**Canonical path:** `~/Developer/business-to-design` → `/home/sauki/Documents/PROJECT/B2D`  
**Commit audited:** `9c4f96a`  
**Date:** 2026-12-03  
**Runtime verified:** Node.js v22.23.5, npm 10.9.9, OpenCode v2.3.0  
**Audit scope:** repository structure, OpenCode integration, P0–P7 workflow, quality controls, scripts, schemas, templates  
**Change policy:** no existing file was modified, deleted, renamed, or moved. This report is the only new artifact.

---

## Status labels

| Label | Meaning |
| --- | --- |
| **WORKING** | Implemented and verified against the actual files or runtime. |
| **PARTIALLY WORKING** | Implemented, but with a verified gap, limited coverage, or a contract mismatch. |
| **MISSING** | Required by the documented architecture or pipeline but not present. |
| **INCONSISTENT** | Two authoritative sources disagree, or documentation and implementation disagree. |
| **UNKNOWN** | Cannot be determined from the repository or available runtime evidence. |

---

## 1. Executive summary

B2D is a **coherent, file-based, evidence-oriented workflow** with a clear P0–P7 contract, nine
discoverable skills, a working global `/b2d` command, usable project-creation and asset-import
scripts, twenty JSON Schemas, a client workspace scaffold, and an automated scenario suite.

The architecture is real, not aspirational. The orchestrator, stage skills, schemas, scripts, and
workspace template are connected, and a complete synthetic café workspace can be created,
validated, and inspected end to end.

However, the framework is **not yet gate-safe**. The most important control in the entire design —
the approval gate — is enforced by prose in the skills but only partially by the validator. The
validator currently accepts states the pipeline contract explicitly forbids, including approved
downstream stages under a rejected upstream stage, approved gates with unresolved blocking issues,
approved gates with failing validation checks, and approved stages after a skipped gate.

**Overall verdict: PARTIALLY WORKING.**

| Area | Status | Summary |
| --- | --- | --- |
| Repository structure | **WORKING** | Actual layout is coherent and Git-isolated, with minor missing root artifacts. |
| OpenCode integration | **WORKING** | `/b2d` and all nine B2D skills are globally discoverable; no duplicate definitions. |
| P0–P7 contracts | **WORKING** | Every stage has inputs, outputs, validation, approval, failure handling, and dependencies. |
| Skill procedures | **PARTIALLY WORKING** | Substantive and clear; some contract/output mismatches and unenforced gates. |
| Workflow dependency model | **PARTIALLY WORKING** | Artifact chain is defined; the validator does not enforce the full chain. |
| Quality controls | **PARTIALLY WORKING** | Strong structural checks; semantic, visual, and gate controls are incomplete. |
| Scripts | **WORKING** | All shipped scripts run; no broken entry points found. |
| Schemas | **PARTIALLY WORKING** | Schemas compile and validate structured data; some contract rules are not expressible or not enforced. |
| Templates | **PARTIALLY WORKING** | Workspace scaffold exists; stage-document templates are missing. |
| Documentation accuracy | **INCONSISTENT** | Several documents still describe an older path and creator script. |
| Gate integrity | **PARTIALLY WORKING** | Approval fields are checked, but illegal approval states pass. |
| Test credibility | **PARTIALLY WORKING** | Scenarios pass, but some fixtures are synthetic or semantically incomplete. |

### What must be preserved

- The **file-based architecture**: no database, service, queue, or hidden state.
- The **stage contract model** in `PIPELINE_CONTRACT.md`.
- The **evidence status model** (`verified`, `observed`, `inferred`, `unknown`) and finding registry.
- **Audience separation** between `internal/`, `client/`, and `deliverables/`.
- The **thin `/b2d` command** and the **orchestrator → stage skill** dispatch model.
- **Version preservation** and `revisionOf` mechanics.
- The **workspace isolation guard** in `scripts/init-project.mjs` and `scripts/lib/workspace.mjs`.
- The **validator’s existing structural checks** (schemas, references, contrast, audience paths).

### What must be upgraded first

1. Gate integrity in `scripts/validate.mjs`.
2. Contract-aware required-output validation.
3. Manifest/gate reconciliation as an error, not a warning.
4. Regression tests for illegal approval states.
5. Screenshot and visual-QA evidence credibility.
6. Documentation drift and schema/contract alignment.

---

## 2. Actual repository architecture

### 2.1 Verified repository tree

Only material paths are shown; `.git/` and `node_modules/` are omitted.

```text
B2D/
├── AGENTS.md
├── README.md
├── PIPELINE_CONTRACT.md
├── package.json
├── package-lock.json
├── opencode.json
├── .gitignore
├── .opencode/
│   └── commands/
│       └── b2d.md
├── skills/
│   ├── b2d-orchestrator/SKILL.md
│   ├── b2d-intake/SKILL.md
│   ├── b2d-discovery/SKILL.md
│   ├── b2d-research/SKILL.md
│   ├── b2d-brand-interpretation/SKILL.md
│   ├── b2d-art-direction/SKILL.md
│   ├── b2d-ux-architecture/SKILL.md
│   ├── b2d-design-system/SKILL.md
│   └── b2d-visual-qa/SKILL.md
├── core/
│   ├── schemas/                 # 20 *.schema.json files
│   └── templates/
│       └── client-workspace/    # scaffold copied per project
├── scripts/
│   ├── asset-add.mjs
│   ├── init-project.mjs
│   ├── install-global.mjs
│   ├── interview-plan.mjs
│   ├── list-projects.mjs
│   ├── new-client.mjs
│   ├── project-status.mjs
│   ├── validate.mjs
│   └── lib/
│       ├── project-status.mjs
│       └── workspace.mjs
├── docs/
│   ├── architecture.md
│   ├── client-deliverables.md
│   ├── evidence-policy.md
│   ├── workflow.md
│   ├── testing-report.md
│   └── known-limitations.md
├── tests/
│   ├── README.md
│   ├── run-scripts.mjs
│   ├── run-scenarios.mjs
│   └── scenarios/
│       ├── cafe.json
│       ├── clinic.json
│       ├── incomplete-information.json
│       ├── instagram-only.json
│       ├── no-logo.json
│       └── restaurant.json
└── projects/                    # Git-ignored client workspaces
```

### 2.2 Component purpose and status

| Component | Purpose | Status | Evidence |
| --- | --- | --- | --- |
| `AGENTS.md` | Operating rules, source-of-truth order, audience rules, gate protocol | **WORKING** | Rules are explicit; implementation status section is broadly accurate. |
| `PIPELINE_CONTRACT.md` | Normative P0–P7 contracts and gate semantics | **WORKING** | 938 lines; complete stage contracts, dependency summary, failure protocol. |
| `README.md` | Human entry point, layout, quick start, validation | **PARTIALLY WORKING** | Accurate for scripts, but links and layout do not mention root audit docs initially added later. |
| `CHANGELOG.md` (repository root) | Framework change history implied by audit scope | **MISSING** | No root `CHANGELOG.md`; only `core/templates/client-workspace/CHANGELOG.md` exists. |
| `commands/` (root) | Audit scope names `commands/` | **INCONSISTENT** | Actual command source is `.opencode/commands/b2d.md`, not root `commands/`. README correctly uses `.opencode/`. |
| `schemas/` (root) | Audit scope names `schemas/` | **INCONSISTENT** | Actual schemas are under `core/schemas/`. README and contract use `core/schemas/`. |
| `templates/` (root) | Audit scope names `templates/` | **INCONSISTENT** | Actual templates are under `core/templates/`. |
| `skills/` | Nine reusable skill procedures | **WORKING** | All nine present, each with frontmatter, procedure, outputs, validation, approval, failure handling. |
| `core/schemas/` | Machine-checkable JSON contracts | **PARTIALLY WORKING** | 20 schemas compile; coverage gaps for gate semantics, CTA targets, screenshots. |
| `core/templates/client-workspace/` | Client workspace scaffold | **PARTIALLY WORKING** | Directories, READMEs, `project.json`, `findings.json`, client `CHANGELOG.md`; no stage document templates. |
| `scripts/` | Project lifecycle, assets, status, validation, global install | **WORKING** | All entry points execute; tests cover creation, duplicates, status, schemas, listing, errors. |
| `docs/` | Human guidance | **PARTIALLY WORKING** | Strong content; `architecture.md` and `workflow.md` contain path/creator drift. |
| `tests/` | Utility and scenario regression suite | **PARTIALLY WORKING** | Six scenarios pass; semantic and gate-integrity coverage is incomplete. |
| `projects/` | Isolated client workspaces | **WORKING** | Git-ignored by `.gitignore`; creator refuses paths inside the framework tree. |
| `.opencode/commands/b2d.md` | Versioned `/b2d` router | **WORKING** | 36 lines; loads orchestrator, does not duplicate stage procedure. |
| `opencode.json` (repo) | Project-local OpenCode config | **WORKING** | Minimal; does not duplicate global skill registration. |
| `package.json` | Scripts and dependency contract | **WORKING** | `ajv` only runtime dependency; Node `>=18`; test and validate scripts exist. |

### 2.3 Workspace template

`core/templates/client-workspace/` contains:

- `project.json` and `internal/findings.json`;
- README placeholders for every audience directory;
- eight stage directories under `internal/stages/` (`P0-intake` … `P7-build-qa`);
- `client/brief/`, `client/reviews/`, `deliverables/design-system/`, `deliverables/website/`;
- `inputs/assets/`, `internal/approvals/`, `internal/sources/`, `archive/`;
- `CHANGELOG.md`, `AGENTS.md`, and a workspace `README.md`.

**Gap:** the scaffold provides directories and READMEs, not full stage-document templates. Each
skill describes expected output sections, so the agent must generate them. This is consistent with
`docs/known-limitations.md` §3.5, but it means “template” support is **PARTIALLY WORKING**.

### 2.4 Isolation and Git behavior

- `.gitignore` excludes `node_modules/`, `projects/*`, `/clients/`, `/b2d-clients/`, `*.local.json`,
  and `.env` files. Verified.
- `scripts/init-project.mjs` delegates to `createProject()` in `scripts/lib/workspace.mjs`, which
  refuses a target inside the framework source tree. Verified by attempting
  `--root docs/tmp-client`, which returned:
  `Refusing to create a client workspace inside the framework source tree`.
- The canonical path is a symlink; the real checkout is
  `/home/sauki/Documents/PROJECT/B2D`. This works, but it means path identity depends on the
  symlink when commands and skills resolve `~/Developer/business-to-design`.

**Status: WORKING**, with a documented operational dependency on the symlink.

---

## 3. OpenCode integration analysis

### 3.1 Verified configuration

| Question | Finding | Status |
| --- | --- | --- |
| Where is the global OpenCode config? | `~/.config/opencode/opencode.json` | **WORKING** |
| Is the B2D skills directory registered? | Yes: `"skills": ["~/Developer/business-to-design/skills"]` | **WORKING** |
| Is the `/b2d` command registered? | Yes: `~/.config/opencode/commands/b2d.md` | **WORKING** |
| Does the installed command match the source? | `diff -u .opencode/commands/b2d.md ~/.config/opencode/commands/b2d.md` produced no output | **WORKING** |
| Is the command discoverable outside the repo? | Yes, from `/tmp`; appears with `init`, `review`, `goal` | **WORKING** |
| Are B2D skills discoverable outside the repo? | Yes, all nine `b2d-*` skills from `/tmp` | **WORKING** |
| Are skills global or repo-local? | Registered globally through the global config; the repo’s own `opencode.json` is minimal | **WORKING** |
| Are there duplicate B2D skill definitions? | None found; each B2D skill resolves to exactly one path under the canonical skills directory | **WORKING** |
| Can external skills be discovered? | Yes: `browser`, `emil-design-eng`, `frontend-design`, `opencode`, `report`, `ui-ux-pro-max`, `web-design-guidelines` | **WORKING** |
| Is the orchestrator invoked by a tool call? | No; dispatch is prose-based. The orchestrator says “Load the stage skill” but relies on the model to call the skill tool. | **PARTIALLY WORKING** |

### 3.2 Command registration flow

```text
.opencode/commands/b2d.md
        │  copied by scripts/install-global.mjs
        ▼
~/.config/opencode/commands/b2d.md
        │  OpenCode discovers commands from the global config directory
        ▼
/b2d  →  loads b2d-orchestrator skill
        →  resolves B2D_HOME and B2D_PROJECTS_ROOT
        →  identifies project and operation
        →  dispatches to a stage skill or the contract
```

`scripts/install-global.mjs` was tested in an isolated `HOME`:

- it copies the command;
- it appends the skills path to an existing `skills` array;
- it preserves unrelated keys (`model`, `theme`, existing skills);
- it is idempotent and does not duplicate the skills entry.

**Status: WORKING.**

### 3.3 Skill discovery flow

Verified with the OpenCode API from `/tmp`:

```text
b2d-art-direction
b2d-brand-interpretation
b2d-design-system
b2d-discovery
b2d-intake
b2d-orchestrator
b2d-research
b2d-ux-architecture
b2d-visual-qa
```

All nine resolve under
`/home/sauki/Developer/business-to-design/skills/<name>/SKILL.md`.

**Status: WORKING.**

### 3.4 Orchestrator dispatch model

`skills/b2d-orchestrator/SKILL.md`:

- resolves `B2D_HOME` and `B2D_PROJECTS_ROOT` (§“Canonical locations”);
- validates that the framework root contains `PIPELINE_CONTRACT.md`, `AGENTS.md`, `docs/`,
  `skills/`, and `scripts/`;
- maps operations and aliases to stages (§“Operations”);
- confirms prior gates before running a stage (§“Running a stage”, steps 2–4);
- loads the stage skill by name (steps 5–6);
- creates the next version directory, writes outputs, runs `scripts/validate.mjs`, presents the
  approval request, and stops (steps 7–12);
- forbids self-approval (§“Approval rules”).

**Strength:** the routing table is explicit and the stage aliases are usable.  
**Gap:** dispatch is instruction-based. Nothing prevents a model or human from skipping the
orchestrator and editing files directly. The validator is the only mechanical backstop, and it is
incomplete (see §8). This is consistent with the framework’s “no autonomous orchestration” scope,
but it should be stated as a reliance on the validator.

**Status: PARTIALLY WORKING** — correct design, incomplete enforcement.

### 3.5 Global config hygiene

The global config contains provider credentials and connection settings. The audit did not copy or
print secret values. Two risks:

1. Secrets live in a plaintext user config, outside the repository. That is normal for local
   tooling but must not be copied into project workspaces or audit documents.
2. The installed command and skills path depend on the `~/Developer/business-to-design` symlink.
   If the symlink is removed, global discovery fails even though the checkout exists elsewhere.

**Status: WORKING**, with an operational security note.

### 3.6 Duplicate or conflicting definitions

- No duplicate `b2d-*` skills found.
- External skills are visible but are not B2D stage skills and do not conflict.
- The only potential name collision is the repo-level `opencode.json` versus the global config;
  the repo config is intentionally minimal and does not re-register skills.

**Status: WORKING.**

---

## 4. Workflow dependency map

### 4.1 Actual stage sequence

```text
P0 Intake
  └─> P1 Discovery
        └─> P2 Research
              └─> P3 Brand Interpretation
                    └─> P4 Art Direction
                          └─> P5 UX & Information Architecture
                                └─> P6 Design System & Asset Direction
                                      └─> P7 Development & Visual QA
                                            └─> delivery / handoff
```

Each stage may begin only after the prior stage is `approved` in both `project.json` and its
`gate.json`. The contract also allows reopening an approved stage by creating a new version with
`revisionOf` and marking downstream stages `needs_review`.

### 4.2 Artifact dependency map

| Stage | Consumes | Produces (primary) | Gate dependency |
| --- | --- | --- | --- |
| **P0 Intake** | Client facts, decision maker, request, materials | `research/client_profile.json`, `inputs/client-brief.md`, `inputs/asset-inventory.json`, `internal/stages/P0-intake/v<N>/` | Human approval of scope, facts, authority |
| **P1 Discovery** | Approved P0; client access; P0 open questions and assets | `research/business_profile.json`, `research/discovery-report.md`, stage records | Human approval of synthesis and facts |
| **P2 Research** | Approved P1; research questions; source plan | `research/business_analysis.json`, `research/research-report.md`, stage records | Human sign-off on sources and limits |
| **P3 Brand Interpretation** | Approved P1 and P2; evidence register; brand assets or absence | `strategy/brand_interpretation.json`, `strategy/brand-strategy.md`, stage records | Client approves interpretation and messaging |
| **P4 Art Direction** | Approved P3; brand interpretation; audience/offer/competition | `design/art-direction.json`, `design/art-direction-proposal.md`, stage records | Client selects/approves a direction |
| **P5 UX & IA** | Approved P4; selected concept; business goals; content constraints | `experience/sitemap.json`, `experience/user-flows.json`, `experience/page-structure.json`, `experience/content-requirements.json`, `experience/ux-proposal.md` | Human approves structure and scope |
| **P6 Design System** | Approved P4 and P5; selected concept; page structure | `design/design-tokens.json`, `design/typography.json`, `design/color-palette.json`, `design/layout-spec.json`, `design/components.json`, `design/interaction-spec.json`, `design/asset-direction.md` | Human approves implementable system |
| **P7 Development & QA** | Approved P6; released design system; content; target repo | `delivery/qa-report.json`, `delivery/qa-report.md`, `delivery/handover-report.md`, `deliverables/website/` | Human accepts delivery |

### 4.3 Consumption check

The declared dependency chain is real in the skill procedures:

- P1 explicitly loads P0 outputs.
- P2 explicitly loads P1 outputs.
- P3 explicitly loads P2 outputs.
- P4 explicitly loads P3 outputs.
- P5 explicitly loads P4 outputs.
- P6 explicitly loads P4 and P5 outputs.
- P7 explicitly loads P6 outputs.

**Status: WORKING at the procedure level.**

The validator also checks some references:

- findings IDs resolve against `internal/findings.json`;
- sitemap navigation and conversion points resolve to page IDs;
- user-flow steps resolve to page IDs;
- page structure and content requirements resolve to sitemap pages/sections;
- components resolve to page IDs;
- interactions resolve to component IDs;
- design tokens resolve to token files;
- QA pages resolve to sitemap page IDs;
- screenshot paths stay inside the workspace and exist.

**Status: PARTIALLY WORKING at the enforcement level** — see §8 for the gaps.

### 4.4 Gate chain semantics

Contract requirements (`PIPELINE_CONTRACT.md` §2.4, §3.5, §9):

- `gate.json` is authoritative.
- `project.json` mirrors stage state.
- A stage is complete only when the gate is approved, `approvedVersion` matches, every required
  output exists in the correct audience directory, validation passed or an exception was accepted,
  approver and timestamp are recorded, the next stage is identified, superseded material is
  archived, and no unresolved blocking issue remains.

Actual enforcement in `scripts/validate.mjs`:

- checks gate schema validity;
- checks `gate.stage` and `gate.version` match the directory;
- checks `validation.passed` for approved gates;
- checks approval fields for approved gates;
- checks gate/manifest version agreement **as a warning**;
- checks `currentStage` is the earliest unapproved stage;
- checks prior stages are approved when `currentStage` is later.

Not enforced:

- contract’s required output list independent of `gate.outputs`;
- blocking `openIssues`;
- individual `validation.checks` statuses;
- downstream approval state after an upstream rejection/reopen;
- approving a stage after a skipped gate when the manifest is edited to match.

**Status: INCONSISTENT** — the contract and the validator disagree on what “complete” means.

---

## 5. Skill-by-skill assessment

Legend: **Inputs** = required inputs stated by the skill; **Outputs** = primary outputs; **Gate** =
approval behavior; **Consumption** = whether later stages actually consume the output.

### 5.1 `b2d-orchestrator` — global router

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Session arguments, project path/slug, existing `project.json`, prior gates. |
| Outputs | Routing decision, status report, approval request; no stage deliverables. |
| Dependencies | All stage skills and `PIPELINE_CONTRACT.md`. |
| Approval gate | Correctly forbids self-approval and silence-as-approval. |
| Error handling | Stops on missing framework files, missing project, prior unapproved stage, later-stage request. |
| Evidence | Defers to stage skills and evidence policy. |
| Clarity | High; explicit boot sequence, operations table, stop conditions. |
| Consumption | Stage skills are named and loaded by skill ID. |
| Gap | Dispatch is prose-based; no mechanical check that the correct skill was actually loaded. |

**Preserve:** the thin-router design and the operations table.

### 5.2 `b2d-intake` (P0)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Real business name, slug, contact, decision maker, request, goal, materials or absence. |
| Outputs | `research/client_profile.json`, `inputs/client-brief.md`, `inputs/asset-inventory.json`, stage records, client confirmation after approval. |
| Dependencies | None upstream; creates the workspace. |
| Approval gate | Defines human approval and blocking conditions. |
| Error handling | Missing decision maker/scope → `blocked`; cannot inspect attachment → `inspected: false`; existing workspace → stop; slug collision → propose new slug. |
| Evidence | Findings with sources and status; unknowns recorded. |
| Clarity | High; question sequence, asset handling, output templates, validation, gate. |
| Consumption | P1 explicitly loads P0 outputs. |
| Gap 1 | Contract §P0 step 1 says create the workspace using `scripts/new-client.mjs`; the skill uses `init-project`/workspace creation. `new-client.mjs` is a compatibility alias, so this works, but the contract is stale. |
| Gap 2 | Blocking conditions are prose-only. The `incomplete-information` fixture proves a null goal and null decision maker can still be approved through P0–P6 and reach P7 review. |
| Gap 3 | Client-facing `client/brief/intake-confirmation.md` is required by the contract but is not in `REQUIRED_STAGE_ARTIFACTS.P0` and is not checked by the validator. |

**Preserve:** conversational intake, asset provenance, unknown handling, isolation guard.

### 5.3 `b2d-discovery` (P1)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P0; P0 outputs; decision-maker access. |
| Outputs | `research/business_profile.json`, `research/discovery-report.md`, stage records, client summary after approval. |
| Dependencies | P0. |
| Approval gate | Human reviews evidence discipline; client confirms facts; disagreements become open issues. |
| Error handling | P0 unapproved → stop; unavailable decision maker → `blocked`; conflicting answers → keep both; refusal → record; non-viable project → scope reset. |
| Evidence | Client statements are `observed`, not verified; contradictions recorded. |
| Clarity | High; ten dimensions, category playbooks, interview rules, output structure. |
| Consumption | P2 explicitly loads P1 outputs. |
| Gap 1 | The validator accepts an approved P1 gate with unresolved issues and a business profile whose model, offer, audience, objective, and conversion are all null/empty. |
| Gap 2 | The automated `incomplete-information` fixture approves P0–P6 despite these gaps, so the suite does not test the blocking behavior the skill requires. |

**Preserve:** adaptive interview design and explicit current-state/desired-state separation.

### 5.4 `b2d-research` (P2)

**Status: WORKING** (with coverage limits)

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P1; research questions; source plan. |
| Outputs | `research/business_analysis.json`, `research/research-report.md`, stage records, client summary after approval. |
| Dependencies | P1. |
| Approval gate | Freelancer signs off on source quality; client review when claims affect client material. |
| Error handling | No sources → `unknown`; contradiction → present both; risk → escalate; paywall → record limitation. |
| Evidence | Six dimensions; four statuses; source/access date; no fabrication. |
| Clarity | High; dimension-by-dimension responsibilities, evidence model, output contract. |
| Consumption | P3 explicitly loads P2 outputs. |
| Gap | No fixture exercises a `verified` finding or a promotion/demotion event. The schema and validator support `verified`, but behavior is unproven. |

**Preserve:** six-dimension model, evidence status discipline, source inventory requirements.

### 5.5 `b2d-brand-interpretation` (P3)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P2; research findings; brand assets or absence. |
| Outputs | `strategy/brand_interpretation.json`, `strategy/brand-strategy.md`, stage records, client brand brief after approval. |
| Dependencies | P1 and P2. |
| Approval gate | Client approves interpretation and messaging, not just visuals. |
| Error handling | No assets → infer/unknown; stakeholder disagreement → document and resolve; thin evidence → narrow or return; legal conflict → stop. |
| Evidence | Every attribute links to a finding or is `inferred`; prohibited claims recorded. |
| Clarity | High; explicit current/desired/B2D identity separation and visual opportunities/constraints. |
| Consumption | P4 explicitly loads P3 outputs. |
| Gap 1 | The validator checks that referenced findings exist, but not that the cited finding supports the interpretation. Semantic traceability remains human-only. |
| Gap 2 | Approved P3 gates can carry open issues without failing validation. |

**Preserve:** finding-ID traceability and the three-identity separation.

### 5.6 `b2d-art-direction` (P4)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P3; brand interpretation; audience/offer/competition. |
| Outputs | `design/art-direction.json`, `design/art-direction-proposal.md`, stage records, `client/reviews/art-direction-review.md` after approval. |
| Dependencies | P3. |
| Approval gate | Client selects/approves a direction; freelancer confirms buildability; rejected alternatives recorded. |
| Error handling | Client cannot decide → evidence-based matrix; conflict → revise; missing assets → plan, do not fake; scope/budget conflict → narrow. |
| Evidence | Every direction links to brand/audience evidence; references and licences recorded. |
| Clarity | High; ten required concept elements, distinctiveness check, explicit limits. |
| Consumption | P5 and P6 explicitly load P4 outputs and the selected concept. |
| Gap 1 | **Count inconsistency:** contract §P4 says “two or three distinct visual territories”; the skill requires three; `core/schemas/art-direction.schema.json` requires exactly three (`minItems: 3`, `maxItems: 3`). |
| Gap 2 | **Distinctness is not mechanically checked.** The café fixture’s three concepts share typography, colour, photography, and layout direction; only names and theses differ. The test checks unique names/theses only. |
| Gap 3 | The skill’s “genuinely distinct” requirement is human-judged; the validator cannot currently enforce it. |

**Preserve:** the three-concept structure, evidence references, and explicit decision record.

### 5.7 `b2d-ux-architecture` (P5)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P4; selected concept; business goals; content constraints. |
| Outputs | `experience/sitemap.json`, `experience/user-flows.json`, `experience/page-structure.json`, `experience/content-requirements.json`, `experience/ux-proposal.md`, stage records, client IA review after approval. |
| Dependencies | P4. |
| Approval gate | Human approves structure, journeys, and scope. |
| Error handling | Contract defines failure handling; skill emphasizes no invented copy and no unsupported scope. |
| Evidence | Pages/sections record purpose, audience need, content requirements, CTA, business goal. |
| Clarity | High; page/section requirements, journey rules, functional/SEO/a11y/mobile requirements. |
| Consumption | P6 explicitly loads P5 outputs. |
| Gap 1 | **CTA targets are not resolved.** The café fixture contains CTAs targeting `/offer`, which is not a page; validation still passes. |
| Gap 2 | **Business-goal alignment is not checked.** The primary conversion is “directions or WhatsApp”, but the Contact page offers a form and contact details, with no directions/WhatsApp action. |
| Gap 3 | **Section titles are missing in the fixture** (`S-01`, `S-02` with no `name` in one inspected output), yet validation passes. This is a template/fixture quality issue, not a schema failure. |

**Preserve:** purpose/audience/CTA/goal fields and the separation of structure from styling.

### 5.8 `b2d-design-system` (P6)

**Status: WORKING** (mechanical), **PARTIALLY WORKING** (semantic)

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P4 and P5; selected concept; page structure; content requirements. |
| Outputs | `design/design-tokens.json`, `design/typography.json`, `design/color-palette.json`, `design/layout-spec.json`, `design/components.json`, `design/interaction-spec.json`, `design/asset-direction.md`, stage records, `deliverables/design-system/` after approval, client review. |
| Dependencies | P4 and P5. |
| Approval gate | Human approves implementability, consistency, and accessibility. |
| Error handling | Missing approval → stop; no selected concept → return to P4; contrast failure → revise; inaccessible direction → document and ask. |
| Evidence | Every file must trace to the selected concept; tokens/roles are one source of truth. |
| Clarity | High; typography, colour, layout, components, interaction, asset direction, quality rules. |
| Consumption | P7 explicitly loads P6 outputs. |
| Gap 1 | The validator checks token names, token-file existence, contrast ratios, component page references, and interaction references. It does not judge visual coherence or completeness of states. |
| Gap 2 | In the café fixture, typography families use `name`, while one inspection path read `family` and saw `undefined`. The schema and actual files use `name`; this was an inspection error, not a product bug, but it shows the schema/tooling vocabulary is easy to misread. |
| Gap 3 | Asset direction can say “client photography only” even when no photography exists; missing assets are recorded as dependencies, but the wording can imply availability. |

**Preserve:** token registry, semantic colour roles, contrast checks, component/page traceability.

### 5.9 `b2d-visual-qa` (P7)

**Status: PARTIALLY WORKING**

| Dimension | Assessment |
| --- | --- |
| Inputs | Approved P6; released design system; approved content; target repository. |
| Outputs | `delivery/qa-report.json`, `delivery/qa-report.md`, `delivery/handover-report.md`, `deliverables/website/`, stage records, client acceptance after approval. |
| Dependencies | P6. |
| Approval gate | Human accepts delivery; no launch/transfer before approval. |
| Error handling | P6 unapproved → stop; missing content/access → `blocked`; defect → fix and rerun; scope change → change request; critical issue → do not claim readiness; launch failure → rollback. |
| Evidence | 390/768/1440 viewports; screenshot evidence; functional, accessibility, performance, SEO checks. |
| Clarity | High; implementation responsibilities, screenshot iteration, QA categories. |
| Consumption | Final stage; feeds delivery and handover. |
| Gap 1 | **Screenshot evidence is synthetic in tests.** The scenario harness writes 1×1 PNGs and marks them `inspected: true`; the validator checks only existence and the boolean. |
| Gap 2 | **Visual QA is not genuinely exercised** by the automated suite; it tests schema/path plumbing, not rendered pages. |
| Gap 3 | **No built-in browser or capture tooling.** The skill depends on the operator’s environment, which is consistent with scope but means the workflow cannot self-verify. |
| Gap 4 | The café fixture’s QA report says `ready` while its known limitations say screenshots are synthetic; this is honest in the fixture but should never be treated as production evidence. |

**Preserve:** viewport matrix, screenshot-iteration loop, QA categories, handover separation.

---

## 6. Existing quality-control assessment

| Control | Documented where | Implemented where | Status | Verified gap |
| --- | --- | --- | --- | --- |
| Business data verification | `docs/evidence-policy.md`, contract §3.6 | `core/schemas/finding.schema.json`, `scripts/validate.mjs` finding checks | **PARTIALLY WORKING** | Schema/source presence is checked; whether a source supports a claim is human-only. |
| Placeholder management | Evidence policy, skills’ failure handling | `unknowns`, `assets[].inspected`, `design/asset-direction.md` | **PARTIALLY WORKING** | Missing assets are recorded, but some prose can imply unavailable photography exists. |
| Asset inventory | Contract P0; `b2d-intake` | `scripts/asset-add.mjs`, `asset-inventory.schema.json` | **WORKING** | Copy, checksum, category, inspection method, duplicate detection, originals preserved. |
| Design decisions | Contract P4/P6; skills | `art-direction.schema.json` `decision`; `design/design-tokens.json` | **PARTIALLY WORKING** | Decision state is structured; genuine distinctness and visual quality are not checked. |
| Responsive implementation | P5/P6/P7 skills | `layout-spec.schema.json`; QA viewports | **PARTIALLY WORKING** | Specifications and viewport fields exist; no rendered check. |
| Visual QA | `b2d-visual-qa` | `qa-report.schema.json`; validator screenshot checks | **PARTIALLY WORKING** | Existence and `inspected` only; no dimensions, capture metadata, or placeholder detection. |
| Functional QA | `b2d-visual-qa` | `qa-report.schema.json` `functionalTests` | **PARTIALLY WORKING** | Self-reported statuses; validator rejects `fail` for approved QA but does not independently test. |
| Accessibility | P6 skill; P7 skill | `color-palette` contrast checks in validator; `accessibilityObservations` | **PARTIALLY WORKING** | Colour contrast is computed; keyboard, focus, semantics, and screen-reader behavior are self-reported. |
| Project validation | README; contract §3.4 | `scripts/validate.mjs` | **PARTIALLY WORKING** | Strong structural checks; gate and contract-output gaps described in §8. |
| Status reporting | README; `b2d-orchestrator` | `scripts/project-status.mjs`, `scripts/lib/project-status.mjs` | **PARTIALLY WORKING** | Reports missing artifacts accurately, but trusts `project.json` for approval state and does not cross-check gates. |
| Client audience separation | `AGENTS.md`; `docs/client-deliverables.md` | Gate output audience path checks in `validate.mjs` | **PARTIALLY WORKING** | Path prefixes are checked; no content redaction/leak scan. |
| Evidence promotion/demotion | `docs/evidence-policy.md` | Schema + validator source rules | **UNKNOWN** | No fixture exercises `verified`; actual behavior depends on human discipline. |
| Placeholder/stock-image prohibition | `AGENTS.md`; skills | Prose only | **PARTIALLY WORKING** | No scanner detects stock or fabricated imagery. |

### 6.1 Controls that exist only in documentation

- Blocking-condition enforcement for incomplete P0/P1 inputs.
- “Genuinely distinct” art-direction concepts.
- Business-goal alignment of sitemap, journeys, and CTAs.
- Screenshot inspection quality.
- Client-facing redaction and leak prevention.
- Evidence promotion/demotion rules beyond schema presence.
- Manual review of visual taste, content quality, and accessibility behavior.

These are legitimate human gates, but they must not be described as mechanically validated.

---

## 7. Technical debt and inconsistencies

### 7.1 Documentation vs implementation

| Finding | Evidence | Status |
| --- | --- | --- |
| `docs/architecture.md` still names `B2D_CLIENTS_ROOT` first and `scripts/new-client.mjs` as the creator. | `docs/architecture.md` lines ~168–171, ~213–214. | **INCONSISTENT** |
| `docs/workflow.md` still shows `npm run new-client -- ...` as the primary creation command. | `docs/workflow.md` line ~48. | **INCONSISTENT** |
| Contract P0 says create the workspace using `scripts/new-client.mjs`. | `PIPELINE_CONTRACT.md` P0 processing step 1. | **INCONSISTENT** |
| Actual primary creator is `scripts/init-project.mjs`; `new-client.mjs` is a compatibility alias. | `README.md`; `scripts/new-client.mjs`; `scripts/init-project.mjs`. | **WORKING** (alias), **INCONSISTENT** (docs) |
| No repository-root `CHANGELOG.md`, although the audit scope names one. | Root listing; only workspace template has `CHANGELOG.md`. | **MISSING** |
| README’s repository layout does not list `docs/testing-report.md` or `docs/known-limitations.md` in the docs tree, though they exist. | `README.md` repository layout. | **INCONSISTENT** (minor) |
| `docs/architecture.md` calls stage skills “future” in the Layer 1 diagram. | `docs/architecture.md` line ~22. | **INCONSISTENT** (stale wording) |

### 7.2 Contract vs schema vs skill mismatches

| Finding | Evidence | Status |
| --- | --- | --- |
| Art-direction count: contract allows “two or three”, skill requires three, schema requires exactly three. | `PIPELINE_CONTRACT.md` P4; `skills/b2d-art-direction/SKILL.md`; `core/schemas/art-direction.schema.json`. | **INCONSISTENT** |
| Gate `openIssues` is an array of strings with no severity or acceptance flag. | `core/schemas/stage-gate.schema.json`. | **PARTIALLY WORKING** |
| Gate schema allows `status: approved` with `validation.passed: false` and `approval.approvedBy: null`; the validator catches some but not all combinations. | `stage-gate.schema.json`; `validate.mjs` lines ~622–632. | **PARTIALLY WORKING** |
| Required output lists differ between `PIPELINE_CONTRACT.md`, `scripts/lib/project-status.mjs` `REQUIRED_STAGE_ARTIFACTS`, and the skill output sections. | Contract §4; `project-status.mjs`; skills. | **INCONSISTENT** |
| Stage IDs differ slightly between contract and implementations: contract headings use `P0-intake` … `P7-build-qa`; project status uses the same directory names; `project.json` uses `P0` … `P7`. | Contract; `workspace.mjs`; `project.schema.json`. | **WORKING** (mapping is consistent), but easy to misread. |
| P0 contract requires `client/brief/intake-confirmation.md`; it is not in the status required-artifact set. | Contract P0 outputs; `project-status.mjs`. | **INCONSISTENT** |
| P7 contract requires `deliverables/website/`; `project-status.mjs` includes it, but the validator only checks gate-listed outputs. | Contract P7; `project-status.mjs`; `validate.mjs`. | **INCONSISTENT** |
| P6 contract requires `deliverables/design-system/`; status required-artifact set does not include it. | Contract P6; `project-status.mjs`. | **INCONSISTENT** |

### 7.3 Validation coverage gaps

| Gap | Evidence | Status |
| --- | --- | --- |
| Required outputs are validated only if listed in `gate.outputs`. | `validate.mjs` output loop (~636); reproduced by deleting `research/discovery-report.md` and removing it from the gate → `PASS`. | **PARTIALLY WORKING** |
| CTA and route targets are not resolved. | `validate.mjs` resolves page IDs but not `cta.target`; café fixture uses `/offer` with no page. | **MISSING** |
| Screenshot dimensions/capture metadata are not checked. | `qa-report.schema.json` screenshot evidence; `validate.mjs` only checks path/existence/`inspected`. | **MISSING** |
| Individual gate checks with `status: "fail"` are not rejected for approved gates. | `validate.mjs` checks only `validation.passed`; reproduced with a failing `contrast-verified` check → `PASS`. | **PARTIALLY WORKING** |
| Blocking open issues are not rejected. | Reproduced by adding a blocking open issue to an approved P5 gate → `PASS`. | **PARTIALLY WORKING** |
| Downstream approvals after an upstream rejection are not rejected. | Reproduced with P4 `rejected` and P5–P7 still `approved` → `PASS`. | **PARTIALLY WORKING** |
| A skipped gate is not an error if the manifest is edited. | Reproduced with P0 `in_progress` and `approvedVersion: 0` while P1–P7 approved → `PASS` plus a warning. | **PARTIALLY WORKING** |
| `project-status` trusts `project.json` and does not cross-check gates. | `scripts/lib/project-status.mjs` `inspectProject` reads `project.json` and artifacts. | **PARTIALLY WORKING** |
| Client-facing content is not scanned for internal leakage. | `AGENTS.md` audience rules; no scanner in `scripts/`. | **MISSING** |

### 7.4 Fixture and test debt

| Finding | Evidence | Status |
| --- | --- | --- |
| Café art-direction concepts share typography, colour, photography, and layout; only names/theses differ. | Inspected `/tmp/b2d-cafe-*/kopi-senja/design/art-direction.json`. | **PARTIALLY WORKING** |
| Café primary conversion (directions/WhatsApp) does not match the Contact page (form/details). | Inspected `experience/sitemap.json`, `page-structure.json`, `content-requirements.json`. | **PARTIALLY WORKING** |
| Café CTAs target `/offer`, which is not a page. | `experience/sitemap.json`. | **INCONSISTENT** |
| Café QA uses synthetic 1×1 PNG screenshots marked `inspected: true`. | `tests/run-scenarios.mjs` `PNG_1X1`; inspected `delivery/qa-report.json`. | **PARTIALLY WORKING** |
| Café fixture lacks the product photos and visual reference website named in the acceptance scenario. | `tests/scenarios/cafe.json`; inspected asset inventory. | **INCONSISTENT** |
| Incomplete-information fixture approves P0–P6 with null goal/decision maker. | Inspected `/tmp/b2d-incomplete-information-*/rumah-jahit-ibu-sari`. | **PARTIALLY WORKING** |
| No fixture exercises `verified` findings or rejection/skip regressions. | `tests/run-scenarios.mjs`, `tests/scenarios/`. | **MISSING** |

### 7.5 Operational and security debt

| Finding | Evidence | Status |
| --- | --- | --- |
| Global config contains provider credentials in plaintext. | `~/.config/opencode/opencode.json` (values not reproduced). | **WORKING** (normal local setup), security note. |
| Global discovery depends on the canonical symlink. | `ls -ld ~/Developer/business-to-design`. | **PARTIALLY WORKING** |
| `install-global.mjs` hardcodes the canonical skills path rather than deriving from `B2D_HOME`. | `scripts/install-global.mjs`. | **PARTIALLY WORKING** |
| No stage-version helper or approval command. | `scripts/` listing. | **MISSING** |
| No transaction/lock around stage files. | File-based design. | **PARTIALLY WORKING** |
| No root framework changelog. | Root listing. | **MISSING** |

---

## 8. Critical problems

Ordered by risk to the workflow’s central promise: evidence-driven, gate-controlled delivery.

### C1 — Approval gates are not fully enforced

`gate.json` is declared authoritative, but `scripts/validate.mjs` accepts:

- an approved gate with unresolved blocking `openIssues`;
- an approved gate with an individual validation check set to `fail`;
- an approved downstream stage after an upstream stage is `rejected`;
- an approved stage after an earlier stage is `in_progress` or `blocked` when the manifest is
  edited to match.

**Impact:** the framework can present a project as approved when the contract says it is not.
This is the single largest architectural risk.

**Evidence:** `validate.mjs` gate loop (~590–670); reproduced manual tests in
`docs/testing-report.md` §5.1.

**Status: PARTIALLY WORKING.**

### C2 — Contract-required outputs are not validated

The validator iterates `gate.outputs` only. If a required output is omitted from the gate, the
validator does not know it is required. `project-status.mjs` has a separate required-artifact list,
but `validate.mjs` does not use it for full stage completion.

**Impact:** a stage can pass validation while a contract-mandated artifact is missing.

**Evidence:** `validate.mjs` output loop; `scripts/lib/project-status.mjs`
`REQUIRED_STAGE_ARTIFACTS`; reproduced by deleting `research/discovery-report.md` and removing it
from the P1 gate → `PASS`.

**Status: PARTIALLY WORKING.**

### C3 — Manifest/gate divergence is a warning

`project.json` mirrors stage state, but the validator warns rather than fails when the gate says
approved and the manifest says otherwise (or vice versa).

**Impact:** two sources of truth can disagree while the pipeline continues.

**Evidence:** `validate.mjs` gate/manifest check (~629–633).

**Status: PARTIALLY WORKING.**

### C4 — Incomplete briefs can be approved

The `incomplete-information` fixture records null website goals, null decision maker, null business
model, empty offer, empty audience, and null conversion, yet P0–P6 are approved and P7 is in review.

**Impact:** the workflow’s “never invent, always record unknowns” rule is structurally supported,
but the “unknowns block progress” rule is not enforced.

**Evidence:** `tests/scenarios/incomplete-information.json`; inspected generated workspace.

**Status: PARTIALLY WORKING.**

### C5 — Rejected or skipped gates do not block downstream approval

A rejected P4 with P5–P7 still approved passes. A skipped P0 with P1–P7 approved passes with only a
warning.

**Impact:** the sequential contract is not mechanically guaranteed.

**Evidence:** reproduced manual tests; `docs/testing-report.md` §5.1.

**Status: PARTIALLY WORKING.**

### C6 — Visual QA evidence can be synthetic

The acceptance harness writes 1×1 PNGs and marks them inspected. The validator checks existence and
the boolean, not image content or dimensions.

**Impact:** a `ready` QA verdict can be backed by placeholder images.

**Evidence:** `tests/run-scenarios.mjs` `PNG_1X1`; `qa-report.schema.json`; `validate.mjs`
screenshot checks.

**Status: PARTIALLY WORKING.**

### C7 — CTA and route targets are unresolved

The café sitemap uses `/offer`, which is not a page. Validation passes.

**Impact:** a site can be structurally “valid” while primary actions point nowhere.

**Evidence:** `experience/sitemap.json`; no CTA target resolution in `validate.mjs`.

**Status: MISSING.**

### C8 — Art-direction distinctness is not verified

The three café concepts share most creative dimensions. The test checks unique names/theses only.

**Impact:** the framework’s “three genuinely distinct directions” promise is prose-only.

**Evidence:** inspected art-direction output; `tests/run-scenarios.mjs` concept checks.

**Status: PARTIALLY WORKING.**

### C9 — Evidence promotion is untested

`verified` is defined and schema-supported, but no fixture exercises promotion or demotion.

**Impact:** the strongest evidence status is unproven in practice.

**Evidence:** `docs/evidence-policy.md`; `core/schemas/finding.schema.json`; scenario inventory.

**Status: UNKNOWN** (behavior), **WORKING** (schema).

### C10 — Client-facing leakage is policy-only

Audience paths are checked on gate outputs, but there is no scan for internal notes, secrets, or
unlicensed assets in `client/` or `deliverables/`.

**Impact:** a well-intentioned operator can still leak internal content.

**Evidence:** `AGENTS.md` audience table; `docs/client-deliverables.md`; no scanner in `scripts/`.

**Status: MISSING.**

---

## 9. Recommended upgrade priorities

### Priority 1 — Gate integrity (required before any feature work)

1. **Make manifest/gate disagreement an error** in `scripts/validate.mjs`.
2. **Reject approved gates when:**
   - `validation.passed` is false;
   - any check is `fail`;
   - `approval.approvedBy` or `approval.approvedAt` is missing;
   - a blocking `openIssue` is unresolved.
3. **Reject downstream approval after an upstream stage is not approved** (rejected, blocked,
   in_progress, needs_review, or missing).
4. **Require downstream `needs_review`** when an approved stage is reopened.
5. **Add regression tests** for the five reproduced failures.
6. **Add a strict mode** (`--strict` or default) that treats warnings as errors.

**Primary files:** `scripts/validate.mjs`, `core/schemas/stage-gate.schema.json`,
`tests/run-scenarios.mjs`, `tests/run-scripts.mjs`, `PIPELINE_CONTRACT.md`.

### Priority 2 — Contract-aware output and reference validation

7. **Create a single required-output registry** derived from `PIPELINE_CONTRACT.md` and use it in
   both `validate.mjs` and `project-status.mjs`.
8. **Validate required stage-record and client-facing outputs**, not just gate-listed files.
9. **Resolve CTA targets** against sitemap page paths and section anchors; allow explicit external
   URLs with a scheme.
10. **Validate page/section names and CTA labels** where the contract requires them.
11. **Align art-direction count semantics** across contract, skill, and schema (choose two-or-three
    or exactly three, then update all three).

**Primary files:** `PIPELINE_CONTRACT.md`, `scripts/validate.mjs`,
`scripts/lib/project-status.mjs`, `core/schemas/*.schema.json`, `skills/b2d-art-direction/SKILL.md`.

### Priority 3 — QA evidence credibility

12. **Add screenshot metadata** to `qa-report.schema.json`: viewport width/height, image width and
    height, capture timestamp, capture method, and a non-placeholder assertion.
13. **Reject placeholder images** (for example, images smaller than a documented minimum, or
    duplicate hashes across viewports).
14. **Add a real-browser QA path** or explicitly mark visual QA as “manual/unverified” when no real
    capture exists.
15. **Strengthen the café fixture** so concepts differ in composition, typography behavior, colour
    logic, photography, and spatial logic; add product photos and the reference site.
16. **Add a `verified`-finding fixture** and a genuine missing-photo fixture.

**Primary files:** `core/schemas/qa-report.schema.json`, `scripts/validate.mjs`,
`tests/run-scenarios.mjs`, `tests/scenarios/cafe.json`,
`tests/scenarios/incomplete-information.json`, `skills/b2d-visual-qa/SKILL.md`.

### Priority 4 — Operator support and consistency

17. **Add a stage-version helper** that creates `v<N>/`, writes a draft gate, sets `revisionOf`,
    and marks downstream stages `needs_review`.
18. **Add an approval helper** that atomically updates `gate.json` and `project.json` and appends a
    changelog entry.
19. **Add a client-facing leak scan** for internal markers, secrets, and unlicensed asset references.
20. **Fix documentation drift** in `docs/architecture.md` and `docs/workflow.md`; add a root
    `CHANGELOG.md`.
21. **Make `install-global.mjs` derive the skills path from `B2D_HOME`** and document the symlink
    dependency.
22. **Add stage-document templates** under `core/templates/stages/` if the intended workflow expects
    them.

**Primary files:** `scripts/`, `docs/architecture.md`, `docs/workflow.md`, `README.md`,
`CHANGELOG.md`, `scripts/install-global.mjs`, `core/templates/`.

### Priority 5 — Test and fixture completeness

23. Add scenarios for:
    - rejected art direction;
    - skipped gate;
    - approved gate with open issues;
    - approved gate with a failing check;
    - reopened stage with downstream reassessment;
    - omitted required output;
    - `verified` finding;
    - missing logo, missing photos, missing objective.
24. Make the scenario harness assert negative cases, not only successful validation.
25. Separate “fixture approval” from “real approval” in test output so synthetic approvals are
    never mistaken for evidence.

**Primary files:** `tests/run-scenarios.mjs`, `tests/run-scripts.mjs`,
`tests/scenarios/*.json`.

---

## 10. Files that should be modified in subsequent milestones

This is a planning list only. No file below was changed in this audit.

| File | Required change | Priority | Risk if unchanged |
| --- | --- | --- | --- |
| `scripts/validate.mjs` | Enforce gate semantics, required outputs, sequencing, CTA targets, screenshot metadata; make warnings fatal in strict mode. | P1 | Illegal approvals continue to pass. |
| `core/schemas/stage-gate.schema.json` | Tighten approved-state constraints, add issue severity/acceptance, possibly enforce check consistency. | P1 | Schema permits contradictory gates. |
| `scripts/lib/project-status.mjs` | Cross-check gates, not only `project.json`; align required artifacts with the contract. | P1 | Status can report a false approval state. |
| `scripts/lib/workspace.mjs` | Centralize stage IDs, required artifacts, and path resolution; reduce duplicated lists. | P1–P2 | Drift between scripts. |
| `PIPELINE_CONTRACT.md` | Reconcile P4 concept count, P0 creator command, output lists, and stage-record requirements. | P2 | Contract remains the source of contradictory rules. |
| `skills/b2d-art-direction/SKILL.md` | Align concept count with contract/schema; strengthen distinctness guidance and evidence checks. | P2 | Concepts can remain superficially different. |
| `skills/b2d-intake/SKILL.md` | Make blocking conditions explicit and reference the validator’s enforcement. | P2 | Incomplete briefs can still be approved. |
| `skills/b2d-ux-architecture/SKILL.md` | Require CTA target resolution and business-goal alignment checks. | P2 | Broken routes can pass. |
| `skills/b2d-visual-qa/SKILL.md` | Require real capture metadata and honest “unverified” reporting. | P3 | Synthetic QA can look real. |
| `skills/b2d-orchestrator/SKILL.md` | Reference the strict validator and required-output registry; clarify dispatch limits. | P2 | Prose routing remains the only gate guard. |
| `core/schemas/qa-report.schema.json` | Add screenshot dimensions, capture metadata, and placeholder detection fields. | P3 | Screenshot QA remains unverifiable. |
| `core/schemas/art-direction.schema.json` | Align concept count and require stronger distinctness fields. | P2 | Schema/contract mismatch persists. |
| `core/templates/client-workspace/` | Add stage-document templates and a gate template if the workflow expects them. | P4 | Operators hand-edit JSON and prose. |
| `tests/run-scenarios.mjs` | Add negative gate tests, contract-output tests, CTA tests, and real QA evidence assertions. | P1–P3 | Regressions go undetected. |
| `tests/scenarios/cafe.json` | Add product photos, reference site, five pages, and goal-aligned CTAs. | P3 | Acceptance fixture does not match the scenario. |
| `tests/scenarios/incomplete-information.json` | Add expected blocking behavior instead of approving through P6. | P2 | False recovery signal. |
| `docs/architecture.md` | Update `B2D_PROJECTS_ROOT`, `init-project.mjs`, stage-skill status, and root layout. | P4 | Documentation drift. |
| `docs/workflow.md` | Replace `new-client` as the primary command; align with current scripts. | P4 | Operator confusion. |
| `README.md` | Add audit docs and any new scripts to the layout/document map. | P4 | Discoverability gaps. |
| `CHANGELOG.md` (root) | Create and maintain a framework change history. | P4 | No framework-level audit trail. |
| `scripts/install-global.mjs` | Derive the skills path from `B2D_HOME`; document symlink assumptions. | P4 | Global install breaks on relocation. |
| `scripts/stage-version.mjs` (new) | Create the next version, draft gate, `revisionOf`, and downstream `needs_review`. | P4 | Manual versioning errors. |
| `scripts/approve-stage.mjs` (new) | Atomically record approval in gate and manifest, append changelog. | P4 | Approval state can diverge. |
| `scripts/check-client-safety.mjs` (new) | Scan client-facing files for internal leakage, secrets, and unlicensed assets. | P4 | Audience policy remains unenforced. |

---

## 11. Preservation rules for the upgrade

Any later milestone must preserve:

1. **No new runtime architecture** — no dashboard, API, database, queue, or background service.
2. **Files as state** — `project.json`, `gate.json`, findings, and stage outputs remain the record.
3. **Human approval as an explicit event** — never auto-approve, never infer approval from silence
   or file creation.
4. **Evidence status discipline** — do not promote `inferred` to `verified` without a source.
5. **Audience separation** — internal material stays internal; client material is curated.
6. **Version preservation** — approved versions are immutable; revisions create new versions.
7. **Workspace isolation** — client workspaces never live inside the framework source tree.
8. **Existing working scripts and schemas** — extend rather than replace where possible.
9. **The thin `/b2d` command** — keep the router thin; detailed procedure belongs in skills and the
   contract.
10. **The current test fixtures** — keep them, but add negative and semantic coverage; do not delete
    passing scenarios.

---

## 12. Audit limitations

- The audit was static plus targeted runtime checks. It did not run a live client engagement or a
  real browser-based visual QA session.
- The OpenCode integration was verified through the running server and filesystem; the internal
  discovery implementation of OpenCode v2.3.0 was not inspected.
- Semantic quality (business correctness, design taste, content quality) is not mechanically
  decidable and remains a human gate.
- The global config contains credentials; values were deliberately not copied into this report.
- No existing file was modified. This report is the only new artifact.

---

## 13. Conclusion

B2D’s foundation is sound: clear contracts, real skills, real scripts, real schemas, working
OpenCode discovery, and a usable client workspace. The architecture should be **preserved and
extended**, not redesigned.

The critical next step is **not** more content generation. It is making the gate and completion
semantics mechanically true, then making the tests prove the negative cases. Until then, every
approval must be independently verified by a human against `gate.json`, `project.json`, and the
contract’s required-output table.

**Final status: PARTIALLY WORKING — suitable for controlled pilot use, not yet gate-safe for
unconditional production reliance.**
