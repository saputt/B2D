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

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P6 is `approved` in `project.json`, its approved gate exists, and
  `deliverables/design-system/` has been released. If not, stop and report the earliest blocker.
- Confirm final content and assets are approved. Missing critical content means the gate is
  `blocked`; do not fill gaps with invented copy, proof, prices, or claims.
- Confirm hosting, domain, analytics, consent, and integration access, or record exactly what is
  unavailable.
- Confirm agreed browser, device, performance, and accessibility targets.
- Identify the target website repository and its existing stack before proposing changes.
- Use the next unused `internal/stages/P7-build-qa/v<N>/` directory.
- Never assume an arbitrary working directory is the project or the website; resolve both.

## Before implementation

1. **Inspect the target website repository.** Find its root, package manager, scripts, routing,
   styling approach, test setup, and deployment configuration.
2. **Identify its framework and conventions.** Record the stack, versions, directory structure,
   component patterns, data flow, and existing lint/test rules.
3. **Read the approved design specifications.** Use the P6 tokens, typography, palette, layout,
   components, interaction rules, and asset direction as the source of truth.
4. **Inspect available assets.** Confirm files, formats, dimensions, licensing, and intended
   placement. Record missing assets as dependencies.
5. **Identify missing content.** Compare the approved content requirements against what exists.
   Mark `missing`, `to_create`, or `unknown`; do not invent.
6. **Propose an implementation plan.** Cover pages, components, content, assets, integrations,
   environments, testing, and deployment. Obtain freelancer approval for significant changes
   before performing them.

Use the client's selected technology. Do not force Astro, React, Next.js, WordPress, or any other
framework when the project has already established a stack. If the existing stack conflicts with
the approved design system, document the conflict and propose the smallest compatible approach;
do not silently substitute a different stack.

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

### Visual quality

Evaluate typography, colour consistency, spacing, alignment, composition, image quality, visual
hierarchy, and design consistency against the approved system.

### Responsive quality

Test at:

- **390px** — mobile.
- **768px** — tablet.
- **1440px** — desktop.

Adjust tests when project requirements demand additional viewport sizes. Do not remove the base
three widths.

### Functional quality

Test navigation, links, buttons, forms, interactive elements, mobile navigation, and the
important conversion flows from P5. Submit forms and verify success and error states.

### Accessibility

Check semantic HTML, keyboard navigation, focus visibility, image alternative text, colour
contrast, form labels, and reduced motion. Do not infer accessibility from the source alone when
the rendered result can be tested.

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
4. Classify severity as `critical`, `major`, or `minor`.
5. Propose fixes.
6. Implement fixes.
7. Capture screenshots again.
8. Repeat until critical and major issues are resolved.

Store screenshots under `internal/stages/P7-build-qa/v<N>/screenshots/` and reference their
relative paths in `delivery/qa-report.json`. Do not claim screenshot inspection when screenshots
were not actually captured and inspected. Record inspected evidence honestly; an uninspected
screenshot is not evidence.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/qa-report.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `delivery/qa-report.json`

The machine-readable QA record. It includes:

- tested viewports with name, width, and height;
- tested page IDs from the approved sitemap;
- functional tests with pass/fail/not-tested status;
- accessibility observations with pass/fail/review status;
- visual issues with severity, evidence, status, and fix;
- performance observations with observed value, target, status, and method;
- screenshot evidence with path, viewport, timestamp, and inspected flag;
- known limitations;
- remaining issues;
- a verdict of `ready`, `ready_with_accepted_exceptions`, or `not_ready`.

A `ready` verdict requires screenshot evidence, inspected screenshots, no failing functional,
accessibility, or performance checks, and no unresolved critical or major visual or remaining
issue. If that is not true, use `not_ready`.

### `delivery/qa-report.md`

A readable report covering tested viewports, functional tests, accessibility observations,
visual issues and fixes, performance observations, known limitations, remaining issues, and the
verdict.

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

Fix every error and re-run. The validator checks the QA report schema, required viewport widths,
tested page references, screenshot paths, ready-verdict claims, token and output existence, and
gate consistency. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `stack-and-conventions-recorded`
- `content-and-assets-approved`
- `pages-match-approved-sitemap`
- `responsive-qa-390-768-1440`
- `functional-flows-tested`
- `accessibility-checked`
- `performance-measured`
- `screenshots-captured-and-inspected`
- `no-critical-or-major-open-issues`
- `metadata-seo-redirects-legal-checked`
- `launch-and-rollback-documented`
- `handover-complete`
- `no-internal-or-credential-leakage`

## Present the approval gate

Summarize:

- target repository, stack, and implementation plan;
- implemented pages and features;
- content and asset status, including missing items;
- tested viewports and browsers;
- functional, accessibility, and performance results;
- visual issues found, severity, fixes, and remaining issues;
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
- **Critical or major issue remains:** do not claim production readiness.
- **Launch failure:** follow the rollback plan and record the incident.
- **Post-launch fixes:** create a new P7 version; preserve the released version.
- **Unapproved claims or assets:** remove them and return to the relevant stage.
