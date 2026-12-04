# Sitemap and Navigation — Ruang Rasa

> Stage: P5 UX/IA · Version 1 · 2026-12-03
> Internal. Structured source: `experience/sitemap.json`.

## Hierarchy

```
P-01 Beranda (/)
├─ P-02 Menu (/menu)
├─ P-03 Tentang Kami (/tentang-kami)
├─ P-04 Galeri (/galeri)
├─ P-05 Lokasi & Jam Buka (/lokasi)
└─ P-06 Kontak (/kontak)
```

One level deep. With six pages, nesting would add clicks without adding clarity.

## Navigation

| Slot | Items |
| --- | --- |
| Primary | Beranda · Menu · Tentang Kami · Galeri · Lokasi |
| Secondary | Kontak (footer; header on wide screens) |
| Persistent action | Petunjuk Arah |
| Utility | none |

**Label rationale**

- "Lokasi" in navigation, "Lokasi & Jam Buka" as page title. The short nav label keeps the bar readable on a 390px screen; the full title carries the meaning once landed.
- "Tentang Kami" rather than "Tentang" — the client's own phrasing in P0/P1.
- No English labels; "Menu" is already the Indonesian word.

## Page inventory summary

| ID | Page | Path | Sections | Primary action | Status |
| --- | --- | --- | --- | --- | --- |
| P-01 | Beranda | `/` | S-01–S-05 | Directions | confirmed |
| P-02 | Menu | `/menu` | S-06–S-11 | Browse / WhatsApp | confirmed |
| P-03 | Tentang Kami | `/tentang-kami` | S-12–S-15 | Directions | confirmed |
| P-04 | Galeri | `/galeri` | S-16–S-17 | Instagram | confirmed |
| P-05 | Lokasi & Jam Buka | `/lokasi` | S-18–S-21 | Directions | confirmed |
| P-06 | Kontak | `/kontak` | S-22–S-24 | WhatsApp | confirmed |

## Conversion points

| Page | Action | Type |
| --- | --- | --- |
| P-01 | Open Google Maps directions | primary |
| P-05 | Open Google Maps directions | primary |
| P-02 | Browse menu and prices | secondary |
| P-03 | Open directions after reading | secondary |
| P-06 | Open WhatsApp | secondary |
| P-06 / P-04 | Open Instagram | secondary |

## Deliberately excluded pages

| Page | Reason |
| --- | --- |
| FAQ | Answers belong inline, before contact; a separate FAQ would split the information the visitor came for (R-010). |
| Reservasi | Not in confirmed scope. |
| Pesan online | Not in confirmed scope; no ordering exists. |
| Blog / Berita | No content owner or cadence; would stale immediately. |
| Karier | No employer content. |
| Kebijakan privasi | Becomes required only if cookie-based analytics is added — record as a change request at that point. |
| Galeri terpisah per kategori | Splits a two-section page into empty shells; menu categories already organise the imagery. |

## Navigation behaviour notes

- The directions action persists across pages so the conversion is never more than one tap away, on any page.
- No dropdown menus, no mega-menu, no breadcrumbs: the hierarchy is one level deep and breadcrumbs would imply depth that does not exist.
- Active page state must be visible in navigation and exposed to assistive technology, not by colour alone.
- Gallery and Instagram sit after location on Home, matching the approved sequence: the visitor decides first, browses second.
