# Ruang Rasa — Design System

**Version:** P6 v1 · **Concept:** C-01 Meja Panjang · **Prepared:** 2026-12-03
**Status:** Approved at P6 v1 on 2026-12-03 by the Owner Ruang Rasa. Released for implementation; approval is recorded in `internal/stages/P6-design-system/v1/gate.json`.

This package is the implementation reference for the six-page Ruang Rasa website. It contains tokens, type, colour, layout, components, interaction rules and accessibility requirements. It is self-contained: no internal research notes or scoring are included.

## Files

| File | Contents |
| --- | --- |
| `tokens.css` | All design tokens as CSS custom properties, ready to import |
| `tokens.json` | The same tokens with types and descriptions |
| `typography.md` | Families, scale, headings, responsive behaviour, typesetting rules |
| `color.md` | Semantic palette, states, computed contrast checks |
| `layout.md` | Container, grid, spacing, breakpoints, section rhythm |
| `components.md` | Component inventory, anatomy, variants and content rules |
| `interaction.md` | Hover, focus, active, motion, navigation |
| `accessibility.md` | WCAG 2.2 AA requirements and verification checklist |
| `asset-direction.md` | Photography, logo, icon and favicon direction |

## The rule this system lives by

> **Every screen places one thing at a time, in the order a visit happens: drink, food, table, address.**

If a layout decision cannot be explained by that sentence, it does not belong to this direction.

## Non-negotiables

- Warm paper ground, ink text, **one** functional accent for the directions action.
- Two type voices: Fraunces for display, IBM Plex Sans for prices, hours and body.
- Banded composition, one idea per band; images may bleed, text never does.
- No shadows, glass, gradients, card stacks, carousels or dark luxury surfaces.
- No gold or brass, no pastel gradients, no neon, no second accent.
- No text over photography.
- No stock, AI-generated or borrowed interior imagery.
- No invented price, item, address, hour, number, URL, history or atmosphere claim.
- No third-party logo reproduced without confirmed usage terms.

## Quick start

1. Import `tokens.css`.
2. Self-host Fraunces and IBM Plex Sans as woff2 (`font-display: swap`, latin + latin-ext).
3. Apply the type scale from `typography.md`; use tabular numerals for prices.
4. Build the six pages in the section order defined by the approved UX architecture.
5. Use `components.md` for anatomy and states, `interaction.md` for behaviour, and `accessibility.md` as the pre-launch checklist.

## Content that must exist before launch

The system is complete; the business content is not. These are required from the owner and must not be invented:

- Verified address and Google Maps place link
- Opening hours per day, with a last-verified date
- Menu with current prices
- WhatsApp number in international format
- Instagram profile URL
- Photographs with confirmed rights
- Logo, or a confirmed decision to keep the provisional text wordmark

Until these arrive, build structure only. Do not publish placeholders that look like real facts.

## Ownership

Design system: B2D. Business facts and photography: Owner Ruang Rasa. Approval of this system: recorded at P6; implementation and visual QA follow at P7.
