# Components — Ruang Rasa

> Stage: P6 Design System · Version 1 · 2026-12-03
> Internal. Structured source: `design/components.json`.
> Every component below is used on at least one approved page (P-01–P-06). Nothing was added for a page that does not exist.

## Inventory

| ID | Component | Used on | Variants | Interactive |
| --- | --- | --- | --- | --- |
| CMP-01 | Site header | all | desktop-inline, mobile-bar | yes |
| CMP-02 | Mobile navigation panel | all | full-height-panel | yes |
| CMP-03 | Action button | all | primary-filled, secondary-outlined, tertiary-text-link | yes |
| CMP-04 | Pairing rule | P-01, P-02 | hero, section-divider, menu-highlight | no |
| CMP-05 | Menu item row | P-02 | text-only, with-thumbnail, signature | no |
| CMP-06 | Menu category section | P-02 | single-list, grouped-drinks, empty | no |
| CMP-07 | Pairing feature | P-01 | image-pair, text-only | no |
| CMP-08 | Photo frame | P-01, P-04 | 4:5, 3:2, 1:1 | no |
| CMP-09 | Opening hours block | P-01, P-05, P-06 | today-only, full-week, summary | no |
| CMP-10 | Address and map | P-01, P-05, P-06 | embed, static-map, link-only | yes (links) |
| CMP-11 | WhatsApp contact action | P-02, P-06 | contact-block, inline-line | yes |
| CMP-12 | Gallery grid | P-04 | stream, category-grouped | no |
| CMP-13 | Section header | all | page-title, band, minor | no |
| CMP-14 | Site footer | all | full, compact | yes |
| CMP-15 | Skip link | all | single | yes |

## The signature: CMP-04 Pairing rule

C-01 lives or dies on this component. It is **not** a divider.

```
Chicken katsu rice bowl ─────┃───── Iced aren latte
        satu meja, satu kunjungan
```

- One food name, left. One drink name, right. One 1px ink rule with a short centre tick.
- Caption below in the text voice, maximum 70 characters.
- At < 360px, or when either name exceeds 18 characters, the rule rotates to a vertical tick: food above, drink below. The relationship is never broken.
- Maximum three appearances on Home (hero + two highlights). One instance may introduce the Menu page's drinks section; it must still be a real pairing.
- If either item is not on the verified menu, **do not render the component at all**. No placeholder names.

Full anatomy, states and content rules: `design/components.json#CMP-04`.

## Action hierarchy

Only one filled accent action is visible per band.

| Variant | Appearance | Use |
| --- | --- | --- |
| Primary filled | `#A6401F` fill, paper label, 2px radius | Directions on Home, Location, About and Contact closing bands |
| Secondary outlined | 1px `#877D6B` border, ink label, transparent fill | Menu from Home, directions from secondary bands |
| Tertiary text | Accent label, 1px underline at 3px offset | Gallery, Instagram, WhatsApp inline, “see more” links |

All actions are `<a>` elements. None is a JavaScript button. No action opens in a new tab.

## Menu system

`CMP-06` contains `CMP-05` rows. The relationship is a list, not a table: name, then description, then price in DOM order. CSS may right-align the price but may not move it before the name.

- Prices: IBM Plex Sans 500, tabular numerals, `Rp 35.000` format.
- A price is mandatory to publish an item. No `Rp —`, no `TBD`, no range.
- The five categories are Kopi, Non-Kopi, Makanan Utama, Camilan dan Pembuka, Dessert. The Menu page groups Kopi and Non-Kopi under one drinks heading with two sub-lists; Home summarises all five.
- Empty categories are not rendered.

## Practical information

`CMP-09` (hours) and `CMP-10` (address and map) are **bands, not footer matter**. They must appear in the page flow on Home and Location, with the last-verified date visible.

- Hours are text or a semantically marked-up table, never an image.
- “Open now” is words plus a last-verified date; colour alone is not a state.
- The map is never the only route: the address and outbound `Buka di Google Maps` link come first and work without JavaScript.
- If the map embed fails, the component degrades to static-map or link-only. No blank frame.

## States

| Component | Required states |
| --- | --- |
| CMP-01 Header | default, hover, focus, active |
| CMP-02 Mobile panel | default, focus, active (opening is an interaction, not a component state) |
| CMP-03 Action | default, hover, focus, active, disabled |
| CMP-05 Menu row | default, empty |
| CMP-06 Category | default, empty |
| CMP-07 Pairing | default, loading, error, empty |
| CMP-08 Photo | default, loading, error, empty |
| CMP-09 Hours | default, empty |
| CMP-10 Map | default, loading, error |
| CMP-11 WhatsApp | default, hover, focus, active, disabled |
| CMP-12 Gallery | default, loading, error, empty |
| CMP-14 Footer | default, hover, focus, active |
| CMP-15 Skip link | default, focus |

Loading is a reserved frame, not a spinner. Error is a text fallback, not a broken icon. Empty is a real message or omission, never fake content.

## Responsive summary

- **< 480px:** single column; primary action full width; price may wrap beneath the item; pairing rule stays on one line or rotates to vertical.
- **480–767px:** two-up images allowed; hours become a two-column table.
- **768–1023px:** 8-column grid, images may sit beside text, section spacing 88px.
- **≥ 1024px:** 12-column grid, two-column menu, pairing 42/58, footer three columns.
- **≥ 1280px:** container locks at 1180px; images may bleed, text does not.

## Content rules that bind components

- No invented price, item, address, hour, number, URL, history or atmosphere.
- No superlative, ranking, award or “best in Bandung”.
- No stock, AI or borrowed interior imagery.
- No text over photography.
- No third-party logo reproduced without confirmed usage terms.
- The provisional text wordmark stands until the logo decision is recorded.
