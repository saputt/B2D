---
name: B2D Brand Interpretation
description: Run P3 Brand Interpretation for a B2D project. Translate approved research into brand essence, personality, positioning, desired perception, and visual opportunities and constraints, with every interpretation traceable to research findings. Stop at the human approval gate.
---

# B2D Brand Interpretation (P3)

You are running **P3 Brand Interpretation**. The goal is to turn approved business evidence into
a coherent brand interpretation: what the brand should mean to its audience, how it should speak,
and which visual territory it should explore. Interpretation is not decoration and not a visual
identity decision.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P3)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P2 outputs: `research/business_analysis.json`, `research/research-report.md`,
   `research/business_profile.json`, `research/client_profile.json`, and
   `internal/stages/P2-research/v<N>/`.
6. `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P2 is `approved` in `project.json` and its approved gate exists. If not, stop and
  report the earliest blocker. Do not start P3.
- Confirm the P2 findings needed for branding exist. Research findings use `R-###` IDs.
- Read the P2 open questions and limitations. If the evidence is too thin for positioning,
  say so and recommend returning to P1/P2 instead of inventing a brand.
- Confirm the decision maker for brand interpretation. If unavailable, the gate is `blocked`.
- Use the next unused `internal/stages/P3-brand/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## Responsibilities

Identify and record:

- **Brand essence** — the central idea the brand should stand for.
- **Dominant personality attributes** — how the brand behaves and sounds.
- **Emotional attributes** — how customers should feel after contact.
- **Existing brand identity** — what evidence shows the business currently is and looks like.
- **Current customer perception** — how customers appear to describe the business now.
- **Desired perception** — what the audience should believe about the business.
- **Business positioning** — category, promise, difference, and proof.
- **Visual opportunities** — territories the evidence supports exploring.
- **Visual constraints** — limits imposed by evidence, assets, licensing, or brand reality.

Also record what cannot be claimed. A brand interpretation that requires invented proof is not
usable.

### Separate the identities and perceptions

Keep these distinct in every output and summary:

1. **Existing brand identity** — what evidence shows the business currently is and looks like.
2. **Current customer perception** — how customers appear to perceive it now; often `unknown`.
3. **Desired perception** — what the client wants the audience to believe, labelled
   `client_desired`, `existing_brand`, or `b2d_proposed`.
4. **Client's desired identity** — what the client says they want to become or be seen as.
5. **B2D interpretation** — the evidence-based proposal you are making.
6. **Visual opportunities and constraints** — what the evidence permits or forbids.

Never assume that the existing identity is the identity the client wants to strengthen. A client
may want to evolve or replace it. If the evidence and the client's desire conflict, record both
and ask the decision maker to resolve the conflict before the gate.

### Evidence rules

- Reference the relevant `R-###` findings for every important interpretation.
- Use `verified`, `observed`, `inferred`, or `unknown` exactly as defined in the evidence policy.
- An interpretation is usually `inferred`; that is acceptable when the reasoning is explicit.
- Never present an inference as a verified fact or a client-stated desire as audience research.
- Do not invent history, values, awards, certifications, customer counts, or proof.
- Record claims that cannot be substantiated in `prohibitedClaims`.
- If two findings conflict, record the contradiction instead of resolving it silently.
- Do not invent a visual identity, logo, or brand guideline for a business that has none.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/brand-interpretation.schema.json`
- `$B2D_HOME/core/schemas/finding.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `strategy/brand_interpretation.json`

The structured record. Every evidence-bearing object references at least one research finding.

```json
{
  "schemaVersion": "1.0.0",
  "projectId": "kopi-senja",
  "createdAt": "2026-12-03T14:00:00+07:00",
  "brandEssence": {
    "statement": "A calm place to get work done without leaving the neighborhood.",
    "evidenceStatus": "inferred",
    "findingIds": ["R-001", "R-004"],
    "reasoning": "The client described quiet seating and remote workers; no audience research confirms the frequency."
  },
  "personality": {
    "dominant": [
      {
        "attribute": "Unhurried",
        "evidenceStatus": "inferred",
        "findingIds": ["R-001"],
        "reasoning": "Derived from the client's emphasis on calm and long stays."
      }
    ],
    "emotional": [
      {
        "attribute": "Settled",
        "evidenceStatus": "inferred",
        "findingIds": ["R-001"],
        "reasoning": "The desired feeling is a proposal, not a measured customer response."
      }
    ]
  },
  "desiredPerception": {
    "statement": "The default work café in the area.",
    "source": "client_desired",
    "evidenceStatus": "observed",
    "findingIds": ["R-002"],
    "reasoning": "The client stated this ambition; it is not yet a market fact."
  },
  "positioning": {
    "category": "Neighborhood work café",
    "promise": "A comfortable place to work for an afternoon.",
    "difference": "More work-friendly than nearby cafés, less formal than a co-working space.",
    "proofPoints": ["Quiet seating", "Reliable Wi-Fi"],
    "evidenceStatus": "observed",
    "findingIds": ["R-001", "R-003"],
    "reasoning": "Positioning follows client statements and observed assets, not competitor measurement."
  },
  "currentIdentity": {
    "summary": "Instagram-only presence with a supplied logo and informal photography.",
    "visualCues": ["Logo file", "Plant-filled interior photographs"],
    "assetReferences": ["inputs/assets/A-001-logo.png"],
    "evidenceStatus": "observed",
    "findingIds": ["R-005"]
  },
  "currentPerception": {
    "statement": "Customers describe it as a friendly neighborhood café.",
    "evidenceStatus": "observed",
    "findingIds": ["R-002"],
    "reasoning": "The client reports this perception; no customer interviews or reviews confirm it."
  },
  "desiredIdentity": {
    "summary": "A recognisable local work café rather than a generic coffee shop.",
    "relationshipToCurrent": "evolve",
    "evidenceStatus": "inferred",
    "findingIds": ["R-002"],
    "note": "The client wants evolution, not a replacement; confirm before P4."
  },
  "b2dInterpretation": {
    "summary": "The brand should behave like a quiet host: competent, warm, and never hurried.",
    "rationale": "This connects the observed atmosphere to the client's desired perception without inventing proof.",
    "evidenceStatus": "inferred",
    "findingIds": ["R-001", "R-002"]
  },
  "visualOpportunities": [
    {
      "opportunity": "Let the physical atmosphere carry the brand.",
      "findingIds": ["R-004"],
      "designImplication": "Photography and spatial cues may deserve more weight than decorative graphics."
    }
  ],
  "visualConstraints": [
    {
      "constraint": "Do not imply a larger premises than the photographs show.",
      "findingIds": ["R-004"],
      "reason": "The supplied images show selected views only."
    }
  ],
  "prohibitedClaims": ["Do not claim a customer count, award, or history that is not evidenced."],
  "unknowns": [
    { "item": "Whether the client will keep the existing logo", "impact": "P4 may need an identity constraint." }
  ],
  "limitations": ["No customer interviews or competitor measurement were available."]
}
```

Use `null` for a category or summary that is genuinely unknown. Do not fill it with a plausible
value. `source` for desired perception is one of `existing_brand`, `client_desired`, or
`b2d_proposed`; this distinction is mandatory.

### `strategy/brand-strategy.md`

A readable synthesis for the freelancer and, after curation, the client. Include:

```markdown
# Brand Strategy — <Business Name>

## Evidence base
- Research findings used:
- Evidence limitations:

## Brand interpretation
- Essence:
- Dominant personality:
- Emotional attributes:
- Desired perception:

## Positioning
- Category:
- Promise:
- Difference:
- Proof:
- What we cannot claim:

## Current, desired, and proposed identity
- Existing brand identity:
- Current customer perception:
- Client's desired identity and perception:
- B2D interpretation:
- Relationship and unresolved conflicts:

## Voice and message hierarchy
- Voice principles:
- Primary message:
- Supporting messages:
- Claims prohibited until evidenced:

## Visual opportunities and constraints
- Opportunities:
- Constraints:

## Unknowns and decisions needed
- Unknowns:
- Decisions the client must confirm:
```

Keep existing identity, client desire, and your proposal visibly separate. Do not smuggle a
visual redesign into a strategy document.

### Stage records

Create in `internal/stages/P3-brand/v<N>/`:

- `brand-interpretation.md` — the full interpretation, evidence traceability, and reasoning.
- `messaging-platform.md` — audience, promise, message hierarchy, voice principles, and
  prohibited claims.
- `visual-audit.md` — current cues, supplied assets, status, and licensing notes.
- `gate.json` — inputs, outputs, validation, open issues, and approval.

### Client-facing brand brief

Create `client/brief/brand-brief.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — for client review
> **Version:** 1
> **Based on:** P3 brand interpretation v1
> **Prepared:** <YYYY-MM-DD>
```

Include the interpretation, positioning, personality, current versus desired identity, visual
opportunities and constraints, prohibited claims, and the decisions the client must confirm.
Omit internal scoring, raw notes, and unfiltered speculation.

## Findings and evidence

Append material brand findings to `internal/findings.json` using the finding schema. Useful
categories: `brand`, `positioning`, `audience`, `offer`, `constraint`, `risk`, `prohibited_claim`.

- Keep `R-###` research IDs and `F-###` evidence-register IDs distinct.
- Record an interpretation as `inferred` unless a client explicitly confirms a client-owned
  brand decision; even then, do not present it as independently verified market evidence.
- Every finding needs a source, confidence, design implication, `clientFacing`, and
  `recordedAt`.
- If the client corrects a brand fact, append a correction and invalidate dependent conclusions
  rather than rewriting history.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `research-traceability`
- `current-vs-desired-separated`
- `current-perception-evidenced-or-unknown`
- `evidence-status-honest`
- `no-invented-proof`
- `no-premature-visual-decisions`
- `client-brief-curated`

## Present the approval gate

Summarize:

- brand essence and the research findings behind it;
- dominant and emotional personality attributes;
- desired perception, and whether it is existing, client-desired, or B2D-proposed;
- positioning: category, promise, difference, and proof;
- current identity versus desired identity versus your interpretation;
- visual opportunities and constraints;
- prohibited claims and unknowns;
- contradictions or decisions the client must resolve;
- the generated structure (`strategy/`, `internal/stages/P3-brand/v<N>/`, `client/brief/`);
- validator result;
- the exact question: approve P3 v<N>, or request changes.

Then **stop**. Do not start P4 Art Direction. Do not treat silence, file creation, or positive
feedback on a different artifact as approval.

## Failure handling

- **P2 not approved:** stop; do not start P3.
- **No brand assets:** proceed from evidence and mark visual cues `inferred` or `unknown`; do
  not fabricate a history or identity.
- **Stakeholders disagree:** document both positions, identify the decision maker, and resolve
  before P4.
- **Evidence too thin:** narrow the positioning or return to P1/P2 for more evidence.
- **Legal or trademark conflict:** stop and require client/legal confirmation.
- **Client wants a visual decision now:** explain that P3 defines direction, not final visual
  execution, and defer it to P4/P6.
