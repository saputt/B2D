# Scenario Tests

These fixtures exercise the P0 intake, P1 discovery, and P2 research outputs, schemas, and
adaptive interview planner without contacting a real client.

```bash
npm run test:scenarios
npm run test:scenarios -- --keep   # keep generated workspaces for inspection
```

Each scenario creates a temporary workspace, imports its supplied assets through
`scripts/asset-add.mjs`, writes valid P0/P1/P2 outputs and gates, and runs `scripts/validate.mjs`.
The P0 and P1 gates in a fixture are approved by a clearly labelled synthetic approver solely so
later stages can be validated. They are not real approvals and must never be copied into client
work.

For P2 the runner also checks that all six dimensions are present, that evidence status and
confidence stay separate and valid, that every finding has a source access date, that
`market_competitors` remains `unknown` when no competitor identifiers exist, that referenced
finding IDs resolve, and that findings do not contain premature colour, font, or layout choices.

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
