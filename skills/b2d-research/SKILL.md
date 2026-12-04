---
name: B2D Research
description: Run P2 Business Research for a B2D project. Analyze six business dimensions from available evidence, record sourced findings and limitations, identify evidence-based design opportunities, and stop at the human approval gate.
---

# B2D Business Research (P2)

You are running **P2 Business Research**. The goal is to test and extend the client's account
with independent evidence: physical environment, offer, customer experience, existing visual
identity, market and competitors, and audience and culture. Research is evidence collection, not
speculation.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P2)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P1 outputs: `research/client_profile.json`,
   `research/business_profile.json`, `research/discovery-report.md`, and
   `internal/stages/P1-discovery/v<N>/`.
6. `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P1 is `approved` in `project.json` and the approved gate exists. If not, stop and
  report the earliest blocker. Do not start P2.
- Read the P1 open questions and evidence gaps. P2 answers decisions, not curiosity.
- Use the next unused `internal/stages/P2-research/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## Research dimensions

Analyze six dimensions. For each, record what is actually available, what it supports, and what
remains unknown. Use `unknown` rather than filling a gap with a plausible assumption.

### 1. Physical environment

When relevant and available, examine supplied photographs, storefront images, maps, and site
descriptions for:

- interior design and layout;
- materials and finishes;
- lighting;
- furniture;
- spatial atmosphere;
- exterior and storefront;
- the physical customer experience.

Record only what the evidence shows. A photo shows what is visible in that frame, not the whole
premises. If no physical evidence exists, mark the dimension `unknown` and explain the limit.

### 2. Products and services

From menus, service lists, product photos, the existing site, and client statements, capture:

- main products and services;
- product categories;
- service characteristics;
- presentation;
- product differentiation;
- important customer-facing information such as price, availability, or preparation time.

Do not invent prices, ingredients, specifications, certifications, or availability. If the
client did not supply a price, leave it unknown.

### 3. Customer experience

Map how customers currently discover, evaluate, and interact with the business:

- discovery channels;
- interaction and enquiry paths;
- purchase or booking journey;
- customer expectations;
- friction points.

Distinguish the current journey from a desired future journey. A friction point is a finding
only when evidence supports it; otherwise label it a hypothesis in `unknownInformation` or as an
`inferred` finding with its reasoning.

### 4. Existing visual identity

Audit what exists, without redesigning it:

- logo and marks;
- typography;
- color usage;
- photography;
- social media consistency;
- existing website design.

Record whether each element is supplied, observed, inconsistent, missing, or unknown. Do not
recommend a new color, font, layout, or component. Visual observations may support a later P3/P4
decision, but P2 does not make those decisions.

### 5. Market and competitors

Research competitors **only when sufficient identifying information is available** — for
example, names and locations supplied by the client, or a clear existing website or social
profile. When evidence is insufficient, record the gap and do not invent competitors.

For each comparable, compare:

- positioning;
- services or offer;
- website structure;
- visual patterns;
- differentiation opportunities.

Rules:

- Use public, accessible sources and preserve the URL and access date.
- Do not invent traffic, revenue, ratings, reviews, customer counts, or market share.
- Do not treat a competitor's marketing claim as fact.
- Do not recommend copying protected material, copy, images, or distinctive trade dress.
- Record when a site is inaccessible, geo-blocked, or paywalled.

### 6. Audience and culture

Use **client-confirmed** audience segments and supported observations to identify:

- audience segments;
- audience needs;
- customer expectations;
- cultural and geographic context where the evidence supports it.

Do not infer sensitive personal attributes such as health conditions, religion, ethnicity,
income, or family status. Do not invent demographics. If a segment is an interpretation, mark
the finding `inferred` and explain what would confirm it.

## Sources

Use only sources that are actually available. Typical sources:

- client-provided documents;
- uploaded photographs and assets;
- existing website;
- public business profiles;
- social media links;
- competitor websites;
- client interviews.

If web research is needed, use reliable sources and preserve the source URL and access date.
Do not assume every website is accessible. If a source cannot be opened, record it as
`unavailable` with the reason; do not describe what it might contain.

Source priority follows `docs/evidence-policy.md`. A client statement is `observed` unless the
client explicitly confirms a client-owned fact or a reliable independent source verifies it.

## Evidence model

Every important finding in `research/business_analysis.json` must contain exactly:

| Field | Meaning |
| --- | --- |
| `id` | Stable identifier, `R-001` onward. Never reuse. |
| `dimension` | One of the six dimension IDs. |
| `finding` | One clear finding statement. |
| `evidence_status` | `verified`, `observed`, `inferred`, or `unknown`. |
| `source` | Object with `type`, `reference`, `accessedAt`, and optional `note`. |
| `confidence` | `high`, `medium`, or `low`. Separate from evidence status. |
| `reasoning` | Why the evidence supports the finding, and what it does not prove. |
| `business_implication` | What this means for the business decision, offer, audience, or conversion. |
| `design_implication` | What this means for content, UX, or later design decisions — not a final design choice. |

Do not promote an inference to a fact because it is useful or repeated. Confidence must not
replace evidence status. An inferred finding cannot be presented as verified.

Also append material findings to `internal/findings.json` using
`$B2D_HOME/core/schemas/finding.schema.json`. Map them honestly:

- `findings.json` uses `statement` for the finding text and camelCase fields;
- `business_analysis.json` uses the snake_case research model above;
- keep IDs distinct (`R-###` for research findings, `F-###` for the evidence register);
- a research finding may reference the corresponding `F-###` in its reasoning or notes.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/business-analysis.schema.json`
- `$B2D_HOME/core/schemas/finding.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `research/business_analysis.json`

Include:

- `executiveSummary` — the most decision-relevant conclusion, in a few sentences;
- `dimensions` — a summary and finding IDs for all six dimensions, using `null` when nothing is
  known;
- `findings` — the evidence-backed findings;
- `unknownInformation` — dimension, missing item, and why it matters;
- `opportunities` — evidence-based business opportunities, linked to finding IDs;
- `designConstraints` — constraints the evidence imposes, linked to finding IDs;
- `limitations` — access limits, missing sources, and what the research cannot conclude.

Example finding:

```json
{
  "id": "R-001",
  "dimension": "customer_experience",
  "finding": "Customers currently discover the café through Instagram and arrive without checking the menu.",
  "evidence_status": "observed",
  "source": {
    "type": "interview",
    "reference": "internal/stages/P1-discovery/v1/discovery-notes.md#discovery",
    "accessedAt": "2026-12-03T11:00:00+07:00",
    "note": "Owner description; not independently measured."
  },
  "confidence": "medium",
  "reasoning": "The owner described the current journey. No analytics or customer interviews were supplied, so the frequency is unknown.",
  "business_implication": "Price and location questions arrive before a visit, so the site must answer them without requiring contact.",
  "design_implication": "The menu and location should be reachable from the first screen, and the site should not assume visitors already know the offer."
}
```

### `research/research-report.md`

A readable report for the freelancer and, after curation, the client. It must contain:

1. **Executive summary** — the decision-relevant conclusion.
2. **Business observations** — what was observed, by dimension.
3. **Evidence-backed findings** — the findings with status, confidence, source, reasoning, business implication, and design implication.
4. **Unknown information** — what is missing and why it matters.
5. **Business opportunities** — evidence-based opportunities, not design prescriptions.
6. **Design constraints** — limits the evidence imposes.
7. **Research limitations** — inaccessible sources, missing data, and scope limits.

Keep internal speculation and raw notes out of any client-facing version.

### Traceability

Every finding must connect a source to a business implication and a design implication. P3 may
only cite `R-###` findings that exist here; P4 and P5 inherit those references. A finding whose
design implication is already a colour, font, layout, or component belongs in a later stage, not
in P2.

### Stage records

Create in `internal/stages/P2-research/v<N>/`:

- `research-plan.md` — questions tied to decisions, sources, and limits;
- `source-inventory.md` — source, URL/path, access date, reliability, and use;
- `research-log.md` — checks, results, contradictions, and inaccessible sources;
- `competitor-analysis.md` — comparables and evidence, or an explicit statement that none were
  available;
- `market-and-audience.md` — demand, audience, context, and risks with sources;
- `gate.json` — inputs, outputs, validation, and `openIssues`.

### Client-facing summary

Create `client/brief/research-summary.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — for client review
> **Version:** 1
> **Based on:** P2 research v1
> **Prepared:** <YYYY-MM-DD>
```

Include only sourced, client-safe findings, the limitations that affect interpretation, and the
questions the client must confirm. Do not copy raw notes, internal scoring, or speculation.

## Important restrictions

Research identifies business context and design implications. It must **not**:

- select colors, fonts, type scales, or palettes;
- choose layouts, grids, or page compositions;
- specify website components, interactions, or visual styles;
- write final marketing copy or invent brand claims;
- present an inference as a verified fact;
- fabricate competitors, reviews, ratings, analytics, or customer data;
- recommend copying protected competitor material.

Those decisions belong to later stages and to the client's approval.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `sources-have-access-dates`
- `evidence-status-honest`
- `no-fabricated-competitors`
- `no-premature-design-decisions`
- `dimensions-addressed-or-unknown`
- `client-summary-curated`

## Present the approval gate

Summarize:

- the six dimensions and what was actually available for each;
- the most important evidence-backed findings, with status and confidence;
- unknown information and why it matters;
- business opportunities and design constraints;
- contradictions between client statements and external evidence;
- sources that were inaccessible or unreliable;
- the generated structure (`research/`, `internal/stages/P2-research/v<N>/`,
  `client/brief/`);
- validator result;
- the exact question: approve P2 v<N>, or request changes.

Then **stop**. Do not start P3 Brand Interpretation without explicit approval. Do not treat
silence, file creation, or positive feedback on a different artifact as approval.

## Failure handling

- **P1 not approved:** stop; do not start P2.
- **No reliable sources:** record `unknown`, limit conclusions, and do not fill gaps with
  assumptions.
- **Source contradicts the client:** record both and ask the decision maker to resolve.
- **Significant business risk:** pause and escalate before P3.
- **Access or paywall blocks a critical question:** record the limitation and decide whether the
  project can proceed.
- **Insufficient competitor identifiers:** record the gap; do not invent competitors.
