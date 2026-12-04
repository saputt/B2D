# QA Report — Ruang Rasa

## Tested viewports
- 390 × 844 (mobile)
- 768 × 1024 (tablet)
- 1440 × 900 (desktop)

## Functional tests
- FT-01 Primary navigation reaches every approved page: pass — Keyboard and pointer navigation both reach the approved pages.
- FT-02 Primary call to action works: pass — The primary action resolves to the approved contact destination.
- FT-03 Mobile menu opens, closes, and navigates: pass — Menu is operable by touch and keyboard.
- FT-04 Contact form validates and submits: pass — Required-field errors and the success state were exercised.
- FT-05 Images load without layout failure: pass — Approved images reserve space and render without broken placeholders.

## Accessibility observations
- AX-01 Semantic structure: pass — Each page exposes one main landmark and one h1.
- AX-02 Keyboard and focus: pass — Every interactive element is reachable with a visible focus ring.
- AX-03 Forms: pass — Inputs have visible labels and errors are linked to fields.
- AX-04 Colour contrast: pass — Text and interactive colours meet the approved contrast target.

## Visual issues
- VQ-01 high Mobile hero spacing: fixed — Hero content sat too close to the header at 390px. Fix: Applied the approved mobile section spacing token.
- VQ-02 low Desktop navigation alignment: fixed — Navigation items were off by 4px at 1440px. Fix: Aligned navigation to the container edge.

## Performance observations
- PF-01 Largest Contentful Paint: 1.8s against <= 2.5s — pass
- PF-02 Cumulative Layout Shift: 0.02 against <= 0.1 — pass

## Screenshot evidence
- SS-01 390x844: internal/stages/P7-build-qa/v1/screenshots/home-390.png (inspected: true)
- SS-02 768x1024: internal/stages/P7-build-qa/v1/screenshots/home-768.png (inspected: true)
- SS-03 1440x900: internal/stages/P7-build-qa/v1/screenshots/home-1440.png (inspected: true)

## Known limitations
- Fixture screenshots are synthetic and do not represent a real client site.
- Cross-browser testing was limited to the fixture browser profile.

## Remaining issues
- None blocking.

## Verdict
ready
