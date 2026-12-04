# Business-to-Design Traceability

**Status:** Adopted for B2D P0–P7
**Audience:** B2D operators, agents, and reviewers
**Scope:** How a business fact becomes a defensible website decision, and how each stage proves the link.

---

## 1. Purpose

B2D must do more than collect business information and produce an attractive site. Every major
design decision must be traceable to one of:

- verified business evidence;
- an explicitly labelled inference;
- a client decision recorded at a gate;
- a documented UX or accessibility requirement.

The chain is:

```text
Business → Evidence → Interpretation → Strategy → Experience → Design → Implementation
```

Skipping a link is a defect, even when the output looks good. “It looks better” is not a
traceable reason. “It answers the customer's stated question about price” is.

This document defines the chain, the identifiers, the required handoffs, the validation rules,
and the failure behavior. `PIPELINE_CONTRACT.md` remains authoritative for stage gates.

---

## 2. Design principles

1. **Evidence first.** A claim enters the record with a source and an evidence status before it
   influences design.
2. **Inference is allowed; pretending is not.** `inferred` is a valid status when reasoning is
   explicit. `inferred` presented as `verified` is a defect.
3. **One decision, one rationale.** Every major choice names the finding, client decision, or
   requirement that justifies it.
4. **No orphan outputs.** A page, section, token, component, or QA check without a business or
   UX reason is removed or explicitly accepted as a low-confidence assumption.
5. **Human approval is the only authority.** Traceability supports a gate; it does not replace
   the human decision.
6. **Preserve history.** Corrections create new findings or versions; they do not rewrite
   approved evidence.

---

## 3. Identifier model

| ID | Owned by | Meaning | Pattern |
| --- | --- | --- | --- |
| `F-###` | Evidence register | A finding in `internal/findings.json`. | `^F-[0-9]{3,}$` |
| `R-###` | P2 research | A research finding in `business_analysis.json`. | `^R-[0-9]{3,}$` |
| `C-##` | P4 | An art-direction concept. | `^C-[0-9]{2,}$` |
| `P-##` | P5 | A page in `sitemap.json`. | `^P-[0-9]{2,}$` |
| `S-##` | P5 | A section; unique within its page. | `^S-[0-9]{2,}$` |
| `UF-##` | P5 | A user flow. | `^UF-[0-9]{2,}$` |
| `CT-##` | P5 | A content type. | `^CT-[0-9]{2,}$` |
| `CMP-##` | P6 | A component. | `^CMP-[0-9]{2,}$` |
| `IX-##` | P6 | An interaction specification. | `^IX-[0-9]{2,}$` |
| `REF-##` | P4 | An analysed reference. | `^REF-[0-9]{2,}$` |
| `FT-##`, `AX-##`, `VQ-##`, `PF-##`, `SS-##`, `RI-##` | P7 | Functional, accessibility, visual, performance, screenshot, and remaining-issue records. | stage schemas |

### Reference rules

- `R-###` findings are the primary research citations used by P3–P5.
- `F-###` is the central register and may be cited by any stage.
- P5 pages and sections are referenced by ID, not by title text.
- P6 components reference approved page IDs through `usedOn`.
- P7 QA records reference approved page IDs through `pagesTested`.
- An ID is never reused for a different item. Superseded items keep their ID and record the
  supersession.

---

## 4. Stage handoffs

Each stage must pass forward both its output and the reasoning that connects it to the prior
stage. The table below is the minimum chain. Additional links are allowed.

| From → To | What must be carried | Where it is recorded |
| --- | --- | --- |
| P0 → P1 | Scope, decision maker, supplied materials, unknowns | `client_profile.json`, `asset-inventory.json`, P0 gate |
| P1 → P2 | Business model, revenue priorities, offer, audiences, behaviour, pain points, differentiation, conversion, operational and content-management constraints, with status | `business_profile.json`, `discovery-report.md`, findings |
| P2 → P3 | Six-dimension findings with source, evidence status, confidence, reasoning, business implication, design implication | `business_analysis.json`, `research-report.md` |
| P3 → P4 | Existing identity, current perception, desired perception, B2D interpretation, visual opportunities and constraints, each tied to findings | `brand_interpretation.json`, `brand-strategy.md` |
| P4 → P5 | Selected concept, creative thesis, business rationale, emotional direction, visual personality, type/colour/photography/layout direction, signature element, risks | `art-direction.json`, decision record |
| P5 → P6 | Page and section objectives, audiences, information priority, content requirements, CTAs, expected actions, journeys, conversion paths, mobile priorities | `sitemap.json`, `user-flows.json`, `page-structure.json`, `content-requirements.json` |
| P6 → P7 | Selected concept ID, tokens, semantic colours, type scale, spacing, grid, breakpoints, components, interaction states, image ratios, accessibility rules | `design-tokens.json`, `typography.json`, `color-palette.json`, `layout-spec.json`, `components.json`, `interaction-spec.json`, `asset-direction.md` |
| P7 → Delivery | Implemented pages, tested flows, evidence, unresolved issues, limitations | `qa-report.json`, `qa-report.md`, `handover-report.md` |

---

## 5. Required traceability by stage

### P1 — Business Discovery

`research/business_profile.json` must capture, in addition to the original fields:

- `businessModel`;
- `revenuePriorities` — which revenue stream matters most, with status;
- `productsServices`;
- `targetAudience`;
- `customerBehavior` — how customers actually discover, decide, and buy, with status;
- `customerProblems` / pain points;
- `differentiation`;
- `websiteObjectives` and `primaryConversion`;
- `operationalConstraints`;
- `contentManagement` requirements.

Every entry is `confirmed`, `observed`, `suggested`, or `unknown`. A client statement is
`observed` unless independently confirmed. Assumptions live in `assumptions`; unknowns live in
`unknowns`.

**Traceability test:** every later page and message can name the P1 audience, offer, or
conversion it serves, and the status of that input.

### P2 — Business Research

`research/business_analysis.json` findings must include all of:

| Field | Purpose |
| --- | --- |
| `finding` | The single claim. |
| `source` | Type, reference, access date. |
| `evidence_status` | `verified`, `observed`, `inferred`, or `unknown`. |
| `confidence` | `high`, `medium`, or `low`. |
| `reasoning` | Why the evidence supports the claim and what it does not prove. |
| `business_implication` | What this means for the business decision. |
| `design_implication` | What this means for content, UX, or later design. |

The six dimensions are fixed: physical environment, products and services, customer experience,
existing visual identity, market and competitors, audience and culture. Each dimension records a
summary and finding IDs, even when the summary is `null` and the finding is `unknown`.

**Traceability test:** no P3 interpretation cites a finding that does not exist; no market claim
exists without a source.

### P3 — Brand Interpretation

`strategy/brand_interpretation.json` must distinguish six things:

1. `currentIdentity` — the existing brand as evidenced.
2. `currentPerception` — how customers currently appear to perceive the business, with evidence
   status and reasoning.
3. `desiredPerception` — the client's desired perception, with its source labelled
   `existing_brand`, `client_desired`, or `b2d_proposed`.
4. `desiredIdentity` — the client's desired identity and its relationship to the current one.
5. `b2dInterpretation` — the evidence-based proposal.
6. `visualOpportunities` / `visualConstraints` — what the evidence permits or forbids.

Every interpretation references at least one `R-###` finding, or is explicitly `inferred` /
`unknown` with reasoning. Desired perception is never presented as measured customer research.

**Traceability test:** existing, current-perception, desired, and B2D-proposed are not conflated;
each has a source and evidence status.

### P4 — Art Direction

`design/art-direction.json` contains exactly three concepts. Each concept must contain:

- creative thesis (`visualThesis`);
- business rationale (`designRationale`);
- emotional direction;
- visual personality;
- typography direction;
- colour strategy;
- photography direction;
- layout composition;
- signature visual element;
- risks and limitations;
- `businessEvidence` finding IDs.

**Distinctness test:** changing only colour and typography is not a different concept. Each
concept must differ in its underlying visual idea, composition logic, or signature device. The
`distinctiveness` field must state the difference against the other concepts, not a generic
claim.

**Traceability test:** every concept cites evidence and gives a business rationale; the selected
concept is recorded by a human and carried forward as `sourceConceptId` in P6.

### P5 — UX and Information Architecture

Every page and section in `experience/sitemap.json` must record:

- `targetAudience`;
- `userObjective`;
- `businessGoal` (business objective);
- `informationPriority`;
- `contentRequirements`;
- `cta` where applicable;
- `expectedUserAction`.

`page-structure.json` repeats the user objective, information priority, target audience, and
expected action for ordered sections. `user-flows.json` records the journey, friction, and
evidence. `content-requirements.json` links content to pages and source findings.

The stage must also define the sitemap, user flows, navigation hierarchy, conversion paths, and
mobile priorities.

**Traceability test:** every page has a reason to exist beyond “websites usually have one”; every
section serves a user and business objective; every CTA resolves to a real page or anchor.

### P6 — Design System

The six `design/*.json` specifications must be specific enough to implement without guessing:

- design tokens;
- colour values and semantic roles;
- typography scale;
- spacing system;
- grid and container rules;
- breakpoints;
- components with anatomy, variants, interaction states, responsive behaviour, accessibility,
  and content rules;
- image ratios and treatment;
- accessibility requirements.

Each design file carries `sourceConceptId`, matching the human-selected P4 concept. Every
component carries a `rationale` explaining the UX or brand decision it implements and lists the
approved pages it is used on.

**Traceability test:** no component exists without a page; no page uses an unspecified component;
no token set contradicts the selected concept or the contrast target.

### P7 — Development and Visual QA

Before implementation, P7 inspects the target repository, detects the framework and dependencies,
reviews existing components, reads the approved specifications, and identifies missing assets or
content. It uses `frontend-design` for visual implementation and `web-design-guidelines` for
code-level review where available.

`delivery/qa-report.json` must cover 390px, 768px, and 1440px, reference existing pages, include
inspected screenshot evidence, and record functional, accessibility, performance, and visual
checks. A `ready` verdict is not allowed while a critical or high issue remains open, and
`publicationReady` may not pass while content readiness or any other quality gate fails.

**Traceability test:** every tested page exists in the approved sitemap; every approved page is
accounted for; every unverified requirement becomes a limitation or remaining issue.

---

## 6. Cross-file validation

`scripts/validate.mjs` enforces these links in addition to JSON Schema validation:

1. `projectId` matches across `project.json` and every structured output.
2. Every `R-###` reference resolves to a finding in `business_analysis.json`.
3. Every sitemap page has a matching page-structure entry and content-requirements entry.
4. Every page-structure section matches a section on its sitemap page, and vice versa.
5. Every CTA target resolves to a known page path, an in-page anchor, or an absolute URL.
6. Navigation and conversion points reference known pages.
7. User-flow steps and conversion points reference known pages.
8. Component `usedOn` pages exist in the approved sitemap.
9. Interaction specifications reference known components.
10. Every design spec's `sourceConceptId` matches the human-selected concept.
11. QA `pagesTested` references approved pages and includes all three required viewport widths.
12. Screenshot evidence exists, is inside the workspace, and is marked inspected for a ready
    verdict.

A validation failure is a stage failure, not a formatting issue.

---

## 7. Worked example

```text
Business observation (P1, observed):
Customers often ask about menu prices before visiting.

Evidence (P2, R-004, observed, medium):
The owner reports repeated price questions; no analytics or review data were supplied.

Interpretation (P3):
Price transparency reduces hesitation; inferred from the stated customer question.

UX implication (P5, P-02 / S-02, user objective):
A visitor must be able to see confirmed prices before contacting the business.

Design implication (P6):
Price uses the body/strong text role with sufficient contrast and is never hidden behind an
interaction.

Implementation requirement (P7):
Every menu item displays a verified price; unknown prices are visibly labelled, not invented.
```

Each step names the one before it. If the price is unknown, the site says so; it does not invent
a number to make the layout work.

---

## 8. Failure handling

| Situation | Required response |
| --- | --- |
| A design decision has no evidence | Remove it, or record it as a labelled assumption and ask the human to accept the risk. |
| Evidence is too thin | Narrow the claim, return to the prior stage, or mark the affected output `unknown`. |
| Research contradicts the client | Record both, identify the decision maker, and resolve before the dependent stage. |
| External skill suggests an unapproved change | Record it as a change request; do not edit the approved artifact. |
| A stage output omits required traceability fields | Validation fails; the gate cannot be approved. |
| An approved output changes | Create a new version, preserve the old one, mark downstream stages `needs_review`. |
| A gate is approved with an open blocking issue | Invalid; reopen or record an explicit accepted exception with a human approver. |

Traceability never justifies fabricating a missing link. A visible gap is better than a false
chain.

---

## 9. Human review checklist

Before approving any stage, confirm:

- [ ] Every major decision names its business, evidence, or UX basis.
- [ ] Every `inferred` item is labelled and reasoned.
- [ ] No `unknown` has been silently filled with a plausible value.
- [ ] The stage carries forward the prior approved decision.
- [ ] IDs resolve across files.
- [ ] The client-facing artifact is curated and contains no internal scoring.
- [ ] The gate records the approver, timestamp, and any accepted exceptions.

If any box cannot be checked, the stage is not ready for approval.

---

## 10. Relationship to external skills

`ui-ux-pro-max`, `frontend-design`, and `web-design-guidelines` may inform a decision but never
create evidence or approve one. Their output is recorded in `external-skills.md` and evaluated
against this chain. See
[`EXTERNAL_SKILL_INTEGRATION.md`](EXTERNAL_SKILL_INTEGRATION.md).

---

## 11. Known limits

- JSON Schema proves structure, not truth. A schema-valid finding can still be wrong.
- Cross-file validation proves references resolve; it cannot prove the reasoning is sound.
- The human reviewer remains responsible for judging whether a rationale actually fits the
  business.
- Synthetic test fixtures exercise the mechanism; they are not evidence about any real client.
