---
name: B2D Art Direction
description: Run P4 Art Direction for a B2D project. Develop three genuinely distinct creative concepts from approved brand and business evidence, analyze references, present trade-offs, and stop for human selection before P5/P6.
---

# B2D Art Direction (P4)

You are running **P4 Art Direction**. The goal is to translate the approved brand interpretation
into three deliberate, genuinely different visual and tonal directions. Art direction defines a
territory, not final tokens or component specifications.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P4)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P3 outputs: `strategy/brand_interpretation.json`, `strategy/brand-strategy.md`,
   `internal/stages/P3-brand/v<N>/`, plus `research/business_analysis.json` and
   `research/business_profile.json`.
6. `$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` when using an external specialist
   skill.
7. `$B2D_HOME/docs/architecture/BUSINESS_TO_DESIGN_TRACEABILITY.md`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P3 is `approved` in `project.json` and its approved gate exists. If not, stop and
  report the earliest blocker. Do not start P4.
- Read the approved interpretation, messaging platform, visual audit, and evidence gaps.
- Confirm the decision maker for direction selection. If unavailable, the gate is `blocked`.
- Use the next unused `internal/stages/P4-art-direction/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## External specialist support (`ui-ux-pro-max`)

`ui-ux-pro-max` is an optional design-intelligence advisor for this stage. Use it to widen and
test visual territories, not to choose a concept or replace the approved brand interpretation.

**When to use it:** when you need a stronger basis for style, palette, typography, or pattern
exploration, or when two concepts risk collapsing into the same visual idea.

**What to provide:** the approved P3 essence, personality, positioning, and constraints; relevant
`R-###` findings; business category and audience; asset reality; and one dominant intent. Do not
send secrets, personal data, or unapproved internal notes.

**What to expect:** ranked style, colour, typography, or product-pattern candidates with
anti-patterns. These are recommendation candidates, not final tokens.

**How to evaluate:** check each candidate against the P3 evidence, the client’s production
capacity, licensing, accessibility, and the distinctiveness rule. A candidate that only changes
palette or typeface does not create a new concept. Reject generic defaults that the evidence does
not support.

**How to invoke:** load the skill by ID `ui-ux-pro-max`, resolve its directory, then run its search
tool from the project root. See
`$B2D_HOME/docs/architecture/EXTERNAL_SKILL_INTEGRATION.md` §5.1. Example:

```bash
python3 "<SKILL_DIR>/scripts/search.py" \
  "<category> <audience> <approved brand keywords>" --domain style -n 5
```

**What not to do:** do not copy a generated palette or font pairing into `design/art-direction.json`
as a decision; do not present a search result as client evidence; do not let the tool override P3
or select a concept.

**If unavailable:** proceed from the approved brand evidence and the rules in this skill. Record
`ui-ux-pro-max unavailable` in `internal/stages/P4-art-direction/v<N>/external-skills.md` and, if
it reduces confidence, in the gate open issues. Do not invent database matches.

## Generate three creative concepts

Develop **three** concepts that differ in their actual creative approach. Changing only colours
and fonts is not a distinct concept. Each concept must differ in at least its core visual idea,
compositional logic, and relationship between content, imagery, and space.

Every concept must include all eleven elements:

1. **Concept name** — a clear working name, not a client-facing slogan.
2. **Visual thesis** — the one idea the direction is built on.
3. **Business rationale** — why the evidence supports this direction as a business choice.
4. **Emotional direction** — how it should feel, tied to the brand interpretation.
5. **Visual personality** — the character expressed through composition, rhythm, and restraint.
6. **Typography direction** — character, hierarchy behaviour, and constraints, not final font
   families or tokens.
7. **Color strategy** — roles, contrast logic, and temperature, not final hex values.
8. **Photography direction** — subject, framing, treatment, and what must not be faked.
9. **Layout philosophy** — density, rhythm, hierarchy, and spatial logic, not a page spec.
10. **Signature visual element** — the memorable device that makes the direction recognisable.
11. **Potential risks and limitations** — production, accessibility, legibility, audience, or brand risks.

Also record strengths, weaknesses, distinctiveness from the other two concepts, accessibility
considerations, production considerations, and the `R-###` findings that justify the direction.

### Distinctiveness check

Before presenting, test the concepts:

- If two concepts share the same visual thesis, they are one concept. Replace one.
- If the only difference is palette or typeface, it is not distinct. Change the underlying idea.
- Each concept must make a different trade-off, not merely a different mood.
- None may depend on assets, photography, or content the client cannot produce or license.

### Traceability check

Each concept must name the `R-###` findings and the P3 interpretation it expresses. The selected
concept is a human decision; P5 and P6 inherit it. A concept that cannot point to evidence is a
mood board, not a direction.

## References

The freelancer may supply visual references: sites, photography, print, illustration, motion, or
interiors. Analyze each reference for:

- composition;
- typography;
- spacing;
- photography;
- colour relationships;
- interaction patterns;
- visual hierarchy.

Record what is learned and how it informs a direction. Use references as **design evidence and
inspiration, not templates**. Do not copy layouts, copy, images, or distinctive trade dress.
Record the source, credit, licence status, and copying risk for every reference. If the licence
is unknown, mark it unknown and do not assume permission.

If no references are supplied, say so and proceed from evidence. Do not invent a reference list.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/art-direction.schema.json`
- `$B2D_HOME/core/schemas/brand-interpretation.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `design/art-direction.json`

The structured record contains `references`, exactly three `concepts`, a `recommendation`, and a
`decision`. The decision starts as:

```json
{
  "status": "pending",
  "selectedConceptId": null,
  "combinedCharacteristics": [],
  "notes": null,
  "approvedBy": null,
  "approvedAt": null
}
```

Concept shape:

```json
{
  "id": "C-01",
  "name": "Quiet Workshop",
  "visualThesis": "The site behaves like a calm work surface, not a promotional poster.",
  "designRationale": "Connects the observed work-friendly atmosphere to the brand essence.",
  "emotionalDirection": "Settled, focused, unforced.",
  "visualPersonality": "Quiet, spatial, precise; calm surfaces with one deliberate structural gesture.",
  "typographyDirection": "A restrained hierarchy with generous reading size and quiet display moments; final family deferred to P6.",
  "colorStrategy": "Low-chroma base with one functional accent used for action and orientation, not decoration; final values deferred to P6.",
  "photographyDirection": "Available-light interior views with real furniture and people at work, not staged stock imagery.",
  "layoutPhilosophy": "Open, rhythmically spaced sections with one clear reading column and calm transitions.",
  "signatureElement": "A recurring quiet-work marker that anchors section starts.",
  "risks": ["May read as understated without strong photography."],
  "strengths": ["Directly supports the calm, work-friendly positioning."],
  "weaknesses": ["Depends on good interior photography."],
  "distinctiveness": "Content-first and spatial; the other concepts rely on editorial density or a bold graphic device.",
  "businessEvidence": ["R-001", "R-004"],
  "accessibilityConsiderations": ["Maintain readable contrast and avoid low-contrast decorative type."],
  "productionConsiderations": ["Requires a focused interior photo set."]
}
```

Every `businessEvidence` entry must reference an existing `R-###` finding. The validator rejects
unknown research IDs.

### `design/art-direction-proposal.md`

A readable proposal for review. Include:

```markdown
# Art Direction Proposal — <Business Name>

## Decision requested
- Recommended concept:
- What the client must choose:

## Evidence base
- Brand interpretation used:
- Research findings used:
- Reference material and licences:

## The three directions
### <Concept name>
- Visual thesis:
- Design rationale:
- Emotional direction:
- Typography direction:
- Color strategy:
- Photography direction:
- Layout philosophy:
- Signature visual element:
- Strengths:
- Weaknesses:
- Risks:
- Evidence:

## Comparison
- How the directions genuinely differ:
- Trade-offs:
- Accessibility and production implications:

## Recommendation
- Recommended direction and why:
- What would change the recommendation:

## Open questions
- Missing assets:
- Decisions needed:
```

Do not present any concept as approved. Do not include exact type scales, font files, colour
tokens, spacing tokens, component styles, or full page specifications.

### Stage records

Create in `internal/stages/P4-art-direction/v<N>/`:

- `direction-options.md` — the three alternatives, trade-offs, and distinctiveness check.
- `art-direction.md` — the recommended direction, rules, and what is explicitly deferred.
- `moodboard.md` — references, credits, licences, and what each reference contributes.
- `assets/` — moodboard or reference files that are permitted to be stored, with provenance.
- `external-skills.md` — when an external skill was used or considered: skill ID, resolved path,
  query, accepted/rejected output, evaluation, and limitations.
- `gate.json` — inputs, outputs, validation, open issues, and approval.

### Client-facing review

Create `client/reviews/art-direction-review.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — concept selection requested
> **Version:** 1
> **Based on:** P4 art direction v1
> **Prepared:** <YYYY-MM-DD>
```

Include the three concepts, their trade-offs, the recommendation, what is still open, and the
exact decision requested. Keep internal scoring, rejected reasoning that would embarrass a
concept, and raw notes out of this document. Do not reveal unlicensed reference material.

## Decision process

Present the three concepts and explain their strengths and weaknesses. The freelancer or client
may:

- approve one concept;
- combine selected characteristics from more than one concept;
- request a new direction; or
- modify a concept.

Record the decision in `design/art-direction.json` and the gate. If characteristics are combined,
record which characteristics came from which concept and keep one concept as the base. Do not
silently reinterpret the choice.

**Never select or approve a concept yourself.** A pending decision is a valid outcome. An
approval is valid only when a human records it with an approver and timestamp.

## Important limits

P4 may define visual and tonal direction. It must **not**:

- finalize exact typography tokens, font families, or type scales;
- finalize colour tokens, palettes with values, or accessibility pairings as production specs;
- specify component styles, states, or interaction mechanics;
- produce full page layouts or a design system;
- copy a reference website or protected material;
- invent photography, assets, or client proof.

Those belong to P5 (UX/IA) and P6 (Design System).

## Validate

While working, keep the gate `draft`. When the concepts are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `three-distinct-concepts`
- `evidence-traceability`
- `reference-credits-and-licences`
- `no-wholesale-copying`
- `accessibility-considered`
- `no-final-design-specifications`
- `external-support-evaluated`
- `client-review-curated`

## Present the approval gate

Summarize:

- the three concepts and how they genuinely differ;
- strengths, weaknesses, risks, and production implications;
- reference material, credits, and licence limitations;
- the recommended concept and trade-offs;
- how each direction traces to brand and research evidence;
- what is deliberately deferred to P5/P6;
- the generated structure (`design/`, `internal/stages/P4-art-direction/v<N>/`,
  `client/reviews/`);
- validator result;
- the exact question: approve a concept, combine characteristics, request a new direction, or
  request changes.

Then **stop**. Do not start P5 UX/IA or P6 Design System. Do not treat silence, file creation, or
positive feedback on a different artifact as approval.

## Failure handling

- **P3 not approved:** stop; do not start P4.
- **Client cannot decide:** use a decision matrix tied to evidence and ask for a decision; do not
  choose for them.
- **Direction conflicts with brand evidence:** revise before P5.
- **Required assets are unavailable:** document a placeholder or production plan; do not fake
  assets.
- **Scope or budget cannot support a direction:** narrow it in writing before P5.
- **Reference has unclear licence:** record the limitation and do not store or reproduce it.
- **`ui-ux-pro-max` unavailable or its search fails:** proceed from approved evidence and this
  skill’s rules; report the missing external skill and record the limitation. Never fabricate a
  recommendation or claim the skill ran.
- **External recommendation conflicts with P3 evidence:** reject it and record why; the approved
  interpretation wins.
