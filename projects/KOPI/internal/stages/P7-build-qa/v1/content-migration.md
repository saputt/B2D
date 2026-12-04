# P7 v1 — Content Migration

**Project:** Ruang Rasa
**Date:** 2026-12-03
**Content source of truth:** `deliverables/website/content/site.json`
**Status:** blocked. No production content has been approved or migrated.

## Principle

Only two content classes are rendered in this build:

1. Headings, labels and navigation names approved in P5/P6.
2. Neutral interface notices that state a fact is “belum dikonfirmasi”.

No price, address, opening hour, phone number, social URL, menu item, history, testimonial,
award, rating, photograph or marketing claim was created to fill a gap.

## Migrated from approved stages

| Content | Source | Status | Location in build |
| --- | --- | --- | --- |
| Business name and category | P1 profile; P3 brand interpretation | Confirmed | Wordmark, titles, footer |
| Six page names and routes | P5 sitemap | Confirmed | `content/site.json` → `pages`, header, footer |
| Section order S-01–S-24 | P5 page structure | Confirmed | Page renderers in `build.mjs` |
| Headings and section labels | P5 page structure | Confirmed | Rendered as `h1`–`h3` |
| CTA labels (Petunjuk Arah, Lihat Menu, Buka Galeri, Chat lewat WhatsApp, Buka Instagram) | P5/P6 | Confirmed | Buttons and links |
| Five menu category names | P1/P2 research | Confirmed as categories only | Menu sections and Home category list |
| Visual system, type, colour, spacing | P6 design system | Confirmed | `src/tokens.css`, `src/styles.css` |
| Prohibited-claims rules | P3/P4/P6 | Applied | No claim copy is rendered |

## Missing content and owners

| Content | Field | Required by | Owner | Status |
| --- | --- | --- | --- | --- |
| Full street address | `business.address` | S-01, S-04, S-18, S-24 | Owner Ruang Rasa | Missing |
| Area / neighbourhood | `business.area` | S-12 | Owner | Missing |
| Opening hours per day | `business.hours` | S-04, S-19, S-24 | Owner | Missing |
| Hours last-verified date | `business.hoursLastVerified` | S-19 | Owner | Missing |
| Google Maps place URL | `business.mapsUrl` | S-01, S-04, S-18, S-20, S-24 | Owner | Missing |
| WhatsApp number | `business.whatsapp` | S-11, S-22 | Owner | Missing |
| Instagram profile URL | `business.instagramUrl` | S-05, S-17, S-23 | Owner | Missing |
| Takeaway status | `business.takeaway` | S-21 | Owner | Unknown |
| Delivery coverage | `business.delivery` | S-21 | Owner | Unknown |
| Menu items, descriptions, prices | `menu.sections[].groups[].items` | S-02, S-07–S-10 | Owner | Missing |
| Menu introduction | `menu.intro` | S-06 | Owner | Missing |
| Price note and last update | `menu.priceNote`, `menu.lastUpdated` | S-06 | Owner | Missing |
| Signature / recommended pairs | `menu.*.signature`, `pairings` | S-01, S-03 | Owner | Missing |
| Photographs and rights | `photos`, `public/assets/` | S-03, S-07, S-16 | Owner / photographer | Missing |
| Final page copy | `pages[].title`, `pages[].description`; section body copy | All pages | B2D draft → owner approval | Not approved |
| Logo file or keep-text decision | asset inventory | Header, favicon | Owner | Undecided |
| Menu update mechanism | process decision | Maintenance | Owner | Undecided |

## Placeholder handling

- Missing facts render as a bordered notice with the label **Belum dikonfirmasi**.
- Actions with no verified destination render as disabled buttons with a dashed border; they
  have no `href` and cannot be followed.
- The Menu page renders empty group frames, not dummy dishes.
- The Gallery page renders an empty frame, not stock photography.
- The Location page renders a day-by-day table with “Belum dikonfirmasi” rather than invented
  hours.
- Every page carries `noindex, nofollow`; `robots.txt` disallows all crawling.
- A preview bar states that the site is internal and not approved for publication.

## Migration procedure when content arrives

1. Record the source and confirmation in `internal/findings.json`.
2. Update the matching field in `content/site.json`; keep unrelated `null` values untouched.
3. Run `node build.mjs`.
4. Re-check the affected sections at 390px, 768px and 1440px.
5. Update the QA report and this document; do not silently replace the blocked gate.
6. Because the approved output changes, create a new P7 version rather than editing v1.

## Cannot be concluded without more input

- Whether the site may be published at all.
- Whether the menu should be a full list or a dense price board (P6 assumption: full list).
- Whether the owner maintains `site.json` directly, through a freelancer, or via a CMS.
- Whether analytics and consent are required.
- Which map provider and API key will be used, if any.
- Whether photography will be supplied before launch or the Gallery launches empty.
