# Scenario Tests

These fixtures exercise the P0 intake, P1 discovery, P2 research, P3 brand interpretation,
P4 art direction, P5 UX/IA, P6 design-system, and P7 QA outputs, schemas, and adaptive interview
planner without contacting a real client.

```bash
npm run test:scenarios
npm run test:scenarios -- --keep   # keep generated workspaces for inspection
```

Each scenario creates a temporary workspace, imports its supplied assets through
`scripts/asset-add.mjs`, writes valid P0–P7 outputs and gates, and runs `scripts/validate.mjs`.
The P0–P6 gates in a fixture are approved by a clearly labelled synthetic approver solely so
later stages can be validated. They are not real approvals and must never be copied into client
work.

## Utility script tests

```bash
npm run test:scripts
npm test   # script tests plus scenario tests
```

`tests/run-scripts.mjs` exercises the deterministic scripts in temporary directories:

- project creation, slug normalization, metadata, and standard directories;
- duplicate-project refusal without overwriting the existing manifest or client files;
- selected-schema and artifact validation, including readable failures;
- project status, approval reporting, incomplete stages, and missing artifacts;
- project listing without modifying manifests;
- invalid JSON, missing `project.json`, and missing projects roots.

For P2 the runner also checks that all six dimensions are present, that evidence status and
confidence stay separate and valid, that every finding has a source access date, that
`market_competitors` remains `unknown` when no competitor identifiers exist, that referenced
finding IDs resolve, and that findings do not contain premature colour, font, or layout choices.

For P3 it checks that existing, client-desired, and B2D-proposed identity remain separate, that
desired perception declares its source, that prohibited claims are recorded, and that every
brand reference resolves to a research finding.

For P4 it checks that exactly three concepts exist, that names and theses are distinct, that each
concept has all ten required elements plus trade-offs, that references carry licence and
copying-risk notes, and that the decision remains `pending` with no approver until a human acts.

For P5 it checks that every page has a purpose, audience need, business goal, and sections; that
every section has purpose, audience, content requirements, and goal; that the primary flow covers
a primary conversion; that page and section references resolve across all four experience files;
and that content gaps and fields have an owner and status.

For P6 it checks that every design file traces to the selected art-direction concept, that
typography, colour roles, layout, and breakpoints are complete, that recorded contrast checks
pass, that components are limited to approved pages, that interactions reference real
components, that asset direction covers purpose, ratio, and crop, and that the P6 gate remains
unapproved until a human acts.

For P7 it checks that the design system was released, the QA report covers 390px, 768px, and
1440px, tested pages exist, screenshot evidence exists and was inspected, no critical or major
issue remains open in a ready verdict, functional/accessibility/performance checks pass, the
handover covers the required sections, the website deliverable exists without internal paths,
no acceptance record is created early, and the P7 gate remains unapproved until a human acts.

## Scenarios

| File | What it checks |
| --- | --- |
| `cafe.json` | Café probes: atmosphere, menu, dine-in, location |
| `restaurant.json` | Restaurant probes: menu categories, ordering, reservations, delivery |
| `clinic.json` | Clinic probes: services, doctors, trust signals, appointment booking |
| `incomplete-information.json` | Missing location, goal, decision maker, services, and budget stay `null`/`unknown` |
| `no-logo.json` | No logo supplied; the inventory records only photos and a menu |
| `instagram-only.json` | Instagram plus photos, no website; no logo or website is invented |

The runner also checks that `scripts/interview-plan.mjs` omits topics already marked known, which
is the deterministic part of adaptive interviewing. The conversational adaptation itself is a
skill behavior and must still be reviewed in a real session.
