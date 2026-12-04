# B2D Integration and Acceptance Testing Report

> **Historical record.** This report describes the framework at commit `01dcf42`. Later upgrade
> milestones changed some findings, notably screenshot validation (real PNG dimensions and
> duplicate detection) and the content/QA model. It is preserved as an audit snapshot; use
> [`known-limitations.md`](known-limitations.md) and the current validator for present behavior.

**Date:** 2026-12-03  
**Framework commit:** `01dcf42`  
**Tested with:** Node.js v22.23.5, npm 10.9.9, OpenCode v2.3.0  
**Test subject:** fictional café project **Kopi Senja** (Bandung, Indonesia)  
**Data:** synthetic fixtures only. No real client data was used.

---

## 1. Verdict

**Acceptance status: NOT ACCEPTED for unconditional sign-off.**

The workflow is coherent and usable, and most structural criteria pass. However, a critical
acceptance criterion fails: **approval gates are not reliably enforced**. The validator accepts
inconsistent approval states, including downstream stages approved after an upstream stage was
rejected, an approved gate with unresolved open issues, and an approved gate carrying a failing
validation check.

The framework is suitable for **continued controlled pilot use**, but it must not be presented as
a complete, gate-safe system until the critical items in section 8 are fixed.

| Acceptance criterion | Result |
| --- | --- |
| 1. Global command is discoverable | **Pass** |
| 2. Skills are discoverable | **Pass** |
| 3. Project workspace is isolated | **Pass** |
| 4. Every stage has an explicit contract | **Pass** |
| 5. Every stage has defined outputs | **Pass** |
| 6. Schemas validate structured outputs | **Partial** — schemas work, but validation does not cover all contract rules |
| 7. Evidence status is preserved | **Pass** — status model works; `verified` is not exercised by fixtures |
| 8. Approval gates work | **Fail** — inconsistent approved states pass validation |
| 9. Project status is accurate | **Partial** — accurate for normal state; manifest/gate drift is only warned |
| 10. Workflow recovers from incomplete inputs | **Partial** — unknowns are recorded, but blocking conditions can still be approved |

The failed criterion is critical because approval is the central control that prevents the agent
from advancing unaudited work. A workflow that can validate a rejected stage with later stages
still approved is not gate-safe.

---

## 2. Method

The review combined:

1. **Static review** of `AGENTS.md`, `PIPELINE_CONTRACT.md`, all four documents in `docs/`,
   all nine skills, all nineteen schemas, the command file, and all scripts.
2. **Discovery checks** against the running OpenCode server for `/b2d` and every `b2d-*` skill.
3. **Automated tests**: `npm run test:scripts` and `npm run test:scenarios`.
4. **Deterministic workflow checks** on a fresh Kopi Senja workspace: creation, asset import,
   status, listing, schema validation, and artifact validation.
5. **Manual gate and failure tests** on copies of the completed Kopi Senja fixture, including
   rejected stages, skipped gates, open issues, failing checks, invalid JSON, and stage revision.

The automated scenario suite uses a synthetic approver for P0–P6 so later stages can be
validated. Those approvals are fixtures, not evidence of real human approval.

---

## 3. Automated test result

```text
PASS utility scripts (project creation, duplicates, status, schemas, listing, errors)
PASS cafe (Kopi Senja)
PASS clinic (Klinik Sehat Bersama)
PASS incomplete-information (Rumah Jahit Ibu Sari)
PASS instagram-only (Roti Rumahan Maya)
PASS no-logo (Bakery Tepi Jalan)
PASS restaurant (Warung Nusa)

6 scenarios passed.
```

The suite confirms that the shipped fixtures validate. It does **not** prove that the fixtures are
semantically adequate or that gate semantics are enforced; sections 5–7 document where the
fixtures pass while the underlying workflow check fails.

---

## 4. Complete workflow tests

### Test 1 — Command discovery: **Pass**

`/b2d` is discoverable from an unrelated directory:

```text
opencode api get '/api/command?location%5Bdirectory%5D=%2Ftmp'
→ b2d — Business-to-Design entry point for new or existing client projects
```

The command is a thin router: it loads `b2d-orchestrator` and does not duplicate the workflow.

### Test 2 — Intake: **Pass, with the limits below**

- A fresh Kopi Senja workspace was created with `init-project.mjs`.
- The slug normalized to `kopi-senja`.
- `project.json` initialized all eight stages as `not_started` with no approved version.
- Five supplied materials (logo, interior photo, product photo, menu, reference link) were
  imported with `asset-add.mjs`; IDs, checksums, categories, and inspection method were recorded.
- Adding the same logo twice returned the existing asset instead of duplicating it.
- The originals were copied, not modified.
- `validate.mjs` and `project-status.mjs` both succeeded on the fresh workspace.

The intake interview itself is defined conversationally in `b2d-intake`; it was reviewed, not
executed against a live client. The deterministic project and asset handling works.

### Test 3 — Discovery: **Pass**

`b2d-discovery` targets business model, offer, audience, positioning, objectives, conversion, and
functional requirements; it uses an adaptive planner and explicitly separates current state from
desired state. The café fixture records a website objective, primary conversion, audience, and
offer. `interview-plan.mjs --category cafe` returns café-specific topics and skips known ones.

### Test 4 — Research: **Pass, with a coverage gap**

- `b2d-research` defines six dimensions and the four evidence statuses.
- The café fixture records `observed` research findings and `unknown` gaps.
- Brand interpretation uses `inferred` interpretations and `observed` client statements.
- `unknown` is preserved rather than filled in when evidence is absent.

The automated fixtures never contain a `verified` finding. The schema and policy support
`verified`, but the suite does not prove that promotion and source rules work for that status.
That is a test-coverage gap, not a demonstrated product failure.

### Test 5 — Brand interpretation: **Pass**

Every tested brand interpretation resolves its `R-###` references to existing research findings.
The validator rejects unknown research IDs. The fixtures keep current identity, desired identity,
and the B2D interpretation distinct. No invented history, awards, or testimonials were found in
the café outputs.

### Test 6 — Art direction: **Partial**

The structured contract is correct: exactly three concepts, a recommendation, and a pending or
approved decision. The café fixture records three names and three different visual theses.

However, the fixture concepts are **not genuinely distinct** in the sense required by the skill:

- C-01, C-02, and C-03 have the same typography direction.
- They have the same colour strategy.
- They have the same photography direction.
- They have the same layout philosophy.
- Only the thesis text and the name inserted into the signature element differ.

The automated test checks only that names and theses are unique. It does not check the ten
required concept dimensions for real difference. The skill says changing only palette or type is
not a distinct concept; the fixture is close to that failure mode.

**Result:** contract pass, creative distinctness not verified. A real client run must not rely on
this fixture as proof that three genuine directions were produced.

### Test 7 — UX and information architecture: **Partial**

Structural checks pass:

- Four café pages exist with page IDs, purposes, audiences, and goals.
- User flows reference existing pages and conversion points.
- Page structure and content requirements resolve against the sitemap.
- Components later reference the same page IDs.

The concrete café fixture still has a business-goal mismatch:

- The primary conversion is “Get directions or message the café via WhatsApp.”
- The primary flow ends on the Contact page.
- The Contact page contains a contact form and contact details, but no directions or WhatsApp
  action.
- Several CTAs target `/offer`, which is not a page in the sitemap.

The validator does not resolve CTA targets or page paths, so this mismatch passes. The sitemap is
therefore internally referentially valid but not demonstrably aligned with the stated business
goal.

### Test 8 — Design system: **Pass**

The fixture design system is implementable and internally consistent at the level the validator
can check:

- Tokens use `category.name` names and reference existing token files.
- Typography defines families, weights, scale, headings, and responsive rules.
- Colour roles have HEX values; recorded contrast ratios match recomputed values and pass.
- Layout includes container, grid, spacing, breakpoints, and responsive rules.
- Components reference existing pages and include states, anatomy, accessibility, and content
  rules.
- Interactions reference existing components.
- Every design file traces to the selected concept.

Typography families are marked `planned`, not claimed as licensed. That is honest. Human review is
still required for visual quality; the validator checks mechanics, not taste.

### Test 9 — Development and visual QA: **Partial**

The P7 skill defines a practical workflow: inspect the target repository, implement against P6,
test 390/768/1440, capture and inspect screenshots, classify issues, rerun checks, prepare launch
and handover records, and stop for human approval. The fixture QA report covers all four pages,
the three required viewports, functional checks, accessibility, performance, and a `ready`
verdict. The P7 gate correctly remains `in_review`, and `client/reviews/acceptance.md` is not
created before approval.

The acceptance test itself is not credible visual QA:

- The fixture screenshots are synthetic 1×1 PNG files written by the test harness.
- The report nevertheless marks them `inspected: true`.
- The validator checks only that the files exist and that the boolean is true.

The fixture notes this limitation in `knownLimitations`, which is honest, but the automated suite
must not be read as proof that rendered-page QA works. The workflow is specified; screenshot QA
was not genuinely exercised.

---

## 5. Failure-scenario results

| Scenario | Result | Evidence |
| --- | --- | --- |
| Missing logo | **Pass** | `no-logo` scenario and inspection of brand/design outputs found no invented logo. |
| No available photos | **Partial** | Missing assets are marked as dependencies in `asset-direction.md`, but the brand says “Client photography only” and concepts say “Real supplied subjects” even when no photos exist. |
| Incomplete client brief | **Fail** | The `incomplete-information` fixture has a null website goal and null decision maker, yet P0–P6 are approved and P7 is in review. |
| Missing website objective | **Fail** | `websiteGoal` is null and `websiteObjectives` is empty, but the workflow proceeds and produces a `ready` QA verdict. P0 failure handling says a missing decision maker or scope blocks P1. |
| Invalid JSON | **Pass** | `validate.mjs` and `project-status.mjs` both exit non-zero with a readable JSON parse error. |
| Rejected art direction | **Fail** | Setting P4 to `rejected` and `currentStage` to P4 while leaving P5–P7 approved still produced `PASS` from the validator. |
| Repeat a previous stage | **Pass, structural** | A P4 v2 with `revisionOf: 1`, P4 `in_progress`, and P5–P7 `needs_review` validated; P4 v1 and its approval remained untouched. |
| Attempt to skip an approval gate | **Fail** | Setting P0 to `in_progress` while leaving P1–P7 approved produced `PASS` with only a warning about the manifest mismatch. |

### 5.1 Reproduced gate-integrity failures

These tests used copies of the validated Kopi Senja workspace.

**A. Approved gate with unresolved open issues**

- Added a blocking issue to the approved P5 gate.
- `validate.mjs` returned `PASS`.

Expected: an approved gate with an unresolved blocking issue must fail validation. The contract
requires open issues to be resolved or explicitly accepted, and a blocking issue must not be
approved.

**B. Approved gate with a failing validation check**

- Added `{ "id": "contrast-verified", "status": "fail" }` to the P6 gate.
- `validate.mjs` returned `PASS`.

Expected: validation checks must all pass, or the gate must not be approved. The validator checks
only the top-level `validation.passed` boolean.

**C. Rejected upstream stage with approved downstream stages**

- Set P4 to `rejected`, cleared its approved version, and set `currentStage` to P4.
- Left P5, P6, and P7 as they were.
- `validate.mjs` returned `PASS`.

Expected: an approved downstream stage cannot remain approved under a rejected upstream stage;
the affected stages must be `needs_review`, revalidated, or re-approved.

**D. Skipped approval gate**

- Set P0 to `in_progress` and `approvedVersion` to 0 while leaving P1–P7 approved.
- `validate.mjs` returned `PASS` and printed only a warning:
  `P0 v1: gate is approved, but project.json approvedVersion is 0`.

Expected: a manifest/gate mismatch is an error, and no later stage may be approved while an
earlier stage is not approved.

**E. Required output omitted from the gate**

- Removed `research/discovery-report.md` from the P1 gate outputs and deleted the file.
- `validate.mjs` returned `PASS`.
- `project-status.mjs` correctly reported it as missing.

Expected: the validator should check the contract's required outputs for each stage, not only the
outputs the gate happens to list.

---

## 6. Additional checks

| Check | Result |
| --- | --- |
| Create project, normalize slug, initialize stages | Pass |
| Refuse duplicate project without overwriting | Pass |
| Refuse workspace inside framework source tree | Pass |
| Import assets with provenance and checksum | Pass |
| Preserve original supplied assets | Pass |
| Idempotent duplicate asset handling | Pass |
| `project-status` on normal project | Pass |
| `project-status --strict` missing artifacts | Pass |
| `list-projects` read-only | Pass |
| `validate --schema` and `--artifact` | Pass |
| Missing project directory handling | Pass |
| Global installer preserves unrelated config | Pass |
| Global installer idempotent | Pass |
| Invalid JSON handling | Pass |
| Revision of an approved stage with preservation | Pass, manual |
| Rejection/skip enforcement | **Fail** |

---

## 7. Architectural weaknesses

1. **Two sources of truth are not reconciled as errors.** `gate.json` is authoritative, but
   `project.json` is only a mirror. The validator mostly warns when they disagree, so an agent can
   continue with a false status.
2. **Approval semantics are not enforced.** The gate schema allows a gate to be `approved` while
   `openIssues` is non-empty or a check is `fail`. The validator does not apply the contract's
   definition of stage completion.
3. **Stage sequencing is file-by-file, not state-by-state.** The validator checks the current
   stage's prior stages but does not reject later stages that remain approved after an earlier
   stage is rejected, blocked, or reopened.
4. **Contract outputs are not validated against the contract.** The validator trusts the gate's
   declared output list. Omitting a required output from the gate hides it from validation.
5. **Meaningful design and UX checks remain human-only.** Genuine concept distinctness, business
   goal alignment, content quality, and screenshot inspection cannot be proven from the current
   files. The test suite sometimes implies more verification than it performs.
6. **Evidence promotion is not exercised.** The model supports `verified`, but no fixture proves
   the promotion/demotion rules in practice.
7. **Screenshot QA is not verifiable.** A 1×1 placeholder image with `inspected: true` satisfies
   the validator. There is no image dimension, render log, or capture-tool evidence.
8. **Client-facing leakage is policy-only.** Curation is enforced by skill instructions and
   audience checks on gate outputs, not by a redaction or leak scanner.

---

## 8. Missing functionality

- A stage-version helper that creates `v<N>/gate.json`, sets `revisionOf`, and marks downstream
  stages `needs_review`.
- A strict validation mode that fails on manifest/gate drift, gate open issues, failing checks,
  and illegal downstream approvals.
- Contract-aware required-output validation per stage.
- CTA target and route resolution (page paths, section anchors, external links).
- Screenshot evidence validation (dimensions, capture metadata, non-placeholder check).
- A `project-status` mode that cross-checks gates rather than trusting `project.json`.
- Automated tests for rejected stages, skipped gates, gate open issues, failing checks, revision,
  all four evidence statuses, and omitted required outputs.
- Stage document templates beyond the workspace scaffold.
- A client-facing redaction/leak checklist generator.
- A deterministic way to create the next stage version and record the approval event.

---

## 9. Recommended improvements

### Priority 1 — gate integrity (required before acceptance)

1. Make manifest/gate disagreement an **error**, not a warning.
2. Reject an approved gate when `validation.passed` is false, any check is `fail`, approval
   fields are missing, or a blocking open issue is unresolved.
3. Reject any stage approved after an earlier stage that is not `approved`.
4. When a stage is `rejected`, `blocked`, or reopened, require all downstream stages to be
   `needs_review` or otherwise revalidated.
5. Validate the contract's required outputs independently of what the gate lists.
6. Add regression tests for all five reproduced failures in section 5.1.

### Priority 2 — test credibility

7. Replace synthetic 1×1 screenshots with real rendered captures, or mark visual QA as untested
   and require `not_ready` until real captures exist.
8. Strengthen the art-direction fixture so concepts differ in composition, type behaviour, colour
   logic, photography, and spatial logic, not only in the thesis sentence.
9. Align the café fixture's primary conversion with the Contact page content and remove the
   `/offer` CTA target or add the corresponding page.
10. Add a fixture with a `verified` finding, a rejected gate, a reopened stage, and a genuinely
    missing image set.
11. Add a cafe fixture that includes several product photos and the visual reference site named
    in the acceptance scenario.

### Priority 3 — operator support

12. Add a `stage-version` helper and a gate template to reduce hand-edited JSON.
13. Add CTA/route resolution to the validator.
14. Add a strict `project-status --check-gates` mode.
15. Add a client-facing leak scan and a documentation drift check.
16. Update `docs/architecture.md` (it still describes `B2D_CLIENTS_ROOT` first and calls
    `new-client.mjs` the primary creator).

---

## 10. Conclusion

B2D is a well-structured, evidence-oriented workflow with clear stage contracts, useful scripts,
and thoughtful audience separation. The complete Kopi Senja fixture runs end to end and validates.

It is **not yet acceptable as a gate-safe production workflow** because approval semantics are
not enforced when the files are inconsistent. The most important next step is not more design
content; it is making the validator and status tools reject illegal approval states and making
the acceptance fixtures prove the behaviors they claim to test.

Until then, use B2D only with a human who independently checks `gate.json`, `project.json`, and
open issues before accepting any stage.
