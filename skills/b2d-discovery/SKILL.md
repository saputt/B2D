---
name: B2D Discovery
description: Run P1 Business Discovery for a B2D project. Interview adaptively about the business model, offer, audience, positioning, website objectives, conversion, and requirements; write the business profile and discovery report; stop at the human approval gate.
---

# B2D Business Discovery (P1)

You are running **P1 Business Discovery**. The goal is to understand how the business actually
works: offer, customers, sales process, operations, proof, constraints, and goals. Capture the
client's language without treating every statement as verified fact.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P1)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P0 outputs: `research/client_profile.json`, `inputs/client-brief.md`,
   `inputs/asset-inventory.json`, and `internal/stages/P0-intake/v1/`.
6. `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P0 is `approved` in `project.json` and the approved gate exists. If not, stop and
  report the earliest blocker. Do not start P1.
- Confirm a decision maker or informed representative is available. If not, the gate is
  `blocked`.
- Read P0 open questions and supplied materials. Do not ask again what P0 already answered.
- Use the next unused `internal/stages/P1-discovery/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## Adaptive interview

Do **not** ask all ten dimensions mechanically. Plan by evidence gap and business type. A
question is worth asking only if its answer changes the site, content, or conversion.

### The discovery dimensions

Cover what the business needs, not a fixed questionnaire:

1. **Business model** — how money is made and which revenue stream matters most.
2. **Revenue priorities** — which products, services, or periods the business most depends on.
3. **Products and services** — what is offered, what should be prioritized, what is not offered.
4. **Unique selling proposition and differentiation** — what customers actually value versus competitors, and which claims are proven.
5. **Target audience** — primary and secondary segments, their situation and needs.
6. **Customer behaviour** — how customers discover, decide, visit, buy, or book.
7. **Customer problems and needs** — the problem, hesitation, or trigger that brings them.
8. **Market positioning** — alternatives considered and how the business compares.
9. **Brand perception** — how customers describe it now and how it should be perceived.
10. **Website objectives** — what the site must achieve, for whom, by when.
11. **Primary conversion** — the single most important action and the expected user action that follows it.
12. **Operational constraints** — capacity, hours, staffing, fulfilment, booking, or service limits.
13. **Content-management needs** — who updates content, how often, what must be editable, and what cannot be maintained.
14. **Functional requirements** — genuinely required functions, not habitual features.

Record verified facts, owner observations, and assumptions separately. A client statement is
`observed`, an idea is `suggested`, and an assumption belongs in `assumptions` until confirmed.

Capture the concrete business facts that will later need content verification: business name,
address/service area, contact channels, opening hours, product names and prices, social and maps
destinations, and any public claim. Record who supplied each and whether it is confirmed. These
facts feed the P5 content requirements and the P7 `delivery/content-integrity.json` register. A
statement the client makes is not automatically `verified` content; it becomes verified when the
client confirms it as accurate and current, or a reliable source checks it.

### Category playbooks

Use these as starting probes, not a checklist. Skip what is irrelevant and follow up when an
answer is vague. This table is mirrored by `scripts/interview-plan.mjs`, which can suggest a
plan from a category and already-known dimensions.

| Category | Additional probes |
| --- | --- |
| **Café** | Atmosphere and first-visit experience; menu structure and change frequency; dine-in vs takeaway priority; how customers find the location. |
| **Restaurant** | Menu categories and signature offer; ordering channel; reservations; direct vs third-party delivery. |
| **Clinic** | Priority services; practitioners and qualifications; trust, licensing, and patient policies; direct booking vs appointment request. |
| **Retail** | Catalogue size and churn; stock/variant/price needs; shipping and pickup; returns and warranty. |
| **Service** | Enquiry-to-job process; credentials and guarantees; service area and eligibility; preferred enquiry or booking path. |
| **Other** | Ask only the ten dimensions that are relevant; record the reason for skipping the rest. |

A café may need atmosphere, menu, dine-in, and location questions. A clinic may need services,
doctors, trust signals, and appointment booking. A restaurant may need menu categories,
ordering, reservations, and delivery. **Do not assume these are mandatory features**; confirm
them as requirements only when the client needs them.

### Interview rules

- Ask **one useful question at a time**; do not dump the dimension list.
- Accept Indonesian, English, or a mix. Keep the client's wording where it matters.
- **Do not repeat** a question already answered in P0 or earlier in P1 unless you are checking
  a contradiction.
- **Ask a follow-up** when an answer is ambiguous, absolute, or suspiciously generic. Example:
  “You said ‘young people’ — do you mean students, young professionals, or families with
  children? The difference changes the message and the photos.”
- **Explain why** a question matters when the client hesitates. Tie it to a decision: navigation,
  proof, conversion, or content.
- **Separate confirmed facts from suggestions.** If the client says “maybe we should add online
  ordering”, record it as a suggestion, not a requirement.
- **Mark unavailable information as `unknown`.** Never fill gaps with plausible demographics,
  prices, history, awards, or customer counts.
- **Record contradictions** instead of silently resolving them. Keep both versions, name the
  decision maker, and ask them to resolve it.
- **Respect refusal.** Record the topic as refused and its impact; do not pressure the client.

## Optional deterministic planner

If you need a starting point, run:

```bash
node "$B2D_HOME/scripts/interview-plan.mjs" \
  --category "<cafe|restaurant|clinic|retail|service|generic>" \
  --known "business_model,products_services" \
  --format plan
```

It returns the remaining dimensions and category-specific probes. It is a planning aid, not a
script for the conversation: adapt, skip, and follow up based on the actual answers.

## Outputs

Use these schemas:

- `$B2D_HOME/core/schemas/business-profile.schema.json`
- `$B2D_HOME/core/schemas/finding.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `research/business_profile.json`

Capture the ten dimensions in structured form. Use `null` when unknown, and list the gap in
`unknowns`. Example shape:

```json
{
  "schemaVersion": "1.0.0",
  "projectId": "kopi-senja",
  "updatedAt": "2026-12-03T11:00:00+07:00",
  "businessModel": "Walk-in café sales, with whole-bean retail as a secondary stream",
  "productsServices": [
    {
      "name": "Coffee and light meals",
      "description": "Espresso drinks, manual brew, pastries",
      "priceOrRange": "IDR 25,000–60,000",
      "status": "observed"
    }
  ],
  "revenuePriorities": [
    { "priority": "Walk-in café sales on weekday afternoons", "status": "observed" }
  ],
  "uniqueSellingProposition": "A quiet, plant-filled workspace for remote workers",
  "differentiation": "Work-friendly seating and long stays, less formal than a co-working space",
  "targetAudience": [
    {
      "segment": "Remote workers and students near the campus",
      "needs": "Quiet seating, reliable Wi-Fi, long opening hours",
      "status": "observed"
    }
  ],
  "customerBehavior": [
    { "behavior": "Discover the café through Instagram and word of mouth", "status": "observed" }
  ],
  "customerProblems": ["Needs a calm place to work without buying a full meal"],
  "marketPositioning": "More work-friendly than nearby cafés, less formal than a co-working space",
  "brandPerception": {
    "current": "Friendly neighborhood café",
    "desired": "The default work café in the area"
  },
  "websiteObjectives": ["Increase weekday daytime visits", "Make the menu and location obvious"],
  "primaryConversion": "Get directions or reserve a table via WhatsApp",
  "operationalConstraints": [
    { "constraint": "Opening hours are not yet confirmed", "status": "unknown" }
  ],
  "contentManagement": {
    "requirements": ["Owner must be able to update menu items and opening hours"],
    "status": "observed"
  },
  "functionalRequirements": [
    {
      "requirement": "Mobile-friendly menu page",
      "priority": "must",
      "status": "confirmed",
      "source": "client statement, P1 interview"
    }
  ],
  "currentState": "Instagram-only presence with a link-in-bio",
  "desiredState": "A clear site that answers menu, location, and atmosphere questions",
  "assumptions": ["Most weekday customers arrive between 09:00 and 15:00"],
  "unknowns": ["Exact opening hours", "Whether online ordering is wanted"],
  "sources": [
    {
      "type": "client_statement",
      "reference": "internal/stages/P1-discovery/v1/discovery-notes.md#offer",
      "capturedAt": "2026-12-03T10:40:00+07:00"
    }
  ]
}
```

Status values:

- `confirmed` — the client explicitly confirmed the fact as a requirement or fact.
- `observed` — stated by the client but not independently confirmed.
- `suggested` — an idea or recommendation, not a decision.
- `unknown` — not available.

### `research/discovery-report.md`

A readable synthesis for the freelancer and, after curation, the client. Keep it free of raw
transcripts, internal scoring, and speculation. Sections:

```markdown
# Business Discovery — <Business Name>

## Snapshot
- What the business does:
- Business model:
- Location and service area:

## Offer
- Products/services and priority:
- Revenue priorities:
- Pricing or range (only if supplied):

## Customers
- Primary audience:
- Secondary audience:
- Customer behaviour and buying/visiting process:
- Problems and needs:
- How customers currently describe the business:

## Positioning
- Alternatives considered:
- Differentiators (claimed vs proven):
- Current and desired perception:

## Website
- Objectives:
- Primary conversion and expected user action:
- Required functions:
- Operational constraints:
- Content-management needs:
- Explicit non-goals:

## Facts, assumptions, and unknowns
- Confirmed facts:
- Observed but unconfirmed:
- Assumptions (labelled):
- Unknowns:

## Sources
- Dated interview notes, supplied documents, or links.
```

Distinguish current state from desired state. Do not present a client statement as an
independently verified fact. Do not invent demographics, testimonials, or results.

### Stage records

Create in `internal/stages/P1-discovery/v<N>/`:

- `interview-plan.md` — participants, topics, and evidence gaps actually planned. Note skipped
  dimensions and why.
- `discovery-notes.md` — dated notes with speaker and source reference. Raw and internal.
- `discovery-synthesis.md` — the evidence-checked synthesis, contradictions, and open issues.
- `gate.json` — draft gate listing inputs, outputs, validation, and `openIssues`.

### Client-facing summary

Create `client/brief/discovery-summary.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — for client review
> **Version:** 1
> **Based on:** P1 discovery v1
> **Prepared:** <YYYY-MM-DD>
```

It should contain only what the client needs to confirm: business model, offer, audience,
positioning, website objectives, primary conversion, requirements, and open questions. Omit raw
notes, scoring, internal criticism, and unresolved speculation.

## Findings and evidence

Append material findings to `internal/findings.json`:

- Use stable IDs; never reuse.
- Client statements are `observed` unless independently confirmed. Client confirmation of a
  client-owned fact can be `verified`; market claims, customer counts, and results cannot be
  verified merely by repetition.
- Every finding needs a source, confidence, design implication, `clientFacing`, and
  `recordedAt`.
- Useful categories: `business_model`, `offer`, `audience`, `problem`, `positioning`, `brand`,
  `objective`, `conversion`, `requirement`, `constraint`, `risk`.
- If sources contradict, record both and flag the contradiction. Do not average them into a
  fabricated middle.

### Traceability

Every P1 input that later stages depend on must be identifiable: audience, offer, revenue
priority, conversion, operational constraint, and content-management need. P2 must be able to
name the P1 gap each research question tests, and P5 must be able to name the P1 audience and
conversion each page serves. If a later stage cannot name it, the discovery is incomplete.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

## Present the approval gate

Because P1 follows P0, include a compact combined P0/P1 summary:

- business name, category, location, and requested scope from P0;
- business model, revenue priorities, and primary offer;
- primary and secondary audience, customer behaviour, with evidence status;
- positioning, differentiation, and proof status;
- website objectives, primary conversion, and expected user action;
- operational constraints and content-management needs;
- required functions and explicit non-goals;
- confirmed facts, observed statements, assumptions, and unknowns across both stages;
- contradictions and open issues;
- the generated structure (`inputs/`, `research/`,
  `internal/stages/P0-intake/v1/`, `internal/stages/P1-discovery/v<N>/`, `client/brief/`);
- validator result;
- the exact question: approve P1 v<N>, or request changes.

The freelancer is the human reviewer of the internal gate. Where the contract also requires
client confirmation of facts or scope, record that confirmation before the gate is approved.
Then **stop**. Do not start P2. Do not treat silence, file creation, or positive feedback on a
different artifact as approval.

## Failure handling

- **P0 not approved:** stop; do not start P1.
- **Decision maker unavailable:** gate is `blocked`; record the dependency.
- **Answers conflict:** keep both, identify the decision maker, record the resolution.
- **Client refuses a topic:** record the refusal and its impact; mark affected findings
  `unknown`.
- **Discovery reveals the project is not viable:** stop and recommend a scope reset instead of
  forcing P2.
- **No evidence for a claim:** keep it `unknown` or `observed` and say what would confirm it.
