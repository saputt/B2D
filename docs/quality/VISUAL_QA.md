# Visual QA

**Applies to:** P7  
**Primary artifact:** `delivery/qa-report.json` (`screenshotEvidence`, `visualIssues`, `responsiveChecks`)  
**Schema:** `core/schemas/qa-report.schema.json`

---

## 1. Purpose

A source-code review cannot prove that a page looks right. Visual QA inspects **actual
browser-rendered screenshots** at the required viewports and records what was seen. A design is
"approved" because a human approved the direction; it is "visually QA passed" only when the built
page was rendered, captured, inspected, and found acceptable.

Visual QA is evidence collection, not taste. Each observation must point to a screenshot path,
a viewport, and a page.

---

## 2. Required viewports

Capture and inspect at minimum:

| Viewport | Width | Purpose |
| --- | --- | --- |
| Mobile | 390px | Primary real-world context for most local-business sites. |
| Tablet | 768px | Intermediate layout and breakpoint behaviour. |
| Desktop | 1440px | Full composition and hierarchy. |

Add intermediate widths (for example 430px, 1024px) when a layout changes there or when the
design system declares another breakpoint.

Each screenshot must record:

- a stable `SS-##` ID;
- the workspace-relative `path`;
- the `pageId` it shows;
- the viewport `name` and its `viewportWidth` / `viewportHeight`;
- the actual PNG `imageWidth` / `imageHeight`;
- the `captureMethod` (`playwright`, `puppeteer`, `browser_manual`, `other`);
- the `capturedAt` timestamp;
- `inspected: true` only after a human or agent actually looked at the image.

The validator reads the PNG header. A screenshot whose real dimensions differ from the recorded
dimensions fails. An unreadable file, an image smaller than 320×320, or two byte-identical images
fails as placeholder evidence. Screenshots are stored under
`internal/stages/P7-build-qa/v<N>/screenshots/`.

---

## 3. What to evaluate

For every captured screenshot, inspect:

| Area | Questions |
| --- | --- |
| Visual hierarchy | Is the primary message and primary action obvious at a glance? Does the eye land where the approved information priority says it should? |
| Typography | Are the approved families, scale, weights, measure, and line height used? Is anything cramped, clipped, or oversized? |
| Spacing | Are section, component, and inline spacing consistent with the approved tokens? Is the page rhythm deliberate? |
| Composition | Do sections align to the grid and container? Is there unintended imbalance, crowding, or emptiness? |
| Image quality | Are images sharp, correctly sized, and free of upscaling artefacts? |
| Image cropping | Are subjects framed and cropped as the asset direction requires? Are faces, logos, or products cut off? |
| Responsive layout | Does each viewport adapt intentionally rather than merely shrink? |
| Component consistency | Do buttons, cards, navigation, and form controls match the design system across pages? |
| CTA visibility | Is the primary conversion action visible, legible, and not competing with noise? |
| Brand consistency | Do colour, type, imagery, and voice match the approved art direction and brand interpretation? |
| Horizontal overflow | Does any element exceed the viewport width or force sideways scrolling? |

Where an implementation improvement is needed, `frontend-design` may advise on the fix. Its
recommendation is not approval and does not override the approved business requirements or design
system.

---

## 4. Design guideline review

Invoke `web-design-guidelines` when available and evaluate:

- semantic HTML structure and landmark use;
- accessible names for controls and images;
- visible focus indicators;
- keyboard reachability and operability;
- interaction patterns (menus, dialogs, disclosures);
- form labels, hints, and error association;
- colour contrast against the approved palette;
- responsive behaviour at declared breakpoints.

Record the review in `accessibilityObservations` with `category` and `status`. A guideline that
conflicts with an approved business requirement is **documented, not silently applied**. State the
conflict and the decision. If the skill is unavailable, say so, use the internal checklist, and
record the limitation in `knownLimitations`; do not claim it ran.

---

## 5. Responsive QA

For each required viewport, record a `responsiveChecks` entry (`RC-##`) with explicit booleans:

- `horizontalOverflow`
- `brokenLayout`
- `textClipping`
- `overlappingComponents`
- `unusableButtons`
- `navigationFailures`
- `incorrectImageCrops`
- `inappropriateContentOrder`

A check may be `pass` only when every boolean is `false`. A `fail` check forces the overall verdict
to `not_ready`. Content order is checked against the approved page structure: mobile may reorder
sections, but not in a way that buries the offer, the proof, or the primary action.

---

## 6. Issue recording

Visual defects use `visualIssues` (`VQ-##`) for backward compatibility and also appear in the
unified `issues` array (`IS-##`) with full context. Every issue records:

- category (`visual`, `responsive`, `accessibility`, `semantics`, …);
- severity (`critical`, `high`, `medium`, `low`, `informational`);
- affected `pageId` and `viewport`;
- reproduction steps;
- screenshot or evidence path;
- recommended fix;
- status (`open`, `in_progress`, `fixed`, `accepted`, `deferred`);
- for accepted issues, an approver and acceptance note.

Severity guide:

| Severity | Meaning | Publication effect |
| --- | --- | --- |
| `critical` | Blocks use or trust; broken core layout, invisible CTA, unreadable content. | Blocks publication. |
| `high` | Serious quality or accessibility failure on a primary page or viewport. | Blocks publication unless fixed or explicitly accepted. |
| `medium` | Visible defect that does not block the core task. | Track; fix before or shortly after launch. |
| `low` | Minor polish issue. | Track. |
| `informational` | Observation or future improvement. | No gate effect. |

Critical and high issues must be `fixed` or `accepted` with a recorded approver; the validator
rejects a ready verdict while they remain open.

---

## 7. Iteration and re-testing

1. Capture the current build.
2. Inspect and record findings.
3. Fix the implementation, not the screenshot.
4. Re-capture the affected viewport and re-inspect.
5. Update the issue status and evidence path.

A screenshot from before a fix is stale evidence. Do not leave an `open` issue pointing at an image
that no longer represents the build.

---

## 8. Honesty rules

- A screenshot that was never opened is not evidence. Leave `inspected: false` and do not claim a
  visual pass.
- Do not reuse one image for multiple viewports, and do not record dimensions the file does not
  have.
- Do not claim cross-browser coverage that was not exercised.
- Synthetic fixture screenshots in tests demonstrate the mechanism; they are not client evidence.
