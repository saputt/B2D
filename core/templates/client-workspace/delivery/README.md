# Delivery

Internal P7 delivery records. Never share this directory directly.

| Path | Purpose |
| --- | --- |
| `content-integrity.json` | Content status, source, verification, intended usage, required categories, publication readiness |
| `qa-report.json` | Structured rendered-site QA: viewports, functional tests, accessibility, classified issues, responsive checks, performance, screenshot evidence, six quality gates, verdict |
| `qa-report.md` | Readable QA report for review |
| `handover-report.md` | Website overview, stack, assets, deployment, limitations, maintenance |

Content statuses are `verified`, `pending_verification`, `sample`, `placeholder`, and `unknown`.
Sample, placeholder, and unverified items are never public content. The six quality gates
(`contentApproved`, `designApproved`, `visualQaPassed`, `functionalQaPassed`,
`accessibilityReviewPassed`, `publicationReady`) are assessed separately. See
`docs/quality/PUBLICATION_READINESS.md` in the framework.

Client-facing acceptance material belongs in `client/reviews/acceptance.md`. The production
website belongs in `deliverables/website/`. Do not place credentials in this directory.
