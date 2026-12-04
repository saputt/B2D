# Usage — Ruang Rasa

> Stage: P6 Design System · Version 1 · 2026-12-03
> Internal. How the tokens and components compose into the six approved pages.
> Section IDs refer to `experience/page-structure.json`.

## 1. The rule above all rules

> **Every screen places one thing at a time, in the order a visit happens: drink, food, table, address.**

If a layout decision cannot be explained by that sentence, it does not belong to C-01. This is the test for any new band, module or component added later.

## 2. Page composition

### P-01 Beranda

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-01 Pembuka | Display statement + one pairing + directions; photograph to the right from 1024px | CMP-13, CMP-04 (hero), CMP-03, CMP-07 |
| 2 | S-02 Apa yang Kami Sajikan | Five categories as a text list, one line each, no tiles | CMP-13, CMP-06 (summary variant), CMP-03 secondary |
| 3 | S-03 Pasangan Pilihan | Two or three pairing features, alternating image side | CMP-13, CMP-07 |
| 4 | S-04 Lokasi dan Jam Buka | Address and hours as a real band on `surface`, directions primary | CMP-13, CMP-10, CMP-09, CMP-03 |
| 5 | S-05 Lihat Lebih Dekat | Two text links only; no image grid repeat | CMP-13, CMP-03 tertiary |

**Test:** on a 390px screen the proposition, the pairing and the directions action fit in the first screen without scrolling.

### P-02 Menu

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-06 Pengantar Menu | Page title, short intro, price note and last-updated as text | CMP-13, CMP-06 (intro slot) |
| 2 | S-07 Kopi dan Non-Kopi | Two sub-lists under one heading | CMP-06 (grouped-drinks), CMP-05 |
| 3 | S-08 Makanan Utama | Single list | CMP-06, CMP-05 |
| 4 | S-09 Camilan dan Pembuka | Single list, sharing platter marked shareable | CMP-06, CMP-05 |
| 5 | S-10 Dessert | Single list | CMP-06, CMP-05 |
| 6 | S-11 Penutup Menu | WhatsApp inline line + directions | CMP-11 (inline), CMP-03 |

No category index is required unless the real menu exceeds roughly 30 items; then a jump list is added inside CMP-06, not a dropdown.

### P-03 Tentang Kami

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-12 Tentang Ruang Rasa | Page title + two short paragraphs, 62ch | CMP-13 |
| 2 | S-13 Cara Kami Menyajikan | Three short statements, no cards, no icons | CMP-13 |
| 3 | S-14 Untuk Siapa | Three occasion lines, plain text | CMP-13 |
| 4 | S-15 Rencanakan Kunjungan | Directions primary + link to Location | CMP-03, CMP-13 |

No photograph is required. If interior photography arrives later, it may be added as one full-width band, not as a gallery on this page.

### P-04 Galeri

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-16 Foto Makanan dan Minuman | Page title + grid, captions visible | CMP-13, CMP-12, CMP-08 |
| 2 | S-17 Instagram | One sentence + text link | CMP-13, CMP-03 tertiary |

The empty state is a real message with the Instagram link. No stock placeholder.

### P-05 Lokasi & Jam Buka

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-18 Alamat dan Peta | Address first, directions, then map | CMP-13, CMP-10 |
| 2 | S-19 Jam Buka | Full week table + last verified | CMP-09 (full-week) |
| 3 | S-20 Petunjuk Arah | One primary action, outcome stated | CMP-03 |
| 4 | S-21 Bawa Pulang dan Pesan Antar | Only if the owner confirms; otherwise omitted | CMP-13 |

Today's hours and directions must be within the first screen at 390px. The map never comes before the address.

### P-06 Kontak

| Order | Section | Composition | Components |
| --- | --- | --- | --- |
| 1 | S-22 WhatsApp | Contact block, number as text, pre-filled message | CMP-11 (block) |
| 2 | S-23 Instagram | Text link | CMP-03 tertiary |
| 3 | S-24 Alamat dan Jam Buka | Summary + directions secondary | CMP-09 (summary), CMP-10, CMP-03 |

## 3. Band rhythm

- Alternate **image bands** and **text bands**. Two image bands in a row flatten the sequence; two text bands in a row turn the page into a document.
- Text bands use the paper ground. One band per page may use `surface`; the hours band is the natural candidate.
- Band padding: 64px mobile, 88px tablet, 112px desktop. A band never has less than 64px above and below its content.
- Images may bleed to the viewport edge. Text stays inside the 1180px container and caps at 62ch.
- No band contains two competing primary actions.
- Practical information (address, hours, directions) is a band, never footer treatment.

## 4. Do and don't

### Do

- Use one display heading per band and sentence case.
- Let the pairing rule carry the proposition; use it at most three times on Home.
- Put prices in the text voice with tabular numerals and a consistent `Rp 35.000` format.
- Keep the last-verified date next to opening hours.
- Use plain space instead of a rule when the content is not a pairing.
- Use `surface` as a full-width band, not as a floating card.

### Don't

- Don't use shadows, glass, gradients, card stacks, rounded cards or elevation.
- Don't use gold, brass, dark luxury surfaces, pastel gradients, neon or a second accent.
- Don't use icon-only actions or third-party logos without usage terms.
- Don't put text over a photograph.
- Don't add a carousel, accordion, tab set, modal gallery or hover-only caption.
- Don't centre body text or set it in long full-width lines.
- Don't invent a logo, a price, an item, an address, an hour or an atmosphere claim.
- Don't use more than one filled accent action in a band.
- Don't reduce body copy below 15px for any essential content.

## 5. Implementation notes

- Tokens are framework-neutral CSS custom properties; the canonical list is `design/design-tokens.json`, exported to `deliverables/design-system/tokens.css` after approval.
- Typography: self-host Fraunces and IBM Plex Sans as woff2, `font-display: swap`, latin + latin-ext subsets only. Pin Fraunces axes (`opsz` auto, `SOFT` 0, `WONK` 1).
- Prices and any aligned numerals use `font-variant-numeric: tabular-nums`.
- No CSS framework is prescribed. If one is chosen, it must be able to express a 1180px container, 12-column grid, 62ch measure and the stated breakpoints without overriding the type scale.
- Interactive components are native anchors and one button (menu trigger). No client-side router is required for six static pages.
- The mobile panel needs a small script plus a visible footer navigation fallback. Do not build the site so that navigation depends on JavaScript.

## 6. Menu update mechanism — recommendation only, decision open

The visual system does not depend on the mechanism, but the data structure does. P5 recorded four options. P6 recommends:

| Option | Cost | Owner autonomy | Risk | Verdict |
| --- | --- | --- | --- | --- |
| Structured content file, updated by the freelancer on request | Lowest | None | Depends on a person | **Recommended for launch** |
| Owner-editable file with a simple form | Low–medium | Partial | Formatting or price-entry errors | Fallback if the owner wants direct control |
| Headless CMS | Highest | Full | Account, training, cost, another login to forget | Only if updates become frequent |
| Spreadsheet-driven menu | Low | Familiar | Fragile; needs a publish and validation step | Not recommended |

**Recommendation:** launch with a structured content file (`menu.json` or equivalent) and a one-page update guide; the freelancer publishes changes and validates the build. The owner reports updates "every few months" and "irregular" (P1), which does not justify a CMS cost today. Revisit if updates become monthly or if the owner explicitly wants to self-edit.

**This is not a decision made at P6.** The client chooses; the gate records it as open.

## 7. Open decisions carried into P7

1. Logo: keep the supplied PNG or treat the identity as new. Until then, provisional text wordmark only.
2. Menu presentation: full list (C-01) or dense board (C-02 characteristic). The system assumes the full list; the board would change density, not tokens.
3. Menu update mechanism: see section 6.
4. Photography owner and timing.
5. Map provider and API key, or static-map fallback.
6. Analytics and consent: any cookie-based measurement triggers a privacy-page change request.
