# B2D Pipeline Contract

**Version:** 1.0.0  
**Status:** Foundation  
**Authority:** This document defines the stage contracts for the Business-to-Design workflow. When another document conflicts with this contract, this contract wins.

---

## 1. Contract purpose

B2D is a sequential, evidence-driven workflow for freelance website work. It exists to make sure the freelancer understands the client's actual business before making brand, design, UX, or build decisions.

This contract defines:

- the eight stages, P0 through P7;
- required and optional inputs;
- processing responsibilities;
- expected outputs and audience;
- validation and approval gates;
- failure handling and next-stage dependencies;
- repeatability, versioning, and preservation rules.

It does **not** define a web application, database, background service, or autonomous agent system. B2D is operated through OpenCode using files and explicit human decisions.

---

## 2. Core model

### 2.1 Workspace

Every client gets one independent workspace. By default it lives under the Git-ignored
`projects/` directory at the framework root, addressed as an independent project; it may also
live at any path outside the framework tree. A workspace contains:

```text
<workspace>/
├── project.json                 # stage state machine
├── AGENTS.md                    # workspace operating rules
├── client/                      # curated client-facing material
├── inputs/                      # internal intake brief, assets, inventory
├── research/                    # internal structured profiles and discovery report
├── strategy/                    # internal brand interpretation and messaging platform
├── design/                      # internal art direction concepts and selection
├── experience/                  # internal sitemap, journeys, page structure, content
├── delivery/                    # internal P7 QA report, handover record, screenshots
├── internal/
│   ├── findings.json            # evidence register
│   ├── sources/                 # supplied and captured source material
│   ├── stages/<stage>/v<N>/     # stage outputs + gate.json
│   └── approvals/               # optional verbatim approval copies
├── deliverables/                # final design-system and website output
└── archive/                     # preserved historical revisions
```

Framework files never live in a client workspace. Client files never live in the framework repository.

### 2.2 Stage

A stage is one bounded unit of work with an explicit input/output contract. Stages are numbered P0 to P7 and must be completed in order.

### 2.3 Stage version

Every attempt at a stage is written to a new version directory:

```text
internal/stages/<stage-id>/v1/
internal/stages/<stage-id>/v2/
```

A version directory contains the stage's outputs and one `gate.json`. Approved versions are immutable. Revisions create a new version.

### 2.4 Gate

`gate.json` is the authoritative record for one stage version. It records inputs, outputs, validation checks, open issues, and the human approval decision. Schema: `core/schemas/stage-gate.schema.json`.

Gate status values:

| Status | Meaning |
| --- | --- |
| `draft` | Work in progress; not ready for review. |
| `in_review` | Validation complete; awaiting human decision. |
| `approved` | Human approved this version. Immutable. |
| `rejected` | Human rejected this version; a new version is required. |
| `blocked` | Cannot proceed because required input or access is missing. |
| `superseded` | An abandoned draft or non-approved attempt replaced by a newer version. Approved versions are preserved untouched. |

### 2.5 Project state

`project.json` records, for each stage:

- `status`: `not_started`, `in_progress`, `in_review`, `approved`, `rejected`, `blocked`, or `needs_review`;
- `currentVersion`: the version currently being worked on, or `0`;
- `approvedVersion`: the approved version, or `0`.

`currentStage` points at the earliest stage that is not approved. A stage is complete only when its gate is approved by a human.

### 2.6 Finding

A finding is one evidence-backed business statement. Every important finding is recorded in `internal/findings.json` with:

- stable ID (`F-001`, `F-002`, …);
- stage where it was established;
- category;
- statement;
- one or more sources;
- evidence status: `verified`, `observed`, `inferred`, or `unknown`;
- confidence: `high`, `medium`, or `low`;
- design implication;
- whether it may be used in client-facing material;
- the timestamp when it was recorded.

See `docs/evidence-policy.md`.

---

## 3. Universal stage rules

These rules apply to every stage.

### 3.1 Sequence and gating

1. P0 starts a new workspace.
2. Stage `Pn` may start only when `P(n-1)` has an approved version, except P0.
3. One stage is active at a time.
4. No stage may be skipped, merged, or marked complete for convenience.
5. A stage may be reopened only through the change-control process in section 6.
6. `currentStage` is the earliest stage whose `status` is not `approved`.

### 3.2 Inputs

Every stage must record its inputs in `gate.json`:

- `project_manifest` — `project.json`;
- `stage_output` — an approved prior-stage output;
- `client_input` — supplied files, messages, or confirmations;
- `research_source` — captured external evidence;
- `approval` — a prior gate or written confirmation;
- `other` — anything else material.

A required input that is unavailable must be recorded as missing. The stage then becomes `blocked`, or proceeds only with a documented exception in `openIssues` and explicit human acceptance.

### 3.3 Outputs and audience

Every output has exactly one audience:

| Audience | Location | Sharing |
| --- | --- | --- |
| `internal` | `internal/`, `inputs/`, `research/`, `strategy/`, `design/`, `experience/`, `delivery/` | Never shared directly. |
| `client` | `client/` | Client-safe only after approval or when clearly marked draft. |
| `deliverable` | `deliverables/` | Final output, released only when approved. |

Internal notes must be curated into a separate client-facing document. Do not copy raw notes, scoring, unverified claims, or open questions into `client/`.

A client-facing output marked "after approval" in a stage table means it is released to the client after approval. The curated draft must already exist, be listed in `gate.json`, and pass validation before the approval request is made; approval then authorizes its release.

### 3.4 Validation

Before a gate may move to `in_review`:

1. All required outputs exist at their recorded paths.
2. `node scripts/validate.mjs <workspace>` passes.
3. The stage-specific validation checklist in this contract is complete.
4. Open issues are either resolved or explicitly listed for human acceptance.
5. No internal artifact is presented as a client deliverable.

Validation is recorded in `gate.json` with check IDs and pass/fail status.

### 3.5 Approval

A gate may be approved only when:

- the gate status is `in_review`;
- validation passed;
- required outputs exist;
- the human decision is explicit;
- `approval.approvedBy` and `approval.approvedAt` are recorded;
- `project.json` is updated after approval.

The agent may draft gates and request approval. The agent may not approve its own work or infer approval from silence, file creation, or positive feedback on a different artifact.

### 3.6 Evidence

Every material business claim used in a stage must be traceable to a finding. If a claim cannot be supported, it is recorded as `unknown`, not filled in. Inferences must remain labelled as inferences.

### 3.7 Preservation

Before revising an approved output:

- create a new version directory with `revisionOf` pointing at the approved version;
- leave the approved version and its gate untouched;
- copy supporting context into `archive/<stage>/v<N>-<date>/` if the workspace needs an
  explicit archive copy;
- record the reason for revision.

No approved gate, finding, source, or client confirmation is ever deleted. Approved versions
are historical records, not drafts to be rewritten.

### 3.8 External specialist skills

B2D may use external OpenCode skills as specialist advisors at P4–P7:

- `ui-ux-pro-max` at P4, P5, and P6;
- `frontend-design` at P6 and P7;
- `web-design-guidelines` at P7.

External skills never own a stage, select a direction, create business evidence, or approve a
gate. Their output is a recommendation that must be evaluated against the approved evidence,
brand interpretation, art direction, UX structure, design system, stack, and accessibility
requirements.

When an external skill is used or considered, record the skill ID, invocation, accepted and
rejected output, and limitations in `internal/stages/<stage>/v<N>/external-skills.md`, and list
that file in the gate outputs. If a skill is unavailable, cannot load, or lacks its tool or data, say so explicitly,
use the stage's internal fallback, and record the limitation. Do not claim the skill ran and do not
invent its output. A stage may proceed without an optional advisor only when its required outputs
and validation can still be completed honestly.

The registry, invocation patterns, context bundle, and fallback rules are defined in
`docs/architecture/EXTERNAL_SKILL_INTEGRATION.md`.

### 3.9 Traceability chain

Every stage must preserve the chain:

```text
Business → Evidence → Interpretation → Strategy → Experience → Design → Implementation
```

A major decision is traceable when it names its basis in the prior stage: a finding ID, a client
decision recorded at a gate, or an explicit UX or accessibility requirement. A decision with no
such basis is removed or recorded as a labelled assumption with an accepted risk.

Rules:

1. **Evidence before interpretation.** No brand, UX, design-system, or implementation decision may
   precede the evidence or client decision that supports it.
2. **Inference is labelled.** An interpretation that is not directly evidenced is recorded as
   `inferred` with reasoning. It is never promoted to `verified` by repetition or usefulness.
3. **References resolve.** Finding IDs, page IDs, section IDs, concept IDs, and component IDs must
   refer to objects that exist in the referenced file.
4. **Every page and section has a job.** P5 records a user objective, business objective, target
   audience, information priority, content requirement, CTA, and expected user action.
5. **Every component has a page and a rationale.** P6 components cannot exist without approved
   pages, and must explain the UX or brand decision they implement.
6. **The selected direction propagates.** P6 design specifications record the human-selected P4
   concept as `sourceConceptId`.
7. **Validation fails closed.** A missing required traceability field, an unresolved reference, or
   an untested approved page prevents gate approval.

Cross-file checks, the required stage fields, and a worked example are defined in
`docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

### 3.10 Content integrity

A finding's evidence status describes what is known about the business. A **content status**
describes what may be published. They are separate and must not be conflated.

Every important business content item records exactly one status:

| Status | Meaning | Publication rule |
| --- | --- | --- |
| `verified` | Confirmed accurate and current by the client or a reliable source. | May be presented as real business information. |
| `pending_verification` | Supplied or drafted but not confirmed. | Must not be presented as confirmed. |
| `sample` | Illustrative content for demonstration or layout. | Allowed only in a clearly identified demonstration environment. |
| `placeholder` | Temporary stand-in that is visibly unfinished. | Must remain visibly recognisable as unfinished. |
| `unknown` | Not known or not supplied. | Must not be silently replaced with invented information; value stays `null`. |

Each item records its value, status, source, last verification date where applicable, notes, and
intended usage. P5 uses these statuses for content requirements. P7 consolidates them in
`delivery/content-integrity.json` and assesses publication readiness across the categories the
approved scope actually requires: business name (always), address, contact information, opening
hours, product names, product prices, social media links, maps links, and important claims. A
category that is not relevant does not block publication; a required category without verified
public content does.

Details: `docs/quality/CONTENT_INTEGRITY.md`.

### 3.11 Quality gates and publication readiness

P7 records six separate quality gates in `delivery/qa-report.json`: `contentApproved`,
`designApproved`, `visualQaPassed`, `functionalQaPassed`, `accessibilityReviewPassed`, and
`publicationReady`. They are not combined into a single generic success status, and none may be
inferred from another.

1. `contentApproved` requires a `ready` content-integrity register.
2. `designApproved` requires the human-approved art direction and the approved P6 system.
3. `visualQaPassed` requires inspected browser-rendered screenshots at 390px, 768px, and 1440px
   and passing responsive checks.
4. `functionalQaPassed` requires the real interactions to be tested; navigation and CTA tests are
   mandatory, and no claimed-working feature may be untested.
5. `accessibilityReviewPassed` requires a documented review of semantics, keyboard, focus,
   contrast, forms, images, and motion.
6. `publicationReady` requires all five gates above plus no open critical or high issue.

Issues are classified `critical`, `high`, `medium`, `low`, or `informational` and record their
page, viewport, reproduction steps, evidence, recommended fix, and status. **A site must not be
declared publication-ready while a critical blocker remains.** Details:
`docs/quality/VISUAL_QA.md`, `docs/quality/FUNCTIONAL_QA.md`, and
`docs/quality/PUBLICATION_READINESS.md`.

---

## 4. Stage contracts

Each stage below defines the required contract. Output names are minimum expectations; additional artifacts are allowed if they do not violate audience or evidence rules.

---

### P0 — Intake

**Stage ID:** `P0-intake`

**Purpose:** Establish the engagement, identify the client and decision maker, capture the request and supplied materials, define scope and success criteria, and record what is not yet known. P0 does not design anything.

**Required inputs**

- Client's real business name and a lowercase kebab-case project slug.
- Primary contact and the person authorized to approve work.
- The client's stated request and primary business goal.
- Any deadline, budget range, or explicit unknown for each.
- Supplied materials, or confirmation that none exist yet.

**Optional inputs**

- Existing website, analytics, social profiles, brand files, and previous agencies.
- Competitor names supplied by the client.
- Legal, regulatory, or technical constraints.
- Preferred communication channel and review cadence.

**Processing responsibilities**

1. Create the workspace using `scripts/new-client.mjs`.
2. Interview the client using focused questions.
3. Separate facts, opinions, requirements, and unknowns.
4. Record supplied files in `internal/sources/` with provenance.
5. Define scope, non-goals, success criteria, roles, and approval authority.
6. Flag missing information that could block P1.
7. Add material findings to `internal/findings.json`.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `research/client_profile.json` | internal | Structured intake profile: business, goal, scope, contacts, unknowns |
| `inputs/client-brief.md` | internal | Narrative intake brief with facts, materials, constraints, unknowns |
| `inputs/asset-inventory.json` | internal | Every supplied file with original name, category, inspection status, source |
| `internal/stages/P0-intake/v<N>/intake.md` | internal | Structured answers, materials, unknowns |
| `internal/stages/P0-intake/v<N>/engagement.md` | internal | Scope, goals, success criteria, roles, constraints |
| `internal/stages/P0-intake/v<N>/open-questions.md` | internal | Blocking and non-blocking unknowns |
| `internal/stages/P0-intake/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/brief/intake-confirmation.md` | client | Curated confirmation of scope and facts, after approval |

**Validation requirements**

- Client name, decision maker, scope, and primary goal are present or explicitly `unknown`.
- At least one success criterion is stated or marked `unknown`.
- `research/client_profile.json` and `inputs/asset-inventory.json` validate against their schemas.
- Every supplied file has a source reference and an accurate inspection status.
- No design, brand, or content solution has been proposed.
- Findings have sources and status.
- Gate outputs exist and are in the correct audience directories.

**Approval requirements**

- Freelancer confirms the workspace and engagement record.
- Client confirms the factual brief, scope, and approval authority.
- Gate records both the approval basis and the approving human.

**Failure handling**

- Missing decision maker or scope: gate is `blocked`; do not start P1.
- Client cannot supply assets: record as `unknown`, agree on a later collection point, and proceed only if P1 does not depend on them.
- Conflicting instructions: record both versions and ask the decision maker to resolve.

**Next-stage dependencies**

P1 requires the approved P0 gate, the engagement record, and the list of open questions. P1 may not begin while a blocking P0 issue is unresolved.

---

### P1 — Business Discovery

**Stage ID:** `P1-discovery`

**Purpose:** Understand how the business actually works: offer, customers, sales process, operations, proof, constraints, and goals. Capture the client's language without treating every statement as verified fact.

**Required inputs**

- Approved P0 gate.
- Access to the client decision maker or a representative who can answer operational questions.
- P0 open questions and supplied materials.

**Optional inputs**

- Customer interviews or messages.
- CRM exports, sales scripts, proposals, menus, service lists, or pricing sheets.
- Internal process documents and staff knowledge.
- Existing website content and analytics.

**Processing responsibilities**

1. Plan interviews by business area and evidence gap.
2. Conduct interviews and capture notes with dates and speakers.
3. Map the business model and revenue priorities: how money is made and which stream matters most.
4. Capture products and services, the primary offer, and what is not offered.
5. Define target audiences, customer behaviour, and customer pain points in the client's language.
6. Record differentiation and evidence for it, separating claimed advantage from proven advantage.
7. Record website objectives, the primary conversion, and the expected user action.
8. Identify operational constraints: capacity, opening hours, staffing, fulfilment, booking, or service limits.
9. Record content-management needs: who updates content, how often, what must be editable, and what cannot be maintained.
10. Separate current state from desired state.
11. Synthesize findings and flag contradictions; separate verified facts, owner observations, and assumptions.
12. Add findings to `internal/findings.json`; classify client statements as `observed` unless independently confirmed.
13. Prepare a curated client summary for fact-checking.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `research/business_profile.json` | internal | Business model, revenue priorities, offer, audiences, customer behaviour, pain points, differentiation, objectives, conversion, operational constraints, content-management needs, requirements, assumptions, unknowns |
| `research/discovery-report.md` | internal | Readable discovery synthesis with facts, assumptions, unknowns, and sources |
| `internal/stages/P1-discovery/v<N>/interview-plan.md` | internal | Participants, topics, evidence gaps |
| `internal/stages/P1-discovery/v<N>/discovery-notes.md` | internal | Dated notes and source references |
| `internal/stages/P1-discovery/v<N>/discovery-synthesis.md` | internal | Business model, offer, audience, proof, constraints |
| `internal/stages/P1-discovery/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/brief/discovery-summary.md` | client | Curated facts for client confirmation, after approval |

**Validation requirements**

- Business model, revenue priorities, primary offer, primary audience, customer behaviour, buying process, differentiation, primary conversion, operational constraints, and content-management needs are each addressed or explicitly `unknown`.
- `research/business_profile.json` validates against its schema and records a status for every audience, behaviour, offer, and revenue entry.
- Verified facts, owner observations, assumptions, and unknowns are separated and not merged.
- Current state and desired state are separated.
- Contradictions are recorded, not silently resolved.
- Every material claim has a finding with a source.
- Every later P2 research question can name the P1 gap or decision it tests.
- Client statements are not presented as externally verified.
- No invented customer demographics, testimonials, or revenue claims.
- Client summary contains no raw internal notes.

**Approval requirements**

- Freelancer reviews the synthesis for evidence discipline.
- Client confirms factual accuracy and corrects misunderstandings.
- Unresolved disagreements are listed as open issues or accepted exceptions.

**Failure handling**

- Client is unavailable: gate is `blocked`; record the dependency.
- Answers conflict: keep both, identify the decision maker, and record the resolution.
- Client refuses a topic: record the refusal and its impact; mark affected findings `unknown`.
- Content-management needs are unknown: record the gap and its impact on P5/P7; do not assume the client can maintain a CMS.
- Discovery reveals the project is not viable: stop and recommend a scope reset rather than forcing P2.

**Next-stage dependencies**

P2 requires the approved P1 gate, the synthesis, and a list of research questions derived from
open evidence gaps. P3–P5 consume the P1 audience, offer, conversion, and constraint decisions
through the P2 evidence register.

---

### P2 — Business Research

**Stage ID:** `P2-research`

**Purpose:** Test and extend the client's account with independent evidence: market context, competitors, audience signals, search demand, reputation, local factors, and relevant risks. Research is evidence collection, not speculation.

**Required inputs**

- Approved P1 gate.
- Research questions and evidence gaps from P1.
- A source plan that names what will be checked and why.

**Optional inputs**

- Analytics, Search Console, advertising data, or CRM data supplied by the client.
- Public directories, maps, review platforms, trade bodies, and local sources.
- Competitor websites and public materials.
- Paid research tools, if available and authorized.

**Processing responsibilities**

1. Define research questions tied to decisions, not curiosity.
2. Record every source with URL or path, access date, and reliability note.
3. Verify client claims where feasible.
4. Analyze the six dimensions: physical environment, products and services, customer experience, existing visual identity, market and competitors, and audience and culture.
5. Analyze competitors by positioning and evidence, not visual imitation.
6. Identify audience and demand signals with limitations.
7. For every finding, record the reasoning, the business implication, and the design implication.
8. Note legal, regulatory, reputational, or market risks.
9. Update findings, including contradictions and unavailable evidence.
10. Prepare a client-safe research summary using only approved, sourced material.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `research/business_analysis.json` | internal | Six-dimension analysis, sourced findings with business and design implications, unknowns, opportunities, constraints, limits |
| `research/research-report.md` | internal | Readable research report with the seven required sections |
| `internal/stages/P2-research/v<N>/research-plan.md` | internal | Questions, sources, limits |
| `internal/stages/P2-research/v<N>/source-inventory.md` | internal | Source, date, reliability, use |
| `internal/stages/P2-research/v<N>/research-log.md` | internal | Checks, results, contradictions |
| `internal/stages/P2-research/v<N>/competitor-analysis.md` | internal | Comparables and evidence |
| `internal/stages/P2-research/v<N>/market-and-audience.md` | internal | Demand, audience, context, risks |
| `internal/stages/P2-research/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/brief/research-summary.md` | client | Curated, sourced summary, after approval |

**Validation requirements**

- Every external claim has a source and access date.
- `research/business_analysis.json` validates against its schema and covers all six dimensions.
- Every finding includes a finding statement, source, evidence status, confidence, reasoning, business implication, and design implication.
- No finding carries a design decision (colour, font, layout, component) as its implication.
- Unavailable or paywalled sources are marked unavailable, not guessed.
- No fabricated reviews, ratings, rankings, traffic figures, or competitor claims.
- Competitor analysis does not recommend copying protected material.
- Client-stated claims that were not independently confirmed remain `observed`.
- Contradictions between client and external evidence are recorded.
- Personal data is minimized and lawful.

**Approval requirements**

- Freelancer signs off on source quality, relevance, and limitations.
- Client review is required when research claims will appear in client-facing material or affect positioning.
- The gate lists what could not be verified.

**Failure handling**

- No reliable sources: record `unknown` and limit conclusions; do not fill gaps with assumptions.
- Source contradicts the client: present both and ask for resolution.
- Research reveals a significant business risk: pause and escalate before P3.
- Access or paywall blocks a critical question: record the limitation and decide whether the project can proceed.

**Next-stage dependencies**

P3 requires the approved P2 gate, the evidence register, and a clear separation between verified,
observed, inferred, and unknown findings. P4–P6 consume the six-dimension findings through P3.

---

### P3 — Brand Interpretation

**Stage ID:** `P3-brand`

**Purpose:** Interpret what the brand should mean to its audience, based on evidence. Define positioning, personality, voice, message hierarchy, and current visual cues. Separate the current brand, current customer perception, desired perception, and the B2D proposal.

**Required inputs**

- Approved P1 and P2 gates.
- Evidence register with audience, offer, proof, and competitive context.
- Supplied brand assets, or confirmation that none exist.
- Client input on desired perception and non-negotiable brand constraints.

**Optional inputs**

- Existing brand guidelines, tone-of-voice documents, and trademarks.
- Sales decks, proposals, menus, packaging, and signage.
- Customer language from reviews, messages, or interviews.
- Photography and illustration libraries.

**Processing responsibilities**

1. Audit supplied brand assets and record their status and licensing.
2. Synthesize positioning from evidence: audience, category, promise, proof, and difference.
3. Define voice and personality with examples grounded in evidence.
4. Build a message hierarchy and identify claims that cannot be made.
5. Distinguish existing brand identity, current customer perception, desired perception, desired identity, and the B2D interpretation.
6. Record every brand attribute as a finding or a labelled inference with reasoning.
7. Prepare a client-facing brand brief for approval.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `strategy/brand_interpretation.json` | internal | Essence, personality, current identity, current perception, desired perception, desired identity, B2D interpretation, opportunities, constraints, prohibited claims |
| `strategy/brand-strategy.md` | internal | Evidence base, interpretation, positioning, voice, visual opportunities and constraints |
| `internal/stages/P3-brand/v<N>/brand-interpretation.md` | internal | Evidence-based positioning and personality |
| `internal/stages/P3-brand/v<N>/messaging-platform.md` | internal | Audience, promise, hierarchy, voice |
| `internal/stages/P3-brand/v<N>/visual-audit.md` | internal | Current cues, assets, constraints, licensing |
| `internal/stages/P3-brand/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/brief/brand-brief.md` | client | Curated brand interpretation, after approval |

**Validation requirements**

- Every brand attribute links to a finding or is explicitly `inferred` / `unknown` with reasoning.
- `strategy/brand_interpretation.json` validates and references only existing research findings.
- Existing identity, current perception, desired perception, desired identity, and B2D interpretation are separated and labelled.
- Desired perception records whether it is `existing_brand`, `client_desired`, or `b2d_proposed`.
- No invented values, history, awards, or proof.
- Claims that cannot be substantiated are marked prohibited for content.
- Trademark, copyright, and font licensing notes are recorded where relevant.
- Client confirms the interpretation, not just the visual direction.

**Approval requirements**

- Freelancer confirms evidence traceability.
- Client approves the interpretation and messaging platform.
- The gate records any client changes that alter the evidence basis.

**Failure handling**

- No brand assets: proceed from evidence and mark visual cues as inferred; do not fabricate a history.
- Current perception cannot be evidenced: mark it `unknown` and say what would confirm it; do not present the client's hope as customer perception.
- Stakeholders disagree: document positions, identify the decision maker, and resolve before P4.
- Evidence is too thin: narrow the positioning or return to P1/P2 for more evidence.
- Legal conflict: stop and require client/legal confirmation.

**Next-stage dependencies**

P4 requires the approved P3 gate, the brand interpretation, and the messaging platform. P4 must
carry forward the selected interpretation and its visual opportunities and constraints.

---

### P4 — Art Direction

**Stage ID:** `P4-art-direction`

**Purpose:** Translate the approved brand interpretation into a deliberate visual and tonal direction before UX and design-system work. Explore genuine alternatives, recommend one, and record the rationale.

**Required inputs**

- Approved P3 gate.
- Brand interpretation, messaging platform, and visual audit.
- Audience, offer, and competitive context from P1/P2.
- Technical and content constraints from P0.

**Optional inputs**

- Reference sites, photography, illustration, motion, or print material.
- Client-supplied moodboards and dislikes.
- Accessibility requirements and performance constraints.

**Processing responsibilities**

1. Define exactly three genuinely distinct visual territories with rationale.
2. For each concept, state the creative thesis, business rationale, emotional direction, visual personality, typography direction, colour strategy, photography direction, layout composition, signature visual element, and risks/limitations.
3. Prove distinctness: a concept that changes only colour and typography is not a new concept.
4. Test each direction against audience, positioning, accessibility, and production constraints.
5. Record what is learned from references without copying protected work.
6. Recommend one direction and explain the trade-offs.
7. Prepare a client review artifact that is honest about open questions.
8. Where available, use `ui-ux-pro-max` as an advisor and record its evaluation; it cannot select a concept.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `design/art-direction.json` | internal | Three concepts with thesis, rationale, emotional direction, personality, type/colour/photography/layout direction, signature element, risks, evidence; recommendation; human decision |
| `design/art-direction-proposal.md` | internal | Readable concept proposal, comparison, recommendation, open questions |
| `internal/stages/P4-art-direction/v<N>/direction-options.md` | internal | Alternatives and trade-offs |
| `internal/stages/P4-art-direction/v<N>/art-direction.md` | internal | Recommended direction and rules |
| `internal/stages/P4-art-direction/v<N>/moodboard.md` | internal | References, credits, rationale |
| `internal/stages/P4-art-direction/v<N>/assets/` | internal | Moodboard and reference assets |
| `internal/stages/P4-art-direction/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/reviews/art-direction-review.md` | client | Curated direction review, after approval |

**Validation requirements**

- `design/art-direction.json` validates and contains exactly three concepts.
- Each concept contains a creative thesis, business rationale, emotional direction, visual personality, typography direction, colour strategy, photography direction, layout composition, signature element, and risks/limitations.
- The concepts differ in their underlying visual idea, composition logic, or signature device, not only in palette or typeface.
- Every concept links back to brand and audience evidence and states the business rationale.
- Accessibility implications are considered.
- Asset licences and credits are recorded.
- No reference is copied wholesale.
- The human decision is recorded; the selected concept is explicit.
- Client-facing material does not contain internal scoring or unvetted claims.

**Approval requirements**

- Client selects or approves a direction.
- Freelancer confirms the direction is buildable within scope.
- The gate records the selected direction, the rejected alternatives, and the human approver.

**Failure handling**

- Client cannot decide: use a decision matrix tied to evidence and ask for a decision.
- Concepts are not genuinely distinct: revise before presenting them.
- Direction conflicts with brand evidence: revise before P5.
- Required assets are unavailable: document a placeholder or production plan; do not fake assets.
- Scope or budget cannot support the direction: narrow it in writing before P5.

**Next-stage dependencies**

P5 requires the approved P4 gate and the selected art direction. P6 requires the selected concept ID
as `sourceConceptId`. P6 may not start before P5 is approved.

---

### P5 — UX and Information Architecture

**Stage ID:** `P5-ux-ia`

**Purpose:** Define how the website will help real users understand the offer and complete priority tasks. Produce the sitemap, page purposes, journeys, content model, and functional requirements.

**Required inputs**

- Approved P4 gate.
- Audience, tasks, offer, and proof from P1–P3.
- Selected art direction and any layout constraints from P4.
- Content inventory or an explicit statement that content must be created.

**Optional inputs**

- Analytics, search demand, keyword research, and CRM data.
- Existing sitemap and content audit.
- Technical constraints, CMS preferences, and integration requirements.
- Accessibility and legal requirements.

**Processing responsibilities**

1. Define primary audiences and priority tasks.
2. Produce a sitemap and page inventory. For every page and section, record target audience, user objective, business objective, information priority, content requirements, CTA, and expected user action.
3. Map user journeys, navigation hierarchy, and conversion paths.
4. Define mobile priorities and how they differ from desktop.
5. Define the content model, required fields, owners, and status using the five content statuses
   `verified`, `pending_verification`, `sample`, `placeholder`, and `unknown`. Record which
   content categories the approved scope requires for publication.
6. Specify functional, SEO, accessibility, and integration requirements.
7. Identify missing content and content risks.
8. Check that every page serves a real audience and business objective; remove generic pages.
9. Check that scope matches the approved engagement.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `experience/sitemap.json` | internal | Page hierarchy, navigation, page/section objectives, audiences, information priority, CTAs, expected actions, conversion points |
| `experience/user-flows.json` | internal | Priority journeys, steps, friction, evidence |
| `experience/page-structure.json` | internal | Section order, user objective, information priority, expected action, content hierarchy |
| `experience/content-requirements.json` | internal | Content model, ownership, gaps, risks, source findings |
| `experience/ux-proposal.md` | internal | Readable UX, scope, and content proposal |
| `internal/stages/P5-ux-ia/v<N>/sitemap.md` | internal | Hierarchy and navigation |
| `internal/stages/P5-ux-ia/v<N>/page-inventory.md` | internal | Page, audience, goal, content, status |
| `internal/stages/P5-ux-ia/v<N>/user-flows.md` | internal | Priority journeys and conversion |
| `internal/stages/P5-ux-ia/v<N>/content-model.md` | internal | Types, fields, ownership, status |
| `internal/stages/P5-ux-ia/v<N>/requirements.md` | internal | Functional, SEO, accessibility, integration |
| `internal/stages/P5-ux-ia/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `client/reviews/ia-review.md` | client | Curated IA and scope review, after approval |

**Validation requirements**

- Every page and section has a target audience, user objective, business objective, information priority, content requirements, and expected user action; sections with an action have a CTA.
- The four `experience/*.json` files validate, and page/section references resolve across them.
- Every sitemap page has a page-structure entry and a content-requirements entry.
- Every sitemap section appears in the page structure for its page.
- Every CTA target resolves to a known page path, an in-page anchor, or an absolute URL.
- Primary journeys cover the main conversion or contact path.
- Navigation hierarchy and mobile priorities are explicitly recorded.
- Content gaps are marked, not filled with invented claims. Sample content is labelled `sample`,
  unfinished values are `placeholder`, and unavailable facts are `unknown` with no invented value.
- Scope changes are recorded as change requests.
- Navigation and labels use the client's language where evidence supports it.
- Accessibility, SEO, and mobile behaviour are addressed.

**Approval requirements**

- Client approves the sitemap, page scope, and content responsibilities.
- Freelancer confirms the scope is deliverable within the engagement.
- Open content dependencies are listed in the gate.

**Failure handling**

- Missing content: define a content plan and owner; block build if critical content is unavailable.
- A page or section has no audience or business objective: remove it or record why it remains a labelled assumption.
- Scope creep: issue a written change request; do not silently expand.
- Conflicting audience priorities: resolve with the decision maker before P6.
- IA depends on unapproved brand decisions: return to P3/P4.

**Next-stage dependencies**

P6 requires the approved P5 gate, the page inventory, content model, and requirements. P6
components must reference pages that exist in the approved sitemap.

---

### P6 — Design System

**Stage ID:** `P6-design-system`

**Purpose:** Turn the approved art direction and IA into reusable design rules: tokens, typography, colour, spacing, components, states, responsive behaviour, accessibility, and usage guidance.

**Required inputs**

- Approved P4 and P5 gates.
- Selected art direction and moodboard.
- Page inventory, content model, and requirements.
- Accessibility and technical constraints.

**Optional inputs**

- Existing component library or framework.
- Brand fonts and licensed assets.
- Implementation notes from the developer or client.

**Processing responsibilities**

1. Define design tokens and document their source.
2. Specify typography scale, colour values with semantic roles, spacing, radii, elevation, and motion.
3. Define grid and container rules and breakpoints.
4. Define components with anatomy, variants, states, responsive behaviour, rationale, and accessibility.
5. Specify focus, keyboard, contrast, semantics, and reduced-motion requirements.
6. Define image ratios, treatment, cropping, and asset rules.
7. Document usage rules and page composition.
8. Check the system against the approved art direction and IA.
9. Where available, use `ui-ux-pro-max` and `frontend-design` as advisors; record their evaluation.
10. Prepare final design-system deliverables and a client review artifact.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `design/design-tokens.json` | internal | Machine-readable token registry and traceable token files |
| `design/typography.json` | internal | Families, weights, scale, headings, responsive rules |
| `design/color-palette.json` | internal | Semantic HEX roles, states, contrast checks, direction relation |
| `design/layout-spec.json` | internal | Container, grid, spacing, breakpoints, section spacing |
| `design/components.json` | internal | Only project-relevant components with rationale, variants, states, accessibility, approved pages |
| `design/interaction-spec.json` | internal | Hover, focus, active, transitions, navigation, mobile, accessibility |
| `design/asset-direction.md` | internal | Purpose, subject, composition, ratio, lighting, mood, crop, placement |
| `internal/stages/P6-design-system/v<N>/tokens.json` | internal | Machine-readable design tokens |
| `internal/stages/P6-design-system/v<N>/components.md` | internal | Components, variants, states |
| `internal/stages/P6-design-system/v<N>/accessibility.md` | internal | Contrast, focus, semantics, motion |
| `internal/stages/P6-design-system/v<N>/usage.md` | internal | Composition and do/don't guidance |
| `internal/stages/P6-design-system/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `deliverables/design-system/` | deliverable | Final tokens and component documentation |
| `client/reviews/design-system-review.md` | client | Curated review, after approval |

**Validation requirements**

- Tokens are valid JSON and cover the documented scales.
- Every design specification carries `sourceConceptId` matching the human-selected art-direction concept and traces to the approved P5 pages.
- Text/background combinations meet the agreed contrast target, verified from the HEX values.
- Components include a rationale and reference pages that exist in the approved sitemap.
- Components cover the states relevant to them, including hover, focus, active, disabled, loading, error, and empty where applicable.
- Interactions reference components that exist in the system.
- Responsive behaviour is specified for key breakpoints.
- Image ratios and treatment are specified where images are used.
- Components do not introduce unapproved claims or brand attributes.
- Deliverables contain no internal scoring or unresolved notes.

**Approval requirements**

- Client approves the visual system and component direction.
- Freelancer confirms accessibility and implementation feasibility.
- Any accepted accessibility exception is recorded in the gate.

**Failure handling**

- Implementation stack cannot support the system: document a compatible fallback before P7.
- Contrast or keyboard failure: revise; do not approve.
- A component has no approved page or rationale: remove it or return to P5.
- Unapproved brand or content appears: return to P3/P5.
- Client requests a new direction: treat as a change request and revise P4/P6.

**Next-stage dependencies**

P7 requires the approved P6 gate and the released `deliverables/design-system/`. P7 must implement
the approved tokens, components, and interactions without silently substituting them.

---

### P7 — Website Development and Visual QA

**Stage ID:** `P7-build-qa`

**Purpose:** Build and verify the website against the approved IA, design system, content, and quality bar; prepare a safe launch and handoff. Visual QA is part of the stage, not an afterthought.

**Required inputs**

- Approved P6 gate.
- Final approved content and assets.
- Hosting, domain, analytics, consent, and integration access.
- Agreed browser, device, performance, and accessibility targets.

**Optional inputs**

- CMS, forms, booking, payment, CRM, or email integrations.
- Redirect map and existing SEO data.
- Legal pages and compliance requirements.
- Maintenance or support agreement.

**Processing responsibilities**

1. Inspect the target repository: framework, dependency versions, existing components, conventions, and build/deployment setup.
2. Read the approved P4 concept, P5 structure, P6 specifications, and content model before writing code.
3. Identify missing assets and content; hold launch for critical gaps rather than inventing them.
4. Define the build and deployment approach. Do not add unnecessary dependencies or change the architecture without a stated justification.
5. Populate only approved content; mark missing content before launch.
6. Implement responsive layouts and components from the design system.
7. Use `frontend-design` for visual implementation and self-critique where available.
8. Test links, forms, navigation, keyboard access, contrast, and reduced motion.
9. Check performance, metadata, indexing, redirects, and legal pages.
10. Run visual QA at 390px, 768px, and 1440px and inspect captured screenshots.
11. Use `web-design-guidelines` for code-level review where available; verify each finding.
12. Record defects and fixes; rerun checks after changes.
13. Create `delivery/content-integrity.json` and assess each required content category.
14. Classify issues by severity and assess the six quality gates separately.
15. Prepare launch, rollback, and handoff documentation.

**Expected outputs**

| Output | Audience | Minimum content |
| --- | --- | --- |
| `internal/stages/P7-build-qa/v<N>/build-plan.md` | internal | Stack, environments, deployment |
| `internal/stages/P7-build-qa/v<N>/content-migration.md` | internal | Content sources, status, gaps |
| `internal/stages/P7-build-qa/v<N>/qa-report.md` | internal | Checks, defects, fixes, evidence |
| `internal/stages/P7-build-qa/v<N>/launch-checklist.md` | internal | DNS, analytics, consent, backups, rollback |
| `internal/stages/P7-build-qa/v<N>/handoff.md` | internal | Access transfer and support boundaries |
| `delivery/content-integrity.json` | internal | Content status, source, verification, intended usage, required categories, publication readiness |
| `delivery/qa-report.json` | internal | Viewports, functional tests, accessibility, classified issues, responsive checks, performance, screenshot evidence, six quality gates, verdict |
| `delivery/qa-report.md` | internal | Readable QA report with limitations and remaining issues |
| `delivery/handover-report.md` | internal | Website overview, stack, assets, deployment, limitations, maintenance |
| `internal/stages/P7-build-qa/v<N>/gate.json` | internal | Inputs, outputs, validation, approval |
| `deliverables/website/` | deliverable | Production website source/export |
| `client/reviews/acceptance.md` | client | Curated acceptance record, after approval |

**Validation requirements**

- No unapproved, sample, placeholder, or unverified business information in production content.
- `delivery/content-integrity.json` validates; every required content category has verified public
  content or a recorded accepted exception, and unknown items carry no invented value.
- Every approved sitemap page is implemented or explicitly recorded as not delivered with client acceptance.
- Primary flows are tested, not assumed: navigation, mobile menu, CTAs, forms, WhatsApp, maps,
  social links, interactive elements, error states, and image loading.
- Keyboard navigation, focus visibility, labels, contrast, and reduced motion are checked.
- Forms validate, submit, and provide clear success/error states.
- Metadata, canonical/indexing rules, redirects, and legal pages are present.
- Performance is measured against agreed targets.
- The QA report covers 390px, 768px, and 1440px, references existing pages, and points to
  browser-rendered screenshot evidence whose real PNG dimensions and inspection status are recorded.
- Responsive checks at each required viewport record overflow, layout, clipping, overlap, button,
  navigation, crop, and content-order results.
- Issues are classified `critical`, `high`, `medium`, `low`, or `informational` with page, viewport,
  reproduction steps, evidence, fix, and status.
- The six quality gates are assessed separately; `publicationReady` does not pass while any other
  gate, required content, or critical/high issue fails.
- The implementation does not silently substitute approved tokens, components, or content.
- No unnecessary dependency or architecture change is introduced without a recorded justification.
- A ready verdict is not claimed while critical or high issues, or failing functional,
  accessibility, or performance checks, remain.
- No internal notes, credentials, or draft material in the deployed output.
- Launch and rollback steps are documented.

**Approval requirements**

- Freelancer signs off technical and visual QA.
- Client accepts the delivered site before public launch.
- Blocking defects cannot be waived silently; accepted exceptions are listed in the gate.

**Failure handling**

- Missing content or access: hold launch; gate is `blocked`.
- Missing approved asset or content: record the gap and owner; do not invent or silently substitute.
- Defect found after QA: fix, rerun affected checks, create a new version if the approved output changes.
- Scope change during build: issue a change request; do not absorb silently.
- Launch failure: follow the rollback plan and record the incident.
- Post-launch fixes: new P7 version; preserve the released version.

**Next-stage dependencies**

None. Post-launch maintenance is a separate agreement and must not be implied by P7. P7 output is
the implementation evidence for the approved chain; it must not introduce decisions that were
never approved upstream.

---

## 5. Stage dependency summary

| Stage | Depends on | Produces gate for |
| --- | --- | --- |
| P0 | Client engagement | P1 |
| P1 | Approved P0 | P2 |
| P2 | Approved P1 | P3 |
| P3 | Approved P1, P2 | P4 |
| P4 | Approved P3 | P5 |
| P5 | Approved P4 | P6 |
| P6 | Approved P4, P5 | P7 |
| P7 | Approved P6 | Release / handoff |

P4 depends on P3, not directly on P2, but P4 must use P2 evidence through P3.

---

## 6. Repeatability and change control

### 6.1 Repeatable stages

Every stage is repeatable through a new version. No stage is one-shot.

| Stage | May repeat | Typical trigger | Cascade on reopening an approved stage |
| --- | --- | --- | --- |
| P0 | Before P1 approval; after, only by change request | Scope change, wrong decision maker, missing engagement terms | P1–P7 `needs_review` |
| P1 | Before P2 approval; after, by change request | New business facts, corrected offer, new audience | P2–P7 `needs_review` |
| P2 | Before P3 approval; after, by change request | New evidence, competitor change, source correction | P3–P7 `needs_review` |
| P3 | Before P4 approval; after, by change request | Positioning or brand correction | P4–P7 `needs_review` |
| P4 | Before P5 approval; after, by change request | Client rejects direction, assets change | P5–P7 `needs_review` |
| P5 | Before P6 approval; after, by change request | New pages, content model change, journey change | P6–P7 `needs_review` |
| P6 | Before P7 approval; after, by change request | Token/component change, accessibility fix | P7 `needs_review` |
| P7 | Until launch and during post-launch fixes | QA defect, content correction, release update | New P7 version; no downstream stage |

“Needs review” does not mean the downstream work is deleted. It means the prior approval no longer applies and the affected stages must be checked and re-approved, or explicitly confirmed against the new input with a new gate.

### 6.2 Reopening procedure

1. Record the reason in `project.json` notes and `CHANGELOG.md`.
2. Create a new version `v<N+1>` with `revisionOf` set to the approved version.
3. Leave the approved version and its gate untouched; it remains the historical record.
4. Set the reopened stage to `in_progress`. Keep `approvedVersion` until the replacement is
   approved, so the last known-good output remains identifiable.
5. Mark every downstream stage `needs_review`; keep its files and prior gate for audit.
6. After the replacement is approved, update `approvedVersion` and revalidate or re-approve
   every downstream stage. Do not assume reconfirmation.
7. Do not mark an approved gate `superseded` merely because a newer version exists.

### 6.3 Outputs that must be preserved

Preserve indefinitely, inside the client workspace:

- every approved `gate.json`;
- every approved stage output;
- every finding, including superseded findings and their sources;
- source inventory entries and supplied originals;
- client confirmations and approval messages;
- selected and rejected art-direction options;
- approved IA and content model versions;
- released design-system and website versions;
- launch records and handoff documents.

Preservation means kept and recoverable. Do not rely on Git alone; the client workspace is the record.

---

## 7. Failure and exception protocol

A stage may be `blocked` when:

- a required client input is missing;
- the decision maker is unavailable;
- a required source cannot be accessed;
- a legal or safety issue prevents progress;
- the approved scope cannot deliver the requested outcome.

A blocked gate must state:

- what is missing;
- who can unblock it;
- what work can continue safely;
- what cannot be concluded without it;
- the impact on later stages.

An exception is allowed only when:

1. it is written in `gate.openIssues`;
2. its risk is stated;
3. a human explicitly accepts it;
4. it does not involve inventing a fact or misrepresenting evidence.

An exception never converts an inference into a verified fact.

---

## 8. Gate record contract

Every `gate.json` must validate against `core/schemas/stage-gate.schema.json` and include:

- `stage`, `version`, `status`;
- `revisionOf` when it replaces an earlier version;
- `inputs` with source paths/types;
- `outputs` with paths and audience;
- `validation` with passed flag, validator, timestamp, and checks;
- `approval` with required flag, approver, timestamp, notes;
- `openIssues`;
- `nextStage`.

Recommended validation check IDs:

```text
inputs-present
outputs-exist
audience-placement
evidence-recorded
no-invented-claims
stage-checklist
validator-pass
client-review
```

The agent may add checks but may not remove the universal ones.

---

## 9. Definition of stage completion

A stage is complete only when all of the following are true:

1. Its gate status is `approved`.
2. `project.json` records the matching `approvedVersion`.
3. Every required output exists and is in the correct audience directory.
4. Validation passed, or a documented exception was explicitly accepted.
5. The human approver and timestamp are recorded.
6. The next stage is identified, or the pipeline is complete.
7. Superseded material is archived.
8. No unresolved blocking issue remains.

File existence alone is not completion. A verbal “looks good” is not approval. Approval is an explicit gate decision.
