# Client Deliverables and Audience Boundaries

B2D produces three different classes of material. Mixing them is one of the fastest ways to
leak internal reasoning, embarrass the freelancer, or present an unsupported claim as fact.

## 1. The three classes

### Internal working documents

Material used to run the project. It may be rough, speculative, contradictory, or sensitive.

Examples:

- interview notes and raw transcripts;
- `internal/findings.json` and evidence logs;
- research captures and competitor scoring;
- open questions and assumptions;
- draft concepts and rejected directions;
- stage `gate.json` records;
- internal QA notes and known issues.

**Audience:** freelancer only. **Never share directly.**

### Client-facing documents

Curated documents written for the client to read, review, correct, or approve. They summarize
internal work, remove noise, and label uncertainty.

Examples:

- intake confirmation;
- discovery summary;
- research summary;
- brand platform summary;
- art-direction presentation;
- sitemap and UX summary;
- design-system overview;
- handoff notes.

**Audience:** client. **Share only when approved or clearly marked DRAFT for review.**

### Final website deliverables

Production artifacts handed over or launched.

Examples:

- website source or export;
- optimized images and fonts with documented licences;
- design tokens and component library;
- CMS configuration and content;
- deployment or handoff documentation.

**Audience:** client / production. **Share at the approved delivery point.**

## 2. Directory mapping

| Class | Directory | Rule |
| --- | --- | --- |
| Internal | `internal/` | Private by default. |
| Internal | `inputs/` | Intake brief, inventory, original supplied files; never shared directly. |
| Internal | `research/` | Structured client/business profiles and discovery report; never shared directly. |
| Internal | `strategy/` | Brand interpretation and messaging platform; never shared directly. |
| Internal | `design/` | Art direction plus P6 tokens, typography, colour, layout, components, interactions, and asset direction; never shared directly. |
| Internal | `experience/` | Sitemap, journeys, page structure, content requirements; never shared directly. |
| Internal | `delivery/` | P7 content-integrity register, QA report, handover record, screenshot evidence; never shared directly. |
| Client-facing | `client/brief/` and `client/reviews/` | Curated, labelled, no raw notes. |
| Final | `deliverables/website/` and `deliverables/design-system/` | Self-contained and approved. |
| Retired | `archive/` | Preserved for audit, not current. |

A client-facing document must live under `client/`. A stage may keep an internal draft in its
version directory, but the gate's `audience: "client"` output points to the curated copy in
`client/`.

## 3. Shareability matrix

| Artifact | Internal | Client | Deliverable |
| --- | --- | --- | --- |
| Intake brief with private notes | Yes | No | No |
| Intake fact/scope confirmation | Source | Yes | No |
| Raw discovery transcript | Yes | No | No |
| Discovery summary | Source | Yes | No |
| Findings register | Yes | No | No |
| Research log and source captures | Yes | No | No |
| Research summary | Source | Yes | No |
| Competitor scoring / speculation | Yes | No | No |
| Brand platform | Yes | Yes, curated | No |
| Rejected art directions | Yes | Optional, if useful | No |
| Selected art direction | Yes | Yes | Reference in build |
| Sitemap and journeys | Yes | Yes | No |
| Design tokens and component specifications | Yes | Overview only | Yes |
| QA report with internal issues | Yes | No | No |
| Launch checklist | Yes | No, unless requested | Handoff copy |
| Website source | Working copy | No | Yes |
| Handoff notes | Source | Yes | Yes |

When in doubt, keep it internal and ask.

## 4. Status labels

Every client-facing document must start with a small status block:

```markdown
> **Status:** DRAFT — for client review
> **Version:** 1
> **Based on:** P2 research v1, P3 brand v1
> **Prepared:** 2026-12-03
```

Allowed statuses:

- **DRAFT — for client review** — may contain open questions; not approved.
- **APPROVED** — approved by the named client approver on the recorded date.
- **SUPERSEDED** — retained for reference; not current.

Never send an unlabelled document. Never label something approved when the gate is not approved.

## 5. Curation process

To turn internal work into a client-facing document:

1. Start from the approved or reviewed internal output.
2. Remove raw notes, scoring, speculation, and unrelated client data.
3. State facts with their evidence status where the distinction matters.
4. Present inferences as hypotheses or recommendations, not facts.
5. List open questions and decisions the client must make.
6. Add the status block and version reference.
7. Review for confidentiality, accuracy, and tone.
8. Send only through the agreed channel; record the approval.

Client-facing does not mean "everything true"; it means "curated, safe, and appropriate".

## 6. What must never be sent automatically

- `internal/findings.json` or raw evidence exports.
- Interview transcripts or private stakeholder comments.
- Competitor scoring, SWOT notes, or internal criticism.
- Speculative audience demographics or personas without evidence.
- Rejected concepts, unless deliberately presented as options.
- Internal QA issues before they are resolved or framed appropriately.
- Credentials, account details, or private client data.
- Any material belonging to another client.
- Unlicensed fonts, images, or code.

## 7. Naming and versions

Use descriptive lowercase kebab-case names and keep the stage reference visible:

```text
client/brief/intake-confirmation.md
client/brief/discovery-summary.md
client/brief/research-summary.md
client/brief/brand-brief.md
client/reviews/art-direction-review.md
client/reviews/ia-review.md
client/reviews/design-system-review.md
client/reviews/acceptance.md
deliverables/website/
deliverables/design-system/
```

If a client-facing document changes materially, create a new version and keep the old one
archived. Do not silently overwrite an approved document.

## 8. Final deliverable package

A complete delivery should include:

- production website source or export;
- build and deployment instructions;
- design tokens and component documentation;
- licensed assets with attribution and licence notes;
- content source and editing instructions;
- analytics, consent, and integration configuration notes;
- QA summary without internal-only commentary;
- handoff notes covering ownership and maintenance boundaries;
- a list of known limitations and accepted exceptions.

Do not include internal research, gate history, or raw findings unless the client explicitly
asks and the freelancer approves the disclosure.

## 9. Confidentiality and personal data

- Collect only what the project needs.
- Keep sensitive client information in `internal/`.
- Do not put personal data in filenames or public URLs.
- Do not reuse one client's material in another client's workspace.
- Remove client credentials from documents and repositories before handoff.
- If a client requests deletion, confirm scope, archive what is required for legal/audit
  purposes, and document the action.

## 10. Delivery checklist

Before sharing anything:

- [ ] Audience is correct: internal, client, or deliverable.
- [ ] Status label is present and accurate.
- [ ] Version and source stage are stated.
- [ ] No internal notes, scoring, or speculation leaked.
- [ ] Every factual claim is evidenced or labelled.
- [ ] Inferences are presented as inferences.
- [ ] No invented testimonials, history, customers, awards, or metrics.
- [ ] Assets are licensed and credited.
- [ ] Client approval is recorded where required.
- [ ] A second review has checked names, links, dates, and confidentiality.

## 11. Handoff boundary

Handoff is a deliberate event, not a folder copy.

- Confirm the client accepted the P7 gate.
- Confirm what is being transferred and what remains the freelancer's responsibility.
- Transfer credentials through a secure channel, never in a public repo or chat log.
- State maintenance, warranty, and support boundaries in writing.
- Keep an internal copy for audit and future revisions.
