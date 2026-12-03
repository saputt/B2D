---
name: B2D UX Architecture
description: Run P5 UX and Information Architecture for a B2D project. Translate approved business goals and art direction into a sitemap, page hierarchy, user journeys, conversion points, functional requirements, and content requirements. Stop at the human approval gate before P6.
---

# B2D UX Architecture (P5)

You are running **P5 UX and Information Architecture**. The goal is to define how the website
helps real users understand the offer and complete priority tasks. This stage produces structure,
not visual styling or component specifications.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P5)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P4 outputs: `design/art-direction.json`, `design/art-direction-proposal.md`,
   `internal/stages/P4-art-direction/v<N>/`, plus `strategy/brand_interpretation.json`,
   `research/business_analysis.json`, and `research/business_profile.json`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P4 is `approved` in `project.json` and its approved gate exists. If not, stop and
  report the earliest blocker. Do not start P5.
- Confirm a concept was actually selected in the approved P4 decision. A recommendation alone is
  not an approval.
- Read the selected direction and any layout constraints. Do not turn it into visual specs.
- Confirm the decision maker for sitemap and scope. If unavailable, the gate is `blocked`.
- Use the next unused `internal/stages/P5-ux-ia/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## Determine the structure

Decide from business goals, audience needs, content, and the approved direction:

- sitemap;
- page hierarchy;
- content hierarchy;
- user journeys;
- primary and secondary calls to action;
- functional requirements;
- content requirements;
- important conversion points.

Do not begin from a generic template. A café may need Home, Menu, About, and Location; a clinic
may need Services, Practitioners, Patient Information, and Appointment Request. Those are
examples only. The actual sitemap must follow the evidence and business objectives.

### UX principles

1. Every section must have a purpose.
2. Website structure must support business objectives.
3. User journeys must reflect real customer needs.
4. Do not add sections merely because they are common in templates.
5. Do not force every business into the same sitemap.
6. Prioritize mobile user experience.
7. Keep navigation understandable.
8. Avoid unnecessary complexity.

### Page and section requirements

Every page and every major section must record:

- **Purpose** — why it exists.
- **Audience need** — the real need it serves.
- **Content requirements** — what content must exist, not placeholder copy.
- **CTA** — when relevant, with a label, type, and target.
- **Business goal** — the objective the page or section supports.

A page without a distinct purpose is either merged, removed, or explicitly deferred. Explain
deferred pages instead of silently dropping them.

### Journeys and conversion

Map the current understanding from P1–P4 into intended journeys:

- entry points;
- steps, expectations, and friction risks;
- primary and secondary CTAs;
- conversion points and success signals;
- mobile and accessibility implications.

Distinguish a primary conversion from secondary actions. Do not invent analytics or claim
measured behaviour. Label journey assumptions as assumptions.

### Content and scope

- Use the client's language for navigation labels where evidence supports it.
- Mark content as `confirmed`, `supplied`, `draft`, `missing`, `to_create`, or `unknown`.
- Record an owner for every missing content item.
- Do not write final marketing copy or invent proof.
- Record scope changes as change requests; do not silently expand the engagement.
- Treat critical missing content as a dependency that can block build.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/sitemap.schema.json`
- `$B2D_HOME/core/schemas/user-flows.schema.json`
- `$B2D_HOME/core/schemas/page-structure.schema.json`
- `$B2D_HOME/core/schemas/content-requirements.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `experience/sitemap.json`

The page inventory and hierarchy. Every page and major section carries its purpose, audience
need, content requirements, optional CTA, and business goal. `conversionPoints` names the
important actions. Navigation references page IDs, not free-text guesses.

Use stable IDs (`P-01`, `S-01`) and never reuse them within a version.

### `experience/user-flows.json`

Priority journeys with step order, page IDs, expectations, friction risks, conversion point,
success signal, accessibility notes, and evidence references (`R-###`). One flow is
`primaryFlowId`. Include secondary journeys only when they serve a real need.

### `experience/page-structure.json`

Section order and content hierarchy per page. This is **not** a visual layout: no grids, spacing
values, component styles, or interaction specifications. It records which section comes first,
its heading intent, its level, its content items, and its CTA.

### `experience/content-requirements.json`

The content model and page-level content needs:

- content types with fields, ownership, and status;
- required content per page;
- gaps with impact, owner, and status;
- content risks and mitigations.

Use `null`/`unknown` honestly. Do not fill a gap with invented copy, prices, proof, or claims.

### `experience/ux-proposal.md`

A readable proposal for the freelancer and, after curation, the client. Include:

```markdown
# UX and Information Architecture — <Business Name>

## Decision requested
- Pages proposed:
- What must be confirmed:

## Evidence and constraints
- Business objectives:
- Audience needs:
- Approved art direction constraints:
- Research findings used:

## Sitemap
- Page hierarchy:
- Navigation model:
- Pages deliberately not included:

## Page purposes and hierarchy
- For each page: purpose, audience need, sections, CTA, business goal

## User journeys
- Primary journey:
- Secondary journeys:
- Conversion points:

## Functional requirements
- Required functionality:
- Integrations:
- Accessibility and mobile requirements:

## Content requirements
- Content model:
- Missing content and owners:
- Content risks:

## Scope and open questions
- Scope boundaries:
- Change requests:
- Decisions needed:
```

### Stage records

Create in `internal/stages/P5-ux-ia/v<N>/`:

- `sitemap.md` — hierarchy and navigation.
- `page-inventory.md` — page, audience, goal, content, status.
- `user-flows.md` — priority journeys and conversion.
- `content-model.md` — types, fields, ownership, status.
- `requirements.md` — functional, SEO, accessibility, and integration requirements.
- `gate.json` — inputs, outputs, validation, open issues, and approval.

### Client-facing review

Create `client/reviews/ia-review.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — structure review requested
> **Version:** 1
> **Based on:** P5 UX and IA v1
> **Prepared:** <YYYY-MM-DD>
```

Include the proposed sitemap, page purposes, journeys, conversion points, content
responsibilities, scope boundaries, and the exact decisions requested. Omit internal scoring and
raw notes.

## Functional, SEO, accessibility, and mobile requirements

Record only requirements supported by the engagement and evidence:

- forms, booking, ordering, search, filtering, or account needs that are actually required;
- integrations and their dependencies;
- metadata, indexability, and content structure needs;
- keyboard, focus, contrast, motion, and semantic requirements;
- mobile navigation, reading order, tap targets, and performance constraints.

Do not prescribe a CMS, framework, or visual component unless it is a confirmed constraint.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. The validator checks schemas, page/section ID references across the
four experience files, and research-finding references. Then set the gate to `in_review` with
recorded checks. Never set `approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`;
only a human may do that.

Suggested gate checks:

- `schema`
- `every-page-has-purpose-audience-goal`
- `every-section-has-purpose-and-content`
- `primary-journey-covers-conversion`
- `page-and-section-references-resolve`
- `content-gaps-owned`
- `mobile-and-accessibility-addressed`
- `scope-matches-engagement`
- `client-review-curated`

## Present the approval gate

Summarize:

- the actual sitemap and why each page exists;
- pages deliberately excluded or deferred;
- page hierarchy and content hierarchy;
- primary and secondary journeys and conversion points;
- functional, SEO, accessibility, and mobile requirements;
- content requirements, gaps, and owners;
- scope boundaries and any change requests;
- assumptions and unknowns;
- the generated structure (`experience/`,
  `internal/stages/P5-ux-ia/v<N>/`, `client/reviews/`);
- validator result;
- the exact question: approve P5 v<N>, or request changes to the sitemap, sections, or journeys.

Then **stop**. Do not start P6 Design System. Do not treat silence, file creation, or positive
feedback on a different artifact as approval.

## Failure handling

- **P4 not approved or no concept selected:** stop; do not start P5.
- **Missing content:** define a content plan and owner; block build if critical content is
  unavailable.
- **Scope creep:** issue a written change request; do not silently expand.
- **Conflicting audience priorities:** resolve with the decision maker before P6.
- **IA depends on unapproved brand or direction decisions:** return to P3/P4.
- **No evidence for a page or section:** remove it or record why it remains a labelled
  assumption.
