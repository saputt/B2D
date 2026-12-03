---
name: B2D Design System
description: Run P6 Design System and Asset Direction for a B2D project. Convert the approved art direction and UX architecture into an implementable design system with typography, semantic colour, layout, components, interaction specifications, and asset direction. Stop at the human approval gate before P7 development.
---

# B2D Design System (P6)

You are running **P6 Design System and Asset Direction**. The goal is to convert the approved
art direction and UX architecture into rules that can be implemented directly. This stage
specifies the system; it does not build the website.

Load before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P6)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`
5. The approved P4 outputs: `design/art-direction.json`, `design/art-direction-proposal.md`,
   `internal/stages/P4-art-direction/v<N>/`.
6. The approved P5 outputs: `experience/sitemap.json`, `experience/user-flows.json`,
   `experience/page-structure.json`, `experience/content-requirements.json`,
   `experience/ux-proposal.md`, `internal/stages/P5-ux-ia/v<N>/`.
7. `research/business_analysis.json`, `strategy/brand_interpretation.json`, and
   `research/business_profile.json`.

The pipeline contract wins if anything here conflicts with it.

## Preconditions

- Confirm P4 and P5 are `approved` in `project.json` and their approved gates exist. If not,
  stop and report the earliest blocker. Do not start P6.
- Confirm `design/art-direction.json` records an approved concept with a selected concept ID.
  A recommendation alone is not an approval.
- Read the selected concept, its moodboard and references, and the approved IA. Every design
  specification must trace back to that concept.
- Confirm technical constraints that affect the system: fonts and licences, target browsers,
  framework, CMS, accessibility target, and any localisation or content constraints.
- Use the next unused `internal/stages/P6-design-system/v<N>/` directory.
- Never assume an arbitrary working directory is the project; resolve the workspace first.

## Translate direction into a system

The art direction defines intent. P6 turns intent into implementable rules. For every major
decision record where it comes from in the selected concept.

Do not invent a new visual direction. If the approved direction cannot be implemented
accessibly or technically, document the conflict and stop for a decision rather than silently
substituting something else.

## 1. Typography

Define:

- font families and their roles;
- font weights actually used;
- the type scale with size, line height, weight, letter spacing, and usage;
- heading hierarchy from `h1` to the heading levels the pages actually use;
- responsive typography at each breakpoint;
- fallback stacks, loading strategy, and licence/status for every family.

Prefer a small, deliberate set. Do not add a third family without a reason. If a font is
planned rather than confirmed, say so; never claim a licensed font is available when it is not.

## 2. Colour system

Define semantic roles, each with an exact HEX value and usage:

- primary;
- secondary;
- accent;
- background;
- surface;
- text;
- muted;
- border;
- interactive;
- interaction states: hover, focus, active, disabled.

Explain how the palette relates to the approved art direction: which concept characteristics,
moodboard references, and brand qualities it expresses.

Check and record contrast for every text/background pair that will actually occur. Use WCAG
ratios: 4.5:1 for normal text and 3:1 for large text and non-text UI. Record the measured
ratio and whether it passes. Do not record a passing ratio you did not compute.

## 3. Layout system

Define:

- container maximum width, padding, and behaviour;
- grid columns for mobile, tablet, and desktop, with gutters;
- the spacing scale with names and values;
- breakpoints and what changes at each;
- section spacing for mobile, tablet, and desktop;
- responsive rules and content priority order.

Use the mobile priorities from P5. Layout must support the approved page structure; do not
invent a composition that contradicts the approved section order.

## 4. Components

Specify only components the project actually needs. Start from the approved pages and sections,
then derive the smallest set that implements them. A café with a home page, menu, about, and
location does not automatically need a dashboard, a multi-step wizard, or a carousel.

For each component record:

- stable ID (`CMP-01`, `CMP-02`, …);
- name and purpose;
- pages it is used on, using P5 page IDs;
- anatomy;
- variants;
- states (`default`, `hover`, `focus`, `active`, `disabled`, `loading`, `error`, `empty`,
  `success`) where relevant;
- responsive behaviour;
- accessibility requirements;
- content rules and limits.

Typical components may include navigation, buttons, links, cards, hero, forms, menus, footer,
and project-specific elements. Remove anything that does not serve a page or section. If a
component is not used on any page, it does not belong in the system.

## 5. Interaction specifications

For each interactive component define:

- hover, focus, active, disabled, and relevant async states;
- transition durations and easing;
- navigation behaviour on desktop, mobile, and keyboard;
- mobile interactions, including menu open/close and tap considerations;
- accessibility: visible focus, keyboard operation, reduced motion, and contrast.

Do not rely on hover-only affordances. Every interaction must be operable by keyboard and
understandable without animation. Respect `prefers-reduced-motion`.

## 6. Asset direction

For every required image, specify:

- purpose;
- subject;
- composition;
- aspect ratio;
- lighting;
- mood;
- crop behaviour;
- placement.

Derive assets from the approved direction and the actual page sections. Do not generate or
request arbitrary images that do not support the design direction. Do not invent photography,
premises, people, products, or claims that the business has not supplied or confirmed. Where an
asset depends on unavailable photography, record it as a dependency with an owner instead of
faking it.

## Outputs

Schemas:

- `$B2D_HOME/core/schemas/design-tokens.schema.json`
- `$B2D_HOME/core/schemas/typography.schema.json`
- `$B2D_HOME/core/schemas/color-palette.schema.json`
- `$B2D_HOME/core/schemas/layout-spec.schema.json`
- `$B2D_HOME/core/schemas/components.schema.json`
- `$B2D_HOME/core/schemas/interaction-spec.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `design/design-tokens.json`

The machine-readable token registry. It records:

- `sourceConceptId` and a short `sourceArtDirection` statement;
- `tokenFiles` paths to the detailed specifications;
- tokens for font, colour, space, size, radius, shadow, motion, and breakpoints.

Token names use the `category.name` form required by the schema. Keep the registry consistent
with the detailed files; do not define a token that no specification uses.

### `design/typography.json`

Families, weights, type scale, heading hierarchy, responsive typography, rules, and limitations.

### `design/color-palette.json`

Semantic roles with exact HEX values, interaction states, computed contrast checks, and the
stated relationship to the approved art direction.

### `design/layout-spec.json`

Container, grid, spacing scale, breakpoints, section spacing, and responsive rules.

### `design/components.json`

Only the components the project needs, each traced to pages via `usedOn`. Every component must
state anatomy, variants, states, responsive behaviour, accessibility, and content rules.

### `design/interaction-spec.json`

Interaction specifications per component, plus navigation and accessibility rules.

### `design/asset-direction.md`

A readable asset brief covering every required image with purpose, subject, composition, aspect
ratio, lighting, mood, crop behaviour, and placement. Mark unavailable assets as dependencies.

### Stage records

Create in `internal/stages/P6-design-system/v<N>/`:

- `tokens.json` — machine-readable tokens (the same registry written to `design/`).
- `components.md` — components, variants, states.
- `accessibility.md` — contrast, focus, semantics, motion.
- `usage.md` — composition and do/don't guidance.
- `gate.json` — inputs, outputs, validation, open issues, and approval.

### Client-facing review

Create `client/reviews/design-system-review.md` as a curated document. Start with:

```markdown
> **Status:** DRAFT — design system review requested
> **Version:** 1
> **Based on:** P6 Design System v1
> **Prepared:** <YYYY-MM-DD>
```

Include the typography direction, palette with roles, layout approach, component inventory,
interaction and accessibility approach, and the exact decisions requested. Omit internal
scoring, unresolved notes, and raw research.

### Final deliverable

Prepare `deliverables/design-system/` only after the gate is approved. It contains the final
tokens and component documentation for implementation and contains no internal scoring,
unresolved notes, or research commentary. Do not release it while the gate is still in review.

## Quality rules

The design system must be:

- **consistent** — one source of truth for tokens and roles;
- **responsive** — explicit behaviour at every breakpoint;
- **accessible** — contrast, focus, keyboard, semantics, and reduced motion specified;
- **implementable** — concrete values and states, not adjectives;
- **traceable** — every specification points to the approved art direction and IA.

Do not implement the website in this stage. Do not write production components, pages, or
framework code. Do not start P7.

## Validate

While working, keep the gate `draft`. When outputs are complete:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

Fix every error and re-run. The validator checks schemas, that every design file traces to the
selected concept, that token file paths exist, that recorded contrast ratios match recomputed
values and pass their target, that components reference existing pages, and that interactions
reference existing components. Then set the gate to `in_review` with recorded checks. Never set
`approval.approvedBy`, `approval.approvedAt`, or `status: "approved"`; only a human may do that.

Suggested gate checks:

- `schema`
- `traces-to-selected-concept`
- `typography-scale-and-responsive-defined`
- `colour-roles-and-contrast-verified`
- `layout-and-breakpoints-defined`
- `components-match-approved-pages`
- `interaction-states-and-accessibility-defined`
- `asset-direction-covers-required-images`
- `no-website-implementation`
- `client-review-curated`

## Present the approval gate

Summarize:

- the selected art direction and how the system expresses it;
- typography families, scale, and responsive behaviour;
- colour roles with HEX values and contrast results;
- layout, grid, spacing, and breakpoints;
- component inventory and why each exists;
- interaction and accessibility rules;
- asset direction and any asset dependencies;
- assumptions, limitations, and unresolved decisions;
- the generated files (`design/`, `internal/stages/P6-design-system/v<N>/`,
  `client/reviews/design-system-review.md`);
- validator result;
- the exact question: approve P6 v<N>, or request changes to typography, colour, layout,
  components, interactions, or assets.

Then **stop**. Do not start P7. Do not release `deliverables/design-system/` before approval.
Do not treat silence, file creation, or positive feedback on a different artifact as approval.

## Failure handling

- **P4 or P5 not approved:** stop; do not start P6.
- **No selected concept:** return to P4 and obtain a decision.
- **Contrast failure:** revise the palette; do not approve a failing pair.
- **Direction cannot be implemented accessibly or technically:** document the conflict and ask
  for a decision; do not silently substitute a new direction.
- **Component with no page usage:** remove it from the system.
- **Missing assets or licences:** record a dependency and owner; do not invent assets.
- **Client requests a new direction:** treat it as a change request and revise P4/P6.
