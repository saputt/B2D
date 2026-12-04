# Publication Readiness

**Applies to:** P7  
**Primary artifacts:** `delivery/content-integrity.json`, `delivery/qa-report.json`  
**Schemas:** `core/schemas/content-integrity.schema.json`, `core/schemas/qa-report.schema.json`

---

## 1. Purpose

"Looks finished" is not "ready to publish." Publication readiness is an evidence-based verdict that
the site is accurate, functional, accessible, and safe to release. It is composed of separate gates,
not a single success flag, so a failure can be located and explained.

---

## 2. The six quality gates

Each gate is recorded in `delivery/qa-report.json` under `qualityGates`, with `status`,
`assessedAt`, `evidence`, and `notes`.

| Gate | Question | Depends on |
| --- | --- | --- |
| `contentApproved` | Is every public business fact verified and correctly presented? | `delivery/content-integrity.json` readiness `ready`. |
| `designApproved` | Is the visual direction and system approved by a human? | P4 decision approved; P6 approved. |
| `visualQaPassed` | Were real screenshots captured and inspected at 390/768/1440? | Screenshot evidence and responsive checks. |
| `functionalQaPassed` | Were the real interactions exercised and passing? | Functional tests, including navigation and CTA. |
| `accessibilityReviewPassed` | Were semantics, keyboard, focus, contrast, forms, images, and motion reviewed? | Accessibility observations. |
| `publicationReady` | Is it safe to release? | All five gates above passed, no blocking issues, content ready. |

Status values: `passed`, `failed`, `pending`, `not_applicable`.

A gate may be `not_applicable` only with a recorded reason. It may not be silently omitted.

---

## 3. Publication rule

A site may be declared **publication ready** only when all of the following hold:

1. `contentApproved`, `designApproved`, `visualQaPassed`, `functionalQaPassed`, and
   `accessibilityReviewPassed` are all `passed`.
2. `delivery/content-integrity.json` `publicationReadiness.status` is `ready`.
3. No `critical` or `high` issue is `open`, `in_progress`, or `deferred`. Accepted issues require an
   approver and an acceptance note.
4. Screenshot evidence exists at 390px, 768px, and 1440px, was inspected, and has real dimensions.
5. Responsive checks pass at each required viewport.
6. Functional tests include `navigation` and `cta` and all recorded tests pass.
7. Accessibility observations all pass.
8. Performance observations do not fail.

The validator enforces these rules. It rejects a `ready` verdict that is not supported by the
evidence, and it rejects a `publicationReady` gate that passes while the other gates or content
readiness do not.

Verdict values in `qa-report.json`:

| Verdict | Meaning |
| --- | --- |
| `ready` | All gates pass and no accepted exceptions are carried. |
| `ready_with_accepted_exceptions` | All gates pass, but one or more issues are explicitly accepted by a human, with reasons. |
| `not_ready` | At least one gate, check, or blocking issue prevents release. |

`ready` must not carry accepted issues. `ready_with_accepted_exceptions` must name at least one.
There is no "probably fine" verdict.

---

## 4. Content readiness inputs

The content gate is driven by `docs/quality/CONTENT_INTEGRITY.md`. In summary:

- every required content category has a verified public item;
- `business_name` is always required and must match the approved client profile;
- required categories depend on project scope and are not inflated with irrelevant fields;
- sample, placeholder, pending, and unknown content is never presented as confirmed;
- an accepted exception is explicit, reasoned, and human-approved.

A site with unresolved **required** critical business information cannot be publication ready, even
if it renders perfectly.

---

## 5. Evidence expectations

Publication readiness must be reproducible from the workspace:

| Claim | Evidence |
| --- | --- |
| Content approved | `delivery/content-integrity.json` with `ready` readiness and verified required items. |
| Design approved | `design/art-direction.json` decision `approved`; approved P6 gate. |
| Visual QA passed | `screenshotEvidence` (real PNGs, recorded dimensions, inspected) and `responsiveChecks`. |
| Functional QA passed | `functionalTests` with method, evidence, and timestamp. |
| Accessibility passed | `accessibilityObservations` with method and evidence. |
| Publication ready | All of the above, plus no blocking issues and passing performance observations. |

Human sign-off is still required. The validator proves that the records are internally consistent;
it does not certify that a human actually looked at the site.

---

## 6. Known limitations

- Automated validation cannot judge taste, honesty of a recorded verification, or whether the
  screenshots genuinely show the deployed build.
- Cross-browser and real-device coverage is limited to what was actually tested and recorded.
- External-destination links can be verified to resolve but not always to belong to the client.
- Post-launch changes require a new P7 version; a passing report goes stale when the site changes.
- Synthetic test fixtures exercise the mechanism and are not evidence for a real client site.

---

## 7. Reporting

`delivery/qa-report.md` presents the six gates, the issue list with severities, the screenshot
index, and the limitations. `client/reviews/acceptance.md` is a curated acceptance record and does
not expose internal scoring. Do not announce "ready" in client material until the human approval
gate records it.
