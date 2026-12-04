# Direction Options — Ruang Rasa

> Stage: P4 Art Direction · Version 1 · 2026-12-03
> Internal. The three alternatives, their trade-offs, and the distinctiveness test.
> Structured record: `design/art-direction.json`.

## What the direction has to do

From the approved P3 strategy, any direction must:

1. Perform the essence — *makan dan ngopi dalam satu kunjungan, tanpa perlu pindah, tanpa perlu menebak* — not just illustrate it.
2. Give menu, price, location, and hours designed prominence (R-010, R-015).
3. Avoid atmosphere and interior claims (R-012) and avoid luxury codes.
4. Work without an existing logo, or accommodate one that arrives later (R-013).
5. Create enough visual character to survive a saturated, image-led market (R-001, R-002).

Constraints 3 and 5 pull in opposite directions: the market rewards imagery, and we have none. Each concept resolves that tension differently. That difference is the real subject of this decision.

## C-01 — Meja Panjang

**Thesis.** The site is a table being set: one thing at a time, in the order a visit happens.

| Element | Direction |
| --- | --- |
| Composition | Alternating full-width image bands and quiet text bands, one idea per band |
| Type | Two voices — characterful display for dish names, plain legible text for prices and hours |
| Colour | Warm paper ground, ink text, one functional accent for directions |
| Photography | Paired frames: a dish and a drink in one composition or adjacent pair |
| Density | Medium; rhythm from band sequence |
| Signature | A thin rule joining one food name to one drink name, repeated |

**Strengths.** Dramatises the positioning through layout; gives practical information real moments; medium density suits both welcome and decision.

**Weaknesses.** Needs a paired photo set; the sequence assumes scrolling; assumes the pairing rule is executed with discipline.

**Risk.** Warm paper + artisan type is a well-worn café look. Without a specific pairing rule it becomes generic.

## C-02 — Papan Menu

**Thesis.** The site is the board outside a neighbourhood eatery: the menu, prices, and hours are the design.

| Element | Direction |
| --- | --- |
| Composition | List-driven modules with strict row alignment |
| Type | Typography is the whole system; tabular numerals, ruled leaders |
| Colour | Board surface plus reading surface, high contrast, one accent |
| Photography | Optional, minimal, evidential only |
| Density | High |
| Signature | A board block (item, description, price) reused across pages |

**Strengths.** Directly solves the strongest evidenced problem; fully buildable with zero photography; best accessibility profile; lowest production cost; ages well.

**Weaknesses.** Weakest emotional pull; under-serves the owner's desire for warmth and occasion; entirely dependent on copy and menu completeness.

**Risk.** Dense list typography done badly reads cheap and dated — the exact opposite of "own character".

## C-03 — Satu Ruang

**Thesis.** The site is one room at a time: a single large image, a short statement, and quiet space.

| Element | Direction |
| --- | --- |
| Composition | One dominant image per viewport, minimal competing elements |
| Type | Small voice, modest display, wide margins |
| Colour | Near-monochrome; colour from photography |
| Photography | Real interior only; no stock, no borrowed rooms |
| Density | Low |
| Signature | A framed "room" window with a caption anchored to its corner |

**Strengths.** Strongest emotional and atmospheric potential; distinctive pacing in a dense market; matches how the audience discovers places on Instagram.

**Weaknesses.** Unbuildable at intended quality today; pushes practical information down the page; highest cost.

**Risk.** The entire direction rests on an interior nobody has seen (R-012). If the space does not photograph well, the direction fails — and we would only discover that after paying for the shoot.

## Distinctiveness check

| Test | Result |
| --- | --- |
| Do any two share a visual thesis? | No. A = sequence of a visit; B = disclosure of facts; C = presence in a room. |
| Is the only difference palette or type? | No. The unit of composition differs: band (A), row (B), viewport (C). |
| Does each make a different trade-off? | Yes. A trades production cost for desire; B trades desire for clarity and zero asset risk; C trades clarity and certainty for atmosphere. |
| Does any depend on unavailable assets? | C fully; A partially (paired photos); B not at all. |
| Could the client produce what is required? | B today. A with one photo session. C only with a professional interior shoot. |

## Comparison

| | C-01 Meja Panjang | C-02 Papan Menu | C-03 Satu Ruang |
| --- | --- | --- | --- |
| Answers "what will it cost?" | Good | Excellent | Poor |
| Creates desire to visit | Good | Weak | Excellent |
| Works with zero photos | Partially | Fully | No |
| Survives a crowded visual market | Good | Medium | Excellent, if the space is good |
| Production cost | Medium | Low | High |
| Accessibility risk | Low | Lowest | Highest (text over imagery, low density) |
| Fits "not luxurious" | Yes | Yes | Yes, but easily drifts to boutique-minimal |
| Fits "tanpa perlu menebak" | Good | Excellent | Weak |

## Recommendation

**C-01 Meja Panjang**, because it is the only direction that both performs the positioning and answers the information problem, without requiring a shoot we cannot evaluate. It is also the direction with the most room to absorb the eventual logo without a rebuild.

**What would change the recommendation:**

- If no photography can be produced within budget → switch to **C-02**.
- If the interior photographs exceptionally and a shoot is funded → **C-03** becomes viable, and the decision should be revisited.
- If the client wants maximum clarity above all else → **C-02** is the honest choice.

**Permitted combination:** a client may take C-01 as the base and adopt C-02's board module for the Menu page. If so, the combination must be recorded explicitly, with the base concept and the borrowed characteristics named — not silently merged.

## Deliberately not decided here

Font families, type scales, colour values, spacing tokens, component states, grid specifications, page layouts, and motion parameters. Those belong to P5 (structure) and P6 (design system).
