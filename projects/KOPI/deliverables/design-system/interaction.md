# Interaction

## States

| Element | Hover | Focus | Active | Disabled |
| --- | --- | --- | --- | --- |
| Header link | 1px underline + accent | 2px ink ring, 2px offset | same as hover | n/a |
| Primary button | fill `#8A3216` | 2px ink ring, 2px offset | fill `#6E2710`, label down 1px | muted label, no fill/underline |
| Secondary button | border to ink | ink ring | border to ink | muted label |
| Tertiary link | underline offset 3px, hover accent | ink ring | hover accent | muted label |
| Footer link | 1px underline + accent | ink ring | hover accent | n/a |
| WhatsApp number | underline | ink ring | underline | n/a |

Focus is never removed. The ring is 2px `#1F1B16` with a 2px offset; on an accent fill the offset leaves a paper gap so the ring never sits on `#A6401F`.

## Durations

| Motion | Duration | Easing |
| --- | --- | --- |
| Press | 80ms | `cubic-bezier(0.2, 0.6, 0.2, 1)` |
| Hover / colour | 120ms | `cubic-bezier(0.2, 0.6, 0.2, 1)` |
| Panel open, image fade | 200ms | panel: `cubic-bezier(0.16, 1, 0.3, 1)`; image: standard |
| Maximum | 320ms | — |

No scroll-triggered reveal, parallax, carousel, autoplay or infinite animation exists.

## Navigation

- **Desktop:** one static header row; wordmark left, five links centre, directions right. No sticky state.
- **Mobile:** static bar with wordmark, compact directions link and menu button. The button opens a full-height disclosure; page scroll is locked; Escape closes; focus returns to the trigger.
- **Keyboard:** skip link → header → content → footer. Enter/Space opens the menu, Escape closes it. No trap, no custom arrow-key navigation, no hover-only content.
- **Page changes:** instant, no transition, no loading overlay. New page starts at the top.

## Links

- All actions are native `<a>` elements; middle-click and open-in-new-tab work.
- No `target="_blank"` for directions, WhatsApp or Instagram.
- External destinations are stated in the supporting line, e.g. “Petunjuk Arah — buka Google Maps”.
- No link text such as “klik di sini” or “selengkapnya”.

## Images and map

- Frames reserve aspect ratio; images fade in over 200ms once decoded.
- Image failure becomes a caption-only bordered block, no broken icon.
- Map loads lazily; address and directions are readable before it appears.
- Map failure falls back to static map or text link.

## Reduced motion

`prefers-reduced-motion: reduce` removes:

- the mobile panel slide,
- the image opacity fade,
- the 1px press translation,
- all transitions.

State changes become instant. Focus movement and scroll locking remain.

## Implementation notes

- Write the mobile panel as a `<button aria-expanded aria-controls>` plus a disclosure panel; no modal library required.
- Use CSS transitions only; no animation library.
- Keep the no-JavaScript footer navigation so the site is navigable if the panel script fails.
