# B2D Known Limitations

**Status:** current as of commit `01dcf42` (2026-12-03)  
**Companion document:** [`testing-report.md`](testing-report.md)

This document records limitations that are known, accepted, or not yet implemented. It is not a
backlog promise. Items marked **acceptance blocker** must be resolved before B2D can be considered
gate-safe for production use.

---

## 1. Acceptance blockers

### 1.1 Approval gates are not fully enforced

The validator accepts states the pipeline contract forbids:

- an approved gate with unresolved blocking `openIssues`;
- an approved gate with a failing validation check;
- an approved downstream stage after an upstream stage is rejected;
- an approved stage after an earlier stage is not approved;
- an approved gate that disagrees with `project.json` (warning only).

Workaround: a human must inspect every gate and the manifest manually. Do not rely on
`validate.mjs` alone to prove that a stage is legitimately approved.

### 1.2 Required outputs are checked from the gate, not from the contract

If a required stage output is omitted from `gate.outputs`, the validator may pass even when the
file is missing. `project-status.mjs` still detects the missing required artifact.

Workaround: run `project-status.mjs --strict` as well as `validate.mjs`, and compare the gate
against the contract's expected-output table.

### 1.3 Manifest and gate can diverge

`gate.json` is the authoritative approval record; `project.json` is a mirror. The validator mostly
warns when they disagree. An agent or human editing one without the other can produce a project
that looks approved in one place and not the other.

Workaround: treat a warning as a failure during review, and reconcile both files before
continuing.

---

## 2. Validation limitations

### 2.1 The validator does not judge meaning

`validate.mjs` checks schemas, references, paths, and some cross-file rules. It does not judge:

- whether a sitemap actually serves the business goal;
- whether a user journey is realistic;
- whether three art-direction concepts are genuinely distinct;
- whether content is well written or strategically correct;
- whether a design is visually good;
- whether a screenshot shows a usable page.

Those remain human gates. A passing validator is necessary, not sufficient.

### 2.2 CTA and route targets are not resolved

Sitemap and page-structure CTA targets are not checked against page paths or section anchors. A
CTA can point to a nonexistent route and still validate. The café fixture contains such a target
(`/offer`).

### 2.3 Screenshot evidence is partly verified

The validator now reads the PNG header and checks that recorded image dimensions match the file,
that images are large enough to be viewport evidence, and that no two screenshots are byte-identical
placeholders. It also requires page IDs, capture method, timestamp, and `inspected: true`.

It still cannot prove that a screenshot was rendered from the deployed build, that the inspector
actually looked at it, or that the image is not a synthetic image of the correct size. The test
fixtures generate correct-size solid-colour PNGs to exercise the mechanism; they are not client
evidence.

### 2.4 Content integrity is recorded, not independently verified

`delivery/content-integrity.json` and the validator enforce status usage, required categories, and
publication consistency. They cannot prove that a recorded `verified` item was genuinely confirmed
by the client, or that a value is accurate. Human review remains responsible for the truth of the
verification.

### 2.5 Evidence status is structurally enforced, not behaviorally exercised

The finding schema and evidence policy define `verified`, `observed`, `inferred`, and `unknown`.
The validator rejects a `verified` finding supported only by `unavailable` sources, but the test
fixtures do not exercise `verified` promotion or demotion. Real projects still depend on human
discipline to avoid inflating status.

### 2.5 Schemas cannot detect unsupported business claims

A schema can require a source field; it cannot tell whether a source actually supports the claim.
The anti-fabrication rules are enforced by skill instructions and human review, not by the
validator.

---

## 3. Automation limitations

### 3.1 The orchestrator is a procedure, not a state machine

`/b2d` and `b2d-orchestrator` define routing and stop conditions in prose. They do not execute a
transactional state machine. If a human or another agent edits project files directly, the
orchestrator's rules can be bypassed.

### 3.2 No stage-version helper

Creating a new version, setting `revisionOf`, writing a draft gate, and marking downstream stages
`needs_review` are manual edits. This is error-prone, especially under time pressure.

### 3.3 No approval command

Approval is recorded by editing `gate.json` and `project.json`. There is no command that validates
the approval event, writes both files atomically, and appends the changelog entry.

### 3.4 No client-facing redaction tool

Audience separation is enforced by instructions, directory checks on gate outputs, and review.
There is no scanner that detects raw internal notes, credentials, personal data, or unlicensed
assets in a client-facing file.

### 3.5 No document templates for stage outputs

The workspace scaffold provides directories and README files, but not full stage document
templates. Each skill describes the expected sections; the agent writes the files.

---

## 4. Test-suite limitations

### 4.1 Fixtures are synthetic

All scenario data is generated. The synthetic approvers exist only so later stages can be
validated. They are not real approvals and must never be copied into client work.

### 4.2 The café fixture does not fully match the acceptance scenario

The acceptance scenario names several interior photographs, several product photographs, and a
visual reference website. The café fixture contains one interior photo, no product photo, and no
reference website. The fixture also requests a five-page site but produces four pages.

### 4.3 Art-direction concepts are superficially distinct

The three café concepts have unique names and theses, but share typography, colour, photography,
and layout direction. The test checks unique names and theses only. This does not prove genuine
creative distinctness.

### 4.4 Screenshot evidence is synthetic

The test harness now writes correct-dimension PNG files (390×844, 768×1024, 1440×900) so the
dimension, duplicate, and metadata checks are exercised. The images are still solid-colour
synthetic files, not browser renders of a real page. They test the mechanism, not visual QA
quality.

### 4.5 Failure scenarios are incompletely covered

The automated suite does not cover:

- a rejected art-direction decision;
- an attempt to skip an approval gate;
- an approved gate with open issues or a failing check;
- a reopened stage with downstream reassessment;
- a `verified` finding;
- an omitted required output.

Some of these were tested manually for this review; see `testing-report.md`.

### 4.6 Incomplete-input fixture proceeds too far

The `incomplete-information` fixture records null goals and a null decision maker, then approves
P0–P6 anyway. This contradicts the P0 contract's blocking rules and gives a false impression that
the workflow safely recovers from a missing objective.

---

## 5. Operational limitations

- **Human availability is required.** No stage can be approved without an explicit human
  decision. Client unavailability blocks progress.
- **No dashboard, server, database, or queue.** All state is files. There is no query UI, no
  notification system, and no relational integrity.
- **Single-operator assumption.** Concurrent edits to the same workspace are not locked. Project
  creation guards against overwriting, but stage files and gates are not transactionally locked.
- **File-based audit trail.** Git is useful but not the client record; the workspace itself must
  preserve approved versions and sources.
- **No autonomous research.** Research quality depends on available sources and human
  verification. Paywalls, geo-blocking, and missing identifiers limit conclusions.
- **No built-in browser or screenshot tooling.** P7 depends on the operator's environment to
  render, capture, and inspect the site.
- **Canonical path assumptions.** Global installation defaults to
  `~/Developer/business-to-design`; alternate checkouts need a symlink or explicit configuration.
- **Documentation drift is possible.** `docs/architecture.md` still describes
  `B2D_CLIENTS_ROOT` as the primary projects-root override and `new-client.mjs` as the primary
  creator, while the implementation prefers `B2D_PROJECTS_ROOT` and `init-project.mjs`.

---

## 6. Intentional scope boundaries

The following are deliberately not part of B2D:

- a web dashboard, backend API, database, or queue;
- autonomous multi-agent orchestration;
- hidden background processes;
- a client-facing application inside the framework repository;
- hosting, deployment, CMS, or analytics provisioning;
- legal, trademark, or licensing advice;
- guarantees that research sources remain accessible or accurate.

Adding any of these would require an explicit scope decision, not an incremental script.

---

## 7. Safe operating guidance

Until the acceptance blockers are fixed:

1. Run both `npm run validate -- <project>` and `npm run project-status -- <project> --strict`.
2. Treat validator warnings as errors.
3. Before approving any stage, verify:
   - the gate status is `in_review`;
   - `validation.passed` is true and every check is `pass`;
   - `openIssues` is empty or contains only explicitly accepted, non-blocking items;
   - `project.json` matches the gate's stage, version, and approval state;
   - no later stage is approved while an earlier stage is not.
4. When rejecting or reopening a stage, immediately mark downstream stages `needs_review` and
   revalidate them.
5. Never treat a `validate.mjs` pass as proof that a design, journey, or screenshot is good.
6. Keep the synthetic scenario approvals out of real client workspaces.
