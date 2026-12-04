# Recommended Art Direction — Meja Panjang

> Stage: P4 Art Direction · Version 1 · 2026-12-03
> Internal. Status: **recommended, not approved**. Nothing here is a final token or component spec.

## The rule this direction lives by

> **Every screen places one thing at a time, in the order a visit happens: drink, food, table, address.**

If a layout decision cannot be explained by that sentence, it does not belong to this direction.

## Composition rules

1. **One idea per band.** A band carries a single message, image pair, or list. No band competes with itself.
2. **Alternate image bands and text bands.** The alternation creates the "being served" rhythm. Two image bands in a row flatten it; two text bands in a row make it a document.
3. **Images may run edge to edge; text never does.** Text keeps generous margins so the reading experience stays calm against the full-width imagery.
4. **The sequence has an order.** Opening statement → what we serve → the pairing → where and when → direction. The page is not a container of modules in arbitrary order.
5. **No module carousels.** A carousel hides content and breaks sequence. Content that matters is placed, not rotated.
6. **Depth via scale, not shadow.** Hierarchy comes from scale and space; avoid drop shadows, glass, gradients, and card stacks.

## Typography direction

Two voices, clearly separated:

- **Display voice** — for dish names, section names, and the pairing captions. Characterful, warm, used at moderate size. It should feel written rather than corporate, without becoming a script.
- **Text voice** — for prices, hours, addresses, descriptions, and interface labels. Plain, high legibility at small sizes, unambiguous numerals.

Rules:

- Display never carries long copy; text voice never carries a section headline.
- Prices and hours always set in the text voice, always in the same alignment.
- No all-caps display for long strings; no letter-spaced body text.
- Numerals must be legible at a glance — this direction exists partly to reduce price uncertainty.

*Families, weights, and the scale are deferred to P6.*

## Colour strategy

- **Ground:** warm paper-like light surface. Dominant, calm, slightly warm — but not cream-sweet and not parchment-nostalgic.
- **Ink:** near-black text and rules. The pairing rule is drawn in ink, not in colour.
- **Accent:** one functional colour, reserved for the directions action and active states. It is a signal, not decoration. It must not appear as a background wash or as decorative type.
- **Photography carries the colour.** The interface should look near-monochrome with food and drink supplying saturation.
- **Excluded:** gold or brass, deep green "premium" pairing, dark luxury surfaces, pastel gradients, neon.

*Values, contrast pairings, and the accent's exact use are deferred to P6 and must be contrast-tested there.*

## Photography direction

**What to shoot**

- Pairs: one plated main course and one drink, in the same frame or as a strictly adjacent pair.
- Honest portion truth: the plate as served, not styled up.
- Surface reality: the actual table, the actual cup, the actual glass.
- Natural light, close to the guest's eye level.

**What not to fake**

- No stock food, no AI-generated dishes, no borrowed interiors.
- No pours, flames, steam machines, or hands entering frame for drama.
- No interior or atmosphere imagery until the owner supplies it or a shoot is arranged.
- No photograph may imply a dish or drink the menu does not currently serve.

**Minimum viable set for launch:** 8–14 paired or adjacent frames covering the focus items (signature latte, iced aren latte, matcha latte, chicken katsu rice bowl, creamy chicken pasta, sharing platter) plus one or two table-top context frames.

## Layout philosophy

- **Medium density.** Enough rhythm to feel designed, enough content to answer questions.
- **Horizontal banding** as the dominant structure; the page reads top to bottom as a sequence, not as a grid of tiles.
- **Alternating measure:** full-width media, then a narrow reading column. The eye widens and narrows.
- **Mobile is a single column with the same order.** The pairing still reads as a pair — never stacked into two unrelated images.
- **Practical information is a band, not a footer.** Location and hours get their own moment before the final invitation.

## Signature element

**The pairing rule.** A thin horizontal rule that joins one food name on the left to one drink name on the right, with a short caption beneath.

Uses:

1. **Hero** — the opening statement of the proposition.
2. **Menu highlights** — two or three pairings, not the whole menu.
3. **Section dividers** — a pairing rule introducing each major band.
4. **Location band** — repurposed as "makan di sini, ngopi di sini" with address and hours either side.

Constraints: the rule must always join *one food and one drink*. It is not a generic divider. If the content is not a pairing, use plain space instead.

## What this direction requires from the client

| Requirement | Status |
| --- | --- |
| Paired food-and-drink photography (8–14 frames) | Missing |
| Verified menu with prices | Missing |
| Address and opening hours | Missing |
| Logo, or a decision to treat identity as new | Missing — decision open |
| Instagram URL | Missing |

The direction is buildable in structure now and finished only when the first four arrive.

## Explicitly deferred

- Font families, weights, and type scale → P6
- Colour values and contrast pairings → P6
- Spacing scale, grid columns, breakpoints → P6
- Component inventory, states, and interaction mechanics → P6 (structure from P5)
- Page-by-page layout and content order → P5
- Logo design or redraw → not in scope; the owner must decide keep-or-replace

## What would make this direction wrong

- No photography can be produced → the sequence loses its point; switch to C-02.
- The menu turns out to be small and price-simple → the pairing banding may be more structure than the content needs.
- The owner supplies a logo whose character conflicts with a warm paper ground → revisit the surface, not the sequence.
- The site ends up needing to carry atmosphere as its main job → C-03 territory, which requires an interior shoot first.
