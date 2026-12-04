# Accessibility

Target: **WCAG 2.2 AA**.

## Contrast

All ratios below are computed from the HEX values in `color.md`, not estimated.

| Pair | Ratio | Minimum | Result |
| --- | --- | --- | --- |
| text / background | 15.21:1 | 4.5 | pass |
| text / surface | 13.68:1 | 4.5 | pass |
| primary / background | 13.60:1 | 3.0 | pass |
| primary / surface | 12.23:1 | 3.0 | pass |
| secondary / background | 5.76:1 | 4.5 | pass |
| secondary / surface | 5.18:1 | 4.5 | pass |
| muted / background | 6.32:1 | 4.5 | pass |
| muted / surface | 5.69:1 | 4.5 | pass |
| accent / background | 5.53:1 | 4.5 | pass |
| accent / surface | 4.97:1 | 4.5 | pass |
| background label / accent fill | 5.53:1 | 4.5 | pass |
| border / background | 3.60:1 | 3.0 | pass |
| border / surface | 3.24:1 | 3.0 | pass |

The tightest pair is accent on surface at 4.97:1. Do not lighten the accent.

## Focus

- 2px solid `#1F1B16`, offset 2px, on every interactive element.
- Never remove the outline without an equally visible replacement.
- On accent fills the offset creates a paper gap; the ink ring is never placed directly on the accent.
- Visible at 200% zoom and not clipped by containers.
- Current page uses underline plus `aria-current="page"`, so it is distinguishable from focus.

**Fallback:** if `outline-offset` is clipped, use two stacked box-shadows: `0 0 0 2px #F6F1E7, 0 0 0 4px #1F1B16`.

## Keyboard

- Tab order: skip link → header → main → footer.
- Skip link is first, becomes visible on focus, targets `<main id="main" tabindex="-1">`.
- Mobile menu: `aria-expanded`, `aria-controls`; Escape closes; focus returns to trigger.
- No keyboard trap. If the map iframe traps focus, replace it with a static map.
- WhatsApp number is its own focus stop so it can be selected without launching the app.
- No content is hover-only.

## Semantics

- One `h1` per page; headings descend without skipping.
- Landmarks: header, nav (labelled), main, footer with a second labelled nav.
- Menu is a list; hours are a table or description list.
- Prices, hours and addresses are text, never images.
- Map has a `title` and a preceding text link.
- `<html lang="id">`.
- Links name their destination.

## Motion

- 80–320ms; all state changes respect `prefers-reduced-motion`.
- No autoplay, parallax, scroll reveal, carousel or animated GIF.
- Nothing flashes more than three times per second.

## Layout and targets

- Minimum 44×44px targets, at least 8px apart.
- No horizontal scroll at 320px.
- 200% zoom without content loss; menu price wraps beneath the item if needed.
- Body copy 17px minimum; essential content never below 15px.

## Images

- Specific alt text naming dish, drink or room.
- Visible captions, never hover overlays.
- No text over photography.
- Failure becomes a caption-only bordered block.
- Interior images only when supplied by the owner.

## Status and time

- “Open now” in words plus a last-verified date, not a colour dot.
- 24-hour time format (`10.00–22.00`).
- Last-verified date is visible text, not a tooltip.
- Unknown hours omit the block; never default to closed.

## Pre-launch checklist

- [ ] Contrast checked from the rendered CSS, not only the token file.
- [ ] Keyboard-only pass through every page, including the mobile panel.
- [ ] Screen-reader pass on navigation, menu, hours and map.
- [ ] 200% zoom and 320px width without horizontal scroll.
- [ ] Reduced-motion emulation confirmed.
- [ ] Every image has alt text and a visible caption.
- [ ] Every link has descriptive text.
- [ ] No focusable element is hidden behind hover.
- [ ] No accessibility exception is accepted without a recorded rationale.
