# Evidence Policy

**Status:** Required for every B2D stage  
**Schema:** `core/schemas/finding.schema.json`  
**Register:** `internal/findings.json`

---

## 1. Purpose

B2D exists to stop website decisions from being built on assumptions. This policy defines how business findings are classified, recorded, challenged, and shared.

Every important finding must be traceable to a source and must carry an honest evidence status. If the evidence is weak, the record must say so. If there is no evidence, the record must say `unknown`.

---

## 2. Evidence status categories

Every finding has exactly one status.

### Verified

Directly supported by reliable evidence or explicit client confirmation of a factual matter.

Use `verified` when:

- the client confirms a fact in writing and is the authoritative source for it;
- a reliable public record, document, or first-party data source supports it;
- the finding can be checked independently and the source is recorded.

Do not use `verified` for:

- a plausible interpretation;
- an unsourced claim repeated by several people;
- a competitor's marketing claim treated as fact;
- a client statement that the client has not confirmed and that cannot be checked.

Client confirmation is strong evidence for facts the client owns, such as services offered, opening hours, or approved business history. It is not independent verification of market claims, customer numbers, or results.

### Observed

Directly visible in supplied materials or observed during research, without independent confirmation.

Use `observed` when:

- a page, menu, post, or document shows something;
- a client says something in an interview but has not confirmed it as a formal fact;
- a public website displays a claim;
- a pattern is visible across supplied materials.

Observation is not verification. A testimonial on the client's old site is observed. It is not verified until its origin and permission are confirmed.

### Inferred

An interpretation based on available evidence. The evidence is recorded, but the conclusion is the analyst's judgement.

Use `inferred` when:

- deriving a likely audience from the offer and language;
- interpreting brand personality from visual and verbal cues;
- estimating a design implication from observed behaviour;
- connecting two facts into a conclusion that is not directly stated.

Every inference must state what it is based on and what would confirm or disprove it. An inference must never be presented as a verified fact.

### Unknown

Information that is unavailable, missing, refused, or not yet researched.

Use `unknown` when:

- the client has not supplied the information;
- no reliable source exists;
- access was denied or a source is unavailable;
- the team has not yet researched the question;
- the available evidence is too weak to support any conclusion.

`Unknown` is a valid, useful result. It prevents invented content and exposes dependencies.

---

## 3. Required finding record

Every important finding is stored in `internal/findings.json`:

```json
{
  "id": "F-001",
  "stage": "P1",
  "category": "offer",
  "statement": "The studio offers two core services: brand photography and editorial retouching.",
  "sources": [
    {
      "type": "client_statement",
      "reference": "internal/stages/P1-discovery/v1/discovery-notes.md#2026-03-04-offer",
      "capturedAt": "2026-03-04T10:20:00+07:00",
      "excerpt": "We do two things: shoot the campaign, then retouch it."
    }
  ],
  "evidenceStatus": "verified",
  "confidence": "high",
  "designImplication": "The services page should present two equal offers, not bury retouching as an add-on.",
  "clientFacing": true,
  "recordedAt": "2026-03-04T10:30:00+07:00"
}
```

Required fields:

| Field | Meaning |
| --- | --- |
| `id` | Stable identifier, `F-001` onward. Never reuse. |
| `stage` | Stage where the finding was established. |
| `category` | Short category such as offer, audience, positioning, proof, operations, constraint, risk. |
| `statement` | One finding. Do not combine unrelated claims. |
| `sources` | One or more sources with type and reference. |
| `evidenceStatus` | `verified`, `observed`, `inferred`, or `unknown`. |
| `confidence` | `high`, `medium`, or `low`. |
| `designImplication` | What the finding means for content, UX, art direction, or build. |
| `clientFacing` | Whether it may be used in an approved client summary. This is permission to consider it, not permission to share internal notes. |
| `recordedAt` | When the finding was added to the register. Preserve it when superseding. |

Optional fields: `tags`, `supersedes`, `notes`.

Use source types consistently:

| Type | Use |
| --- | --- |
| `client_statement` | A statement made by the client in conversation or message. |
| `client_document` | A document supplied by the client. |
| `supplied_asset` | A logo, photo, menu, deck, or other asset. |
| `website` | A public website or page. |
| `interview` | A recorded or noted customer/stakeholder interview. |
| `observation` | Direct observation during research or a site visit. |
| `third_party` | A review platform, directory, publication, or public record. |
| `analytics` | First-party analytics or search data. |
| `unavailable` | A source that could not be accessed. Record it; do not guess. |
| `other` | Anything else, explained in the reference. |

---

## 4. Confidence

Confidence describes how strongly the recorded evidence supports the statement. It is separate from status.

| Confidence | Use when |
| --- | --- |
| `high` | Multiple reliable sources agree, or an authoritative first-party source confirms it. |
| `medium` | One credible source supports it, or evidence is consistent but incomplete. |
| `low` | Evidence is thin, indirect, or contested; the finding is provisional. |

A `verified` finding can still have `medium` confidence if the source is authoritative but incomplete. An `inferred` finding can have `high` confidence as an interpretation while remaining explicitly inferred.

Confidence must not be raised merely because a claim is important to the project.

---

## 5. Source quality

Prefer sources in this order, adjusted for the question:

1. The client's written confirmation for facts the client owns.
2. First-party data and documents (analytics, CRM, contracts, official records).
3. Direct observation of the business, premises, or supplied materials.
4. The client's public website and official channels.
5. Reputable third-party publications, directories, and review platforms.
6. Competitor marketing and unverified public claims.
7. Aggregators, scraped summaries, and anonymous posts.

For every source, record:

- what it is;
- where it is (workspace path or URL);
- when it was captured;
- what it supports;
- its limitations.

A source that cannot be accessed is recorded as `unavailable` with the reason. It is not replaced with an assumption.

---

## 6. Promotion and demotion

### Promotion

A finding may move to a stronger status only when new evidence justifies it:

- `unknown` → `observed`: a source becomes available or the item is observed.
- `unknown` → `verified`: reliable evidence or client confirmation arrives.
- `observed` → `verified`: the client confirms a client-owned fact or reliable independent evidence confirms it.
- `inferred` → `observed`: direct observation supports the interpretation.
- `inferred` → `verified`: reliable evidence directly confirms the statement, not just the interpretation.

Promotion requires:

1. a new source or explicit client confirmation recorded in the finding;
2. a note explaining what changed;
3. a new or updated finding entry that preserves the earlier version;
4. re-checking dependent design decisions.

Do not edit the old status in place and erase history. Use `supersedes` and keep the prior record.

### Demotion

Demote a finding when:

- the source is retracted or found unreliable;
- the client corrects the fact;
- a contradiction emerges;
- the finding was overstated;
- the evidence is stale for the decision.

Record the correction, mark the old finding as superseded, and update dependent documents. Do not silently delete it.

---

## 7. Anti-fabrication rules

Never invent or imply:

- testimonials, reviews, ratings, or customer quotes;
- customer names, logos, demographics, or counts;
- business history, founding dates, awards, certifications, or partnerships;
- product specifications, availability, prices, or guarantees;
- revenue, growth, market share, or performance results;
- locations, service areas, opening hours, or staff numbers;
- competitor facts that have not been sourced;
- legal or regulatory compliance claims.

If the client wants a claim that cannot be supported:

1. explain the evidence gap;
2. propose an alternative that is true and useful;
3. record the limitation;
4. require explicit client acceptance if the claim is supplied by the client and presented as theirs, not as independently verified by B2D.

Placeholder copy is allowed only when clearly marked as placeholder and kept out of production. Placeholder copy must not contain invented facts.

---

## 8. Contradictions and uncertainty

When sources disagree:

1. Record both findings with their sources.
2. State the contradiction in `notes` and in the stage synthesis.
3. Identify the decision maker or authoritative source.
4. Record the resolution and its basis.
5. Re-check dependent decisions.

When the answer is still uncertain, keep `unknown` or `low` confidence. Do not average conflicting claims into a fabricated middle.

---

## 9. Client-facing use

`clientFacing: true` means a finding may be considered for a curated client document. It does not mean:

- the internal note may be sent;
- the finding is complete;
- the client has approved the wording;
- unverified implications may be dropped.

Client-facing documents must:

- use only approved findings or clearly labelled observations;
- omit internal scoring, raw notes, and unresolved speculation;
- preserve the distinction between verified, observed, inferred, and unknown;
- avoid presenting competitor analysis as fact without sources;
- be reviewed before sharing.

Internal research is never exposed automatically.

---

## 10. Review checklist

Before approving any stage gate:

- [ ] Every important business statement has a finding.
- [ ] Every finding has at least one source with a reference.
- [ ] Evidence status is accurate and not inflated.
- [ ] Confidence reflects the evidence, not the project's hopes.
- [ ] Inferences are labelled and not used as facts.
- [ ] Unknowns are recorded where information is missing.
- [ ] No fabricated testimonials, history, awards, customers, or claims exist.
- [ ] Contradictions are recorded and resolved or explicitly open.
- [ ] Client-facing material uses only approved findings.
- [ ] Superseded findings are preserved with the reason for change.
- [ ] Dependent design and content decisions were re-checked after a correction.

---

## 11. Reporting a finding to the user

When summarizing evidence in conversation, use a compact form:

```text
Finding: The business earns most revenue from repeat commercial clients.
Status: Observed — client interview, 2026-03-04.
Confidence: Medium — no CRM data supplied yet.
Implication: The site should make repeat ordering and account contact easy.
Open question: Can the client export 12 months of order data?
```

State what is known, how it is known, and what it means. Never let a confident writing style imply more certainty than the evidence supports.
