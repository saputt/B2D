# Accessibility — Ruang Rasa

> Stage: P6 Design System · Version 1 · 2026-12-03
> Target: **WCAG 2.2 AA** as agreed at P5.
> Every ratio below is computed from the HEX values in `design/color-palette.json` with the WCAG relative-luminance formula, not estimated by eye.

## 1. Contrast

### Text

| Foreground | Background | Ratio | AA minimum | Result | Use |
| --- | --- | --- | --- | --- | --- |
| `text` #1F1B16 | `background` #F6F1E7 | **15.21:1** | 4.5 | pass | Body copy on the page ground |
| `text` #1F1B16 | `surface` #EDE5D6 | **13.68:1** | 4.5 | pass | Body copy on the deeper band |
| `primary` #2E231A | `background` #F6F1E7 | **13.60:1** | 3 (large) | pass | Display headings |
| `primary` #2E231A | `surface` #EDE5D6 | **12.23:1** | 3 (large) | pass | Display headings on band |
| `secondary` #6D5B47 | `background` #F6F1E7 | **5.76:1** | 4.5 | pass | Secondary headings and meta |
| `secondary` #6D5B47 | `surface` #EDE5D6 | **5.18:1** | 4.5 | pass | Secondary headings on band |
| `muted` #5F574B | `background` #F6F1E7 | **6.32:1** | 4.5 | pass | Descriptions, captions, last-verified |
| `muted` #5F574B | `surface` #EDE5D6 | **5.69:1** | 4.5 | pass | Descriptions on band |
| `accent` / `interactive` #A6401F | `background` #F6F1E7 | **5.53:1** | 4.5 | pass | Accent links on ground |
| `accent` / `interactive` #A6401F | `surface` #EDE5D6 | **4.97:1** | 4.5 | pass | Accent links on band |
| `background` #F6F1E7 | `accent` #A6401F | **5.53:1** | 4.5 | pass | Label on a filled accent button |

The tightest text pair is accent on surface at **4.97:1** — above 4.5 but with little headroom. No lighter accent may be substituted.

### Non-text

| Boundary | Against | Ratio | Minimum | Result |
| --- | --- | --- | --- | --- |
| `border` #877D6B | `background` #F6F1E7 | **3.60:1** | 3 | pass |
| `border` #877D6B | `surface` #EDE5D6 | **3.24:1** | 3 | pass |

The pairing rule is drawn in `primary` ink, not `border`, so it is never mistaken for a decorative hairline. Any boundary that carries meaning uses ink or this border, never a lighter tint.

### States

| State | Value | Check |
| --- | --- | --- |
| Hover | #8A3216 | 8.24:1 with the paper label on the accent fill |
| Focus | #1F1B16 | 15.21:1 against the ground; ring sits on paper via 2px offset |
| Active | #6E2710 | 10.71:1 with the paper label |
| Disabled | #C4BAA9 | Exempt from contrast; also paired with a muted label and loss of fill/underline |

Disabled is never the only signal: the label changes and the control loses its underline or fill, so colour is not the sole cue.

## 2. Focus

- **Ring:** 2px solid `#1F1B16`, offset 2px.
- On the accent fill the offset creates a paper gap, so the ring never sits directly on `#A6401F` (which would be 2.75:1 and fail).
- Never `outline: none` without a replacement.
- The ring is visible at 200% zoom and is not clipped by the footer, header or image frames.
- The current-page nav link uses a 2px underline **plus** `aria-current="page"`, so focus and current state are distinguishable.

**Build fallback if `outline-offset` is clipped:** use two stacked `box-shadow` rings — 0 0 0 2px paper, 0 0 0 4px ink. This is a build-time fallback, not a change to the system.

## 3. Keyboard

- Tab order follows the DOM: skip link → header → page content → footer.
- The skip link (CMP-15) is first, becomes visible on focus, and moves focus to `<main id="main" tabindex="-1">`.
- The mobile menu trigger is a `<button>` with `aria-expanded` and `aria-controls`. Enter/Space opens; Escape closes; focus returns to the trigger.
- No custom widgets, no roving tabindex, no arrow-key-only controls, no keyboard trap.
- The map iframe is focusable but must not trap focus. If it does, replace it with the static-map variant.
- The plain WhatsApp number is a separate focus stop so it can be selected without launching the app.
- No content is reachable only by hover.

## 4. Semantics

- One `<h1>` per page. Section headings follow h2 → h3 → h4 without skipping.
- Landmarks: `<header>`, `<nav aria-label="Navigasi utama">`, `<main id="main">`, `<footer>` with `<nav aria-label="Navigasi footer">`.
- Menu is a list of items, not a layout table. Hours may be a table with day/time headers, or a description list.
- Prices, hours and addresses are text, never images.
- The map has a descriptive `title` and a preceding text link.
- Language is declared as `lang="id"` on `<html>`.
- Links describe their destination: “Buka di Google Maps”, “Lihat Makanan Utama” — never “klik di sini”.

## 5. Motion

- Durations: 80ms press, 120ms hover, 200ms panel and image fade, 320ms maximum.
- `prefers-reduced-motion: reduce` removes the panel slide, image fade, press translation and all transitions; state changes become instant.
- There is no autoplay video, no parallax, no scroll-triggered reveal, no carousel, no animated GIF.
- No element flashes more than three times per second.

## 6. Target size and layout

- Minimum target **44×44px**, including tertiary text links through padding, with at least 8px between adjacent targets.
- No horizontal scrolling at 320px.
- Text remains readable at 200% zoom without loss of content; the Menu price column moves beneath its item if the row cannot hold both.
- Touch targets are not reduced on desktop; the header keeps 44px height even when the type is 13px.

## 7. Images

- Every content image has specific alt text naming the dish, drink or room.
- Captions are visible text below the frame, not hover overlays.
- No text is placed over photography, so no contrast overlay is needed.
- If an image fails, a caption-only block with a border replaces it; no broken-image icon.
- Interior images are not used as decoration or to imply a space that has not been photographed.

## 8. Time and status

- “Open now” is expressed in words plus a last-verified date; not a green dot.
- Hours use a consistent 24-hour format (`10.00–22.00`).
- The last-verified date is visible text, not a tooltip.
- If hours are unknown, the block is omitted rather than defaulting to “tutup”.

## 9. Accepted exceptions

**None.** No accessibility exception is requested at P6. Every contrast pair in use passes; every interactive component has a visible focus state; no motion is required to understand content.

If a future decision introduces a failing pair or a keyboard trap, it must be revised before approval, not recorded as an exception.

## 10. Verification status

| Check | Status | Note |
| --- | --- | --- |
| Contrast from HEX | pass | Computed values above; validator re-checks the palette |
| Focus visibility | specified, not rendered | Requires browser verification in P7 |
| Keyboard order | specified, not rendered | Requires browser verification in P7 |
| 200% zoom / 320px | specified, not rendered | Requires P7 viewport testing |
| Reduced motion | specified, not rendered | Requires P7 emulation |
| Screen-reader labels | specified, not rendered | Requires P7 testing with a real screen reader |
| Target sizes | specified | 44px minimum token applied to all components |

P6 defines the standard; P7 proves it in a browser. Nothing in this document claims runtime verification.
