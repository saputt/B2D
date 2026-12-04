---
name: B2D Visual QA and Development
description: Run P7 Website Development and Visual QA for a B2D project. Inspect the target repository, implement against the approved design system and content, test the rendered site at 390px, 768px, and 1440px, iterate on screenshot evidence, and produce QA and handover reports. Stop at the human approval gate before declaring delivery complete.
---

# B2D Visual QA and Development (P7)

You are running **P7 Website Development and Visual QA**. The goal is to build the client's
actual website against the approved IA, design system, content, and quality bar, then verify the
rendered result rather than trusting source code. This is the final stage before release.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P7)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P6 outputs: `design/design-tokens.json`, `design/typography.json`,
   `design/color-palette.json`, `design/layout-spec.json`, `design/components.json`,
   `design/interaction-spec.json`, `design/asset-direction.md`, and
   `internal/stages/P6-design-system/v<N>/`.
6. The approved P5 outputs: `experience/sitemap.json`, `experience/user-flows.json`,
   `experience/page-structure.json`, `experience/content-requirements.json`, and
   `internal/stages/P5-ux-ia/v<N>/`.
7. The selected direction from `design/art-direction.json`.
8. The released `deliverables/design-system/`.
9. `research/business_analysis.json`, `strategy/brand_interpretation.json`, and
   `research/business_profile.json`.
10. `$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` when using an external specialist
    skill.
11. `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.
12. `$B2D_HOME/docs/quality/CONTENT_INTEGRITY.md`.
13. `$B2D_HOME/docs/quality/VISUAL_QA.md`.
14. `$B2D_HOME/docs/quality/FUNCTIONAL_QA.md`.
15. `$B2D_HOME/docs/quality/PUBLICATION_READINESS.md`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P6 is `approved` in `project.json`, its approved gate exists, and
  `deliverables/design-system/` has been released. If not, stop and report the earliest blocker.
- Confirm final content and assets are approved. Missing critical content means the gate is
  `blocked`; do not fill gaps with invented copy, proof, prices, or claims.
- Build `delivery/content-integrity.json` from the approved content. Every important business
  item records `verified`, `pending_verification`, `sample`, `placeholder`, or `unknown`, plus its
  source, verification date, notes, and intended usage. Sample and placeholder content must never
  be public content. Unknown content keeps `value: null`.
- Confirm hosting, domain, analytics, consent, and integration access, or record exactly what is
  unavailable.
- Confirm agreed browser, device, performance, and accessibility targets.
- Identify the target website repository and its existing stack before proposing changes.
- Use the next unused `internal/stages/P7-build-qa/v<N>/` directory.
- Never assume an arbitrary working directory is the project or the website; resolve both.

## External specialist support

P7 may use two external advisors. They improve craft and review coverage; they do not replace
browser testing, screenshot inspection, or the approval gate.

### `frontend-design`

Use it for visual implementation guidance: composition, type execution, layout rhythm, image
presentation, responsive refinement, and self-critique against generic defaults.

**When to use it:** during implementation of the approved pages, and again when refining visual
issues found in screenshots.

**What to provide:** the approved business context, P4 concept, P5 structure, P6 specifications,
target stack and repository conventions, content/asset status, and the exact pages or components
being implemented. State: “Stay inside the approved direction and system.”

**What to expect:** a compact visual plan, implementation guidance, and a critique of the rendered
or proposed result.

**How to invoke:** load the skill by ID `frontend-design` with the context bundle and the target
pages or components; no script is required. See
`$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` §5.2.

**How to evaluate:** verify fidelity to the approved concept and P6 tokens, responsive behavior,
accessibility, content reality, and stack fit. Reject any new direction, invented content, or
unnecessary dependency. Compare the critique with actual screenshots.

### `web-design-guidelines`

Use it for a code-level review against the bundled Web Interface Guidelines.

**When to use it:** after the implementation is stable and before the final QA verdict, on the
files that implement the site.

**What to provide:** file paths or glob patterns, the review scope, and the approved accessibility,
interaction, and responsive requirements.

**What to expect:** terse `file:line` findings covering accessibility, interaction, responsive
behavior, semantics, and consistency.

**How to evaluate:** read the actual code at each reported location, confirm the finding, classify
severity, and record it in the QA report as an issue or a verified pass. Do not copy findings
blindly; the guideline snapshot may not cover project-specific requirements.

**How to invoke:** load the skill by ID `web-design-guidelines`, read its bundled
`references/command.md` before the review, then provide the target files. See
`$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` §5.3.

**Boundaries:** this is not browser-based functional testing and not screenshot inspection. It
cannot prove that a page renders correctly, that a form submits, or that a layout holds at a
viewport. Those checks remain mandatory.

### If an advisor is unavailable

If `frontend-design` is unavailable, proceed with the approved P6 system and the P7 visual QA
checklist; record the limitation. If `web-design-guidelines` is unavailable, use the manual
accessibility and semantics checklist; record the limitation and do not claim guideline
compliance. Never pretend an external review occurred.

## Before implementation

1. **Inspect the target website repository.** Find its root, package manager, scripts, routing,
   styling approach, test setup, and deployment configuration.
2. **Identify its framework and conventions.** Record the stack, versions, directory structure,
   dependency list, component patterns, data flow, and existing lint/test rules.
3. **Review existing components.** Determine what can be reused, what conflicts with the approved
   design system, and what would be duplicated by a new dependency.
4. **Read the approved specifications.** Use the P4 concept, P5 sitemap and page structure, and P6
   tokens, typography, palette, layout, components, interaction rules, and asset direction as the
   source of truth.
5. **Inspect available assets.** Confirm files, formats, dimensions, ratios, licensing, and
   intended placement. Record missing assets as dependencies.
6. **Identify missing content.** Compare the approved content requirements against what exists.
   Mark `pending_verification`, `sample`, `placeholder`, or `unknown`; do not invent.
7. **Propose an implementation plan.** Cover pages, components, content, assets, integrations,
   environments, testing, and deployment. Obtain freelancer approval for significant changes
   before performing them.

Use the client's selected technology. Do not force Astro, React, Next.js, WordPress, or any other
framework when the project has already established a stack. If the existing stack conflicts with
the approved design system, document the conflict and propose the smallest compatible approach;
do not silently substitute a different stack. Do not add a dependency or change the architecture
unless it is necessary for an approved requirement and the justification is recorded.

## Implementation responsibilities

- Build only the approved pages and sections from the sitemap and page structure.
- Implement the design system tokens and components rather than one-off styles.
- Populate only approved content; keep missing content visibly blocked.
- Implement responsive layouts, navigation, forms, and conversion paths.
- Preserve semantic HTML, keyboard access, focus visibility, labels, and reduced motion.
- Add metadata, canonical/indexing rules, redirects, and legal pages where required.
- Keep credentials, internal notes, and draft material out of the deployed output.
- Record significant deviations and obtain approval rather than absorbing scope changes.

If implementation requires a change to approved design or content, stop and issue a change
request. Do not silently change the direction, add pages, or invent claims.

## Visual QA responsibilities

Inspect the **rendered website**, not only the source code. Start a local or preview build and
verify what a user actually sees.

Every tested page must exist in the approved sitemap, and every approved page must be tested or
explicitly recorded as not delivered. A QA report that omits an approved page is incomplete.

### Screenshot evidence

Capture real browser screenshots with Playwright, Puppeteer, or a documented manual browser
capture. For each screenshot record: stable ID, workspace-relative path, inspected page ID,
viewport name, viewport width and height, actual image width and height, capture method,
timestamp, and `inspected: true` only after you actually looked at it. Never reuse one image across
viewports, record dimensions the PNG does not have, or mark an unopened image as inspected.

### Visual quality

Evaluate visual hierarchy, typography, spacing, composition, image quality, image cropping,
responsive layout, component consistency, CTA visibility, brand consistency, and horizontal
overflow against the approved system and page priorities.

### Responsive quality

Test and record responsive checks at:

- **390px** — mobile.
- **768px** — tablet.
- **1440px** — desktop.

Adjust tests when project requirements demand additional viewport sizes. Do not remove the base
three widths. For each viewport record explicit booleans for horizontal overflow, broken layout,
text clipping, overlapping components, unusable buttons, navigation failures, incorrect image
crops, and inappropriate content order. A check passes only when every flag is false.

### Functional quality

Test navigation links, the mobile menu, CTA buttons, WhatsApp links, maps links, Instagram and
other social links, forms, interactive elements, error states, and image loading. Each test
records a category, method, evidence, timestamp, and `pass`, `fail`, or `not_tested`. Do not claim
a feature works unless it was actually exercised. Navigation and CTA tests are mandatory.

### Accessibility

Check semantic HTML, keyboard navigation, focus visibility, image alternative text, colour
contrast, form labels and errors, reduced motion, and responsive accessibility. Record observations
with method and evidence. Use `web-design-guidelines` where available; document any recommendation
that conflicts with approved business requirements instead of applying it blindly.

### Performance

Inspect image optimisation, unnecessary scripts, layout shifts, excessive dependencies, and
loading behaviour. Measure against the agreed targets and record the tool or method used.

### SEO and launch basics

Check titles, descriptions, heading structure, canonical/indexing rules, redirects, legal pages,
consent, analytics, and any agreed integration.

## Screenshot-based iteration

1. Capture screenshots at each required viewport.
2. Inspect the captured output.
3. Identify issues.
4. Classify severity as `critical`, `high`, `medium`, `low`, or `informational`.
5. Propose fixes.
6. Implement fixes.
7. Capture screenshots again.
8. Repeat until critical and high issues are resolved.

Every issue records its description, affected page, viewport, reproduction steps, evidence,
recommended fix, and status. Store screenshots under
`internal/stages/P7-build-qa/v<N>/screenshots/` and reference their relative paths in
`delivery/qa-report.json`. Do not claim screenshot inspection when screenshots were not actually
captured and inspected. Record inspected evidence honestly; an uninspected screenshot is not
evidence. A screenshot taken before a fix is stale evidence and must be replaced.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/content-integrity.schema.json`
- `$B2D_HOME/core/schemas/qa-report.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `delivery/content-integrity.json`

The content verification register. It records:

- `scope.requiredCategories` — the content categories that actually matter to this project
  (`business_name` is always required; address, contact, hours, product names/prices, social and
  maps links, and claims are included only when the approved scope presents them);
- one item per important business fact, with `id`, `category`, `label`, `value`, `status`,
  `source`, `lastVerifiedAt`, `notes`, `intendedUsage`, and `pageIds`;
- `publicationReadiness` — `ready` or `not_ready`, with blocking item IDs and accepted exceptions;
- `limitations`.

A `ready` readiness requires every required category to have verified public content, no blocking
items, no unverified required item, and honest `unknown` items. Use `docs/quality/CONTENT_INTEGRITY.md`
for the usage rules.

### `delivery/qa-report.json`

The machine-readable QA record. It includes:

- tested viewports with name, width, and height;
- tested page IDs from the approved sitemap;
- functional tests with category, method, evidence, timestamp, and pass/fail/not-tested status;
- accessibility observations with category, method, evidence, and pass/fail/review status;
- classified `issues` with description, page, viewport, reproduction steps, evidence, fix, and
  status, plus legacy `visualIssues`;
- `responsiveChecks` at each required viewport with explicit defect flags;
- performance observations with observed value, target, status, and method;
- screenshot evidence with page ID, viewport and image dimensions, capture method, timestamp, and
  inspected flag;
- six separate `qualityGates`: `contentApproved`, `designApproved`, `visualQaPassed`,
  `functionalQaPassed`, `accessibilityReviewPassed`, and `publicationReady`;
- known limitations;
- remaining issues;
- a verdict of `ready`, `ready_with_accepted_exceptions`, or `not_ready`.

A `ready` verdict requires inspected screenshot evidence at 390/768/1440, passing responsive
checks, passing functional and accessibility checks, a ready content register, every quality gate
passed, and no unresolved critical or high issue. `publicationReady` may not pass while any other
gate, content readiness, or blocking issue fails. If that is not true, use `not_ready`.

### `delivery/qa-report.md`

A readable report covering tested viewports, the six quality gates, functional tests,
accessibility observations, classified issues and fixes, responsive checks, performance
observations, known limitations, remaining issues, and the verdict.

### `delivery/handover-report.md`

Include:

- website overview;
- implemented pages;
- features;
- technology stack;
- asset information;
- deployment instructions;
- known limitations;
- maintenance notes.

The handover report is internal until curated. Do not put credentials or secret values in it.

### Stage records

Create in `internal/stages/P7-build-qa/v<N>/`:

- `build-plan.md` — stack, environments, integrations, and deployment approach.
- `content-migration.md` — content sources, status, and gaps.
- `qa-report.md` — checks, defects, fixes, and evidence.
- `launch-checklist.md` — domain, DNS, analytics, consent, backups, redirects, rollback.
- `handoff.md` — access transfer, editing guidance, support boundaries.
- `external-skills.md` — when an external skill was used or considered: skill ID, resolved path,
  review scope, accepted/rejected findings, evaluation, and limitations.
- `gate.json` — inputs, outputs, validation, open issues, and approval.
- `screenshots/` — captured evidence when screenshots were taken.

### Final website deliverable

Place the production website source or export in `deliverables/website/`. It must be
self-contained, use approved content and licensed assets, and exclude internal research, gate
history, credentials, and draft material.

### Client-facing acceptance

Create `client/reviews/acceptance.md` as a curated record only when the project is actually ready
for acceptance. It states what was delivered, the approved scope, known accepted exceptions, and
what the client is accepting. Do not create it as a substitute for QA.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. The validator checks the content-integrity schema and usage rules, the
QA report schema, required viewport widths, tested page references, screenshot dimensions and
duplicates, screenshot paths, classified issues, responsive checks, functional category coverage,
quality-gate dependencies, ready-verdict claims, token and output existence, and gate consistency.
Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `stack-and-conventions-recorded`
- `content-integrity-recorded`
- `content-and-assets-approved`
- `pages-match-approved-sitemap`
- `responsive-qa-390-768-1440`
- `functional-flows-tested`
- `accessibility-checked`
- `performance-measured`
- `screenshots-captured-and-inspected`
- `issues-classified-and-tracked`
- `quality-gates-assessed-separately`
- `frontend-design-review-evaluated`
- `web-guidelines-review-evaluated`
- `external-support-recorded`
- `no-critical-or-high-open-issues`
- `metadata-seo-redirects-legal-checked`
- `launch-and-rollback-documented`
- `handover-complete`
- `no-internal-or-credential-leakage`

## Present the approval gate

Summarize:

- target repository, stack, and implementation plan;
- implemented pages and features;
- content integrity status and required categories, including unknown and accepted items;
- tested viewports and browsers;
- functional, accessibility, and performance results;
- classified issues by severity, fixes, and remaining issues;
- each of the six quality gates and its evidence;
- screenshot evidence and whether it was inspected;
- known limitations and accepted exceptions;
- launch, rollback, and handover status;
- the generated files (`internal/stages/P7-build-qa/v<N>/`, `delivery/`,
  `deliverables/website/`, and `client/reviews/acceptance.md` when created);
- validator result;
- the exact question: approve P7 v<N> and authorize launch/handoff, or request changes.

Then **stop**. Do not declare the client project completed. Do not launch publicly, transfer
credentials, or create a final acceptance record without explicit human approval. Silence, file
creation, or positive feedback on a different artifact is not approval.

## Failure handling

- **P6 not approved or design system not released:** stop; do not start P7.
- **Missing content or access:** hold launch; gate is `blocked`.
- **Defect found after QA:** fix it, rerun affected checks, and create a new version if the
  approved output changes.
- **Scope change during build:** issue a change request; do not absorb it silently.
- **Critical or high issue remains:** do not claim production readiness.
- **Unverified content remains:** do not pass `contentApproved` or `publicationReady`; record the
  blocking item and hold publication.
- **Launch failure:** follow the rollback plan and record the incident.
- **Post-launch fixes:** create a new P7 version; preserve the released version.
- **Unapproved claims or assets:** remove them and return to the relevant stage.
- **`frontend-design` unavailable:** proceed with the approved P6 system and P7 visual QA;
  record the missing skill and the limitation. Do not claim its critique occurred.
- **`web-design-guidelines` unavailable:** run the manual accessibility and semantics checklist;
  record the missing skill and limitation, and do not claim guideline compliance.
- **External review conflicts with approved design or tests:** the approved system and verified
  browser evidence win; record the conflict and reject the recommendation.
