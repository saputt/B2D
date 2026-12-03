# P7 — Website Development and Visual QA

**Gate:** P6 approved and `deliverables/design-system/` released.

Minimum outputs for `v<N>/`:

- `build-plan.md` — stack, environments, integrations, and deployment approach.
- `content-migration.md` — final content sources and missing-content status.
- `qa-report.md` — visual, responsive, browser, accessibility, performance, SEO, form, and link checks.
- `launch-checklist.md` — domain, DNS, analytics, consent, backups, redirects, and rollback.
- `handoff.md` — credentials transfer, editing guidance, and support boundaries.
- `gate.json` — inputs, outputs, validation checks, open issues, approval.

Structured delivery records belong in `delivery/`:

- `delivery/qa-report.json` — machine-readable QA with screenshot evidence and verdict.
- `delivery/qa-report.md` — readable QA report.
- `delivery/handover-report.md` — final handover report.

Final outputs belong in `deliverables/website/`.
Client-facing copy after approval: `client/reviews/acceptance.md`.

Do not launch with unapproved copy, broken forms, inaccessible core flows, missing legal pages, or unresolved blocking defects. Record accepted exceptions explicitly in the gate. Do not claim screenshot inspection when screenshots were not captured and inspected.
