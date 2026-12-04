# Components

Only components used on the six approved pages exist in this system.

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
| CMP-10 | Address and map | P-01, P-05, P-06 | embed, static-map, link-only | links |
| CMP-11 | WhatsApp contact action | P-02, P-06 | contact-block, inline-line | yes |
| CMP-12 | Gallery grid | P-04 | stream, category-grouped | no |
| CMP-13 | Section header | all | page-title, band, minor | no |
| CMP-14 | Site footer | all | full, compact | yes |
| CMP-15 | Skip link | all | single | yes |

## CMP-04 — Pairing rule (signature)

```
Chicken katsu rice bowl ─────┃───── Iced aren latte
        satu meja, satu kunjungan
```

**Anatomy:** food name (Fraunces 500, left) · 1px ink rule with centre tick · drink name (Fraunces 500, right) · one-line caption (IBM Plex Sans 400, muted).

**Behaves:** one line at 390px when names fit; below 360px or long names, rotate to a vertical tick with food above and drink below. Never truncate.

**Content:** exactly one food and one drink, both on the verified menu. One caption, ≤ 70 characters, no superlative. Maximum three on Home. Do not render when either item is unverified.

## CMP-03 — Action hierarchy

| Variant | Appearance | Use |
| --- | --- | --- |
| primary-filled | `#A6401F` fill, `#F6F1E7` label, 2px radius | Directions on Home, Location, About, Contact |
| secondary-outlined | 1px `#877D6B` border, ink label | Menu from Home, secondary directions |
| tertiary-text-link | Accent label, underline at 3px offset | Gallery, Instagram, WhatsApp inline |

- All actions are `<a>` elements; none is a JavaScript button.
- One filled action per band.
- Full width below 480px, auto width above; minimum 48px height.
- Labels: Petunjuk Arah, Lihat Menu, Buka Galeri, Chat lewat WhatsApp, Buka Instagram, Buka di Google Maps.
- No `target="_blank"`.
- Focus: 2px ink ring, 2px offset.

## CMP-05 / CMP-06 — Menu

- Category section is a `<section>` named by its heading; rows are list items.
- DOM order: name → description → price. CSS may right-align but never reorder.
- Price is mandatory to publish. No `Rp —`, `TBD` or guessed range.
- Format `Rp 35.000`. Tabular numerals.
- Five categories: Kopi, Non-Kopi, Makanan Utama, Camilan dan Pembuka, Dessert. Kopi and Non-Kopi share one drinks heading with two sub-lists.
- Empty categories are not rendered.
- Signature marker is text, not a coloured dot.

## CMP-09 — Opening hours

- Variants: today-only (Home), full-week (Location), summary (Contact).
- Today's status in words, e.g. “Buka sekarang · tutup 22.00”.
- Time format `10.00–22.00`.
- Last-verified date is required and visible.
- If hours are unknown, the block is omitted — never default to “tutup”.
- Must match the Google Business Profile exactly.

## CMP-10 — Address and map

- Address as selectable text, always before the map.
- Directions link before the map and usable without JavaScript.
- Map variants: embed → static-map → link-only.
- iframe has a title and does not trap focus; if it does, use static-map.
- No landmark or access note unless the owner supplies one.
- Pin must be the verified place, or use link-only.

## CMP-07 / CMP-08 / CMP-12 — Imagery

- Paired image or two adjacent frames; caption below, never over.
- Alt text names the dish, drink or room.
- Ratios 4:5, 3:2, 1:1; one ratio per gallery row.
- Loading reserves aspect ratio, 200ms opacity fade, no spinner.
- Error becomes a bordered caption-only block.
- Empty gallery shows a real message plus the verified Instagram link — never stock.

## CMP-01 / CMP-02 / CMP-14 — Navigation

- Static header, never sticky.
- Labels: Beranda, Menu, Tentang Kami, Galeri, Lokasi; Kontak in the footer (and header only if it fits).
- Current page: 2px underline plus `aria-current="page"`.
- Mobile panel: full-height disclosure, 44px targets, Escape closes, focus returns to trigger, body scroll locked.
- Footer repeats full navigation and a compact address/hours summary.
- No dropdowns, no hover menus, no icon-only links.

## CMP-13 — Section header

- Variants: page-title (h1, display-l), band (h2, display-m), minor (h3, heading-s).
- Optional uppercase eyebrow of one or two words, not a heading.
- Sentence case, Bahasa Indonesia, describes the band.
- Introduction follows the heading and caps at 62ch.

## CMP-15 — Skip link

- First focusable element, visually hidden until focused.
- Label: “Lewati ke konten utama”.
- Moves focus to `<main id="main" tabindex="-1">`.
- 44px target, 2px ink border on paper when visible.

## State requirements

| Component | States |
| --- | --- |
| CMP-01 | default, hover, focus, active |
| CMP-02 | default, focus, active (opening is an interaction, not a state) |
| CMP-03 | default, hover, focus, active, disabled |
| CMP-05 | default, empty |
| CMP-06 | default, empty |
| CMP-07 | default, loading, error, empty |
| CMP-08 | default, loading, error, empty |
| CMP-09 | default, empty |
| CMP-10 | default, loading, error |
| CMP-11 | default, hover, focus, active, disabled |
| CMP-12 | default, loading, error, empty |
| CMP-14 | default, hover, focus, active |
| CMP-15 | default, focus |

Loading is a reserved frame, not a spinner. Error is a text fallback, not a broken icon. Empty is a real message or omission, never fake content.
