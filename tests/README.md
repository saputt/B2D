# Scenario Tests

These fixtures exercise the P0 intake and P1 discovery outputs, schemas, and adaptive interview
planner without contacting a real client.

```bash
npm run test:scenarios
npm run test:scenarios -- --keep   # keep generated workspaces for inspection
```

Each scenario creates a temporary workspace, imports its supplied assets through
`scripts/asset-add.mjs`, writes valid P0/P1 outputs and gates, and runs `scripts/validate.mjs`.
The P0 gate in a fixture is approved by a clearly labelled synthetic approver solely so the P1
fixture can be validated. It is not a real approval and must never be copied into client work.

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
