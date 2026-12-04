# Requirements — Ruang Rasa

> Stage: P5 UX/IA · Version 1 · 2026-12-03
> Internal. Functional, integration, SEO, accessibility, mobile, maintenance, and measurement requirements.
> This document does not prescribe a framework, CMS, or component design.

## Functional

| # | Requirement | Priority | Evidence |
| --- | --- | --- | --- |
| F-1 | Six pages: Beranda, Menu, Tentang Kami, Galeri, Lokasi & Jam Buka, Kontak | must | P0/P1 confirmed scope |
| F-2 | Directions action on every page, resolving to Google Maps navigation for the verified place | must | P1 primary conversion; R-009 |
| F-3 | Menu page with categories, item names, descriptions, and prices | must | R-010, R-011, R-015 |
| F-4 | WhatsApp deep link with pre-filled message, plus a plain readable number | must | P1 supporting conversion; R-010 |
| F-5 | Google Maps embed or static map on the Location page, with an outbound link | must | P1 required function |
| F-6 | Instagram outbound link only; no feed embed | must | P0 confirmed scope |
| F-7 | Opening hours with a last-verified date | must | R-010; prevents failed visits |
| F-8 | No reservation, ordering, checkout, account, search, or contact form | must (exclusion) | Confirmed non-goals; no backend owner |
| F-9 | Bahasa Indonesia content with `lang="id"` and selective English café terms | must | P1 language decision |
| F-10 | Lightweight click measurement for directions, WhatsApp, Instagram | should | P0 success criteria; subject to consent decision |

## Integrations

| Integration | Purpose | Dependency | Status |
| --- | --- | --- | --- |
| Google Maps (link + embed/static) | Directions and address confirmation | Verified place, address, hours | Blocked — address unknown |
| WhatsApp `wa.me` | Questions | Verified number in international format | Blocked — number unknown |
| Instagram | Discovery link | Verified profile URL | Blocked — URL unknown |
| Google Business Profile | Consistency of name, address, hours, photos | Ownership or access | Blocked — ownership unverified |
| Analytics / click tracking | Measure the three conversion actions | Consent decision; account ownership | Not started |

**Integration risk:** the site and the Google Business Profile will be read side by side. If hours or address diverge, both lose credibility. The Google Business Profile must be verified before launch, not after.

## SEO

| # | Requirement | Notes |
| --- | --- | --- |
| S-1 | Unique `<title>` and meta description per page, in Bahasa Indonesia | Drafted by B2D from verified facts |
| S-2 | One `<h1>` per page; heading order used to structure menu categories | Also serves screen-reader navigation |
| S-3 | `LocalBusiness` structured data with name, address, hours, phone, and map URL | Only after facts are verified; empty fields must be omitted, never guessed |
| S-4 | `xml` sitemap and `robots.txt` | Six pages, trivial |
| S-5 | Consistent name, address, and phone across site, Google Business Profile, and Instagram bio | NAP consistency |
| S-6 | Descriptive link text ("Buka di Google Maps"), not "klik di sini" | Accessibility and SEO align here |
| S-7 | Image alt text naming the dish or drink | Required for CT-03 |

**Not in scope without data:** keyword targeting, content marketing, backlink work, or local landing pages per area. No keyword volume data exists, and inventing a keyword strategy would be guesswork.

## Accessibility

Target: **WCAG 2.2 AA** as the working standard.

| # | Requirement |
| --- | --- |
| A-1 | Body text contrast at least 4.5:1; large text at least 3:1, verified with real colour values in P6 |
| A-2 | All interactive elements reachable and operable by keyboard, with a visible focus indicator |
| A-3 | Semantic landmarks (`header`, `nav`, `main`, `footer`) and a skip link |
| A-4 | Directions and WhatsApp actionable without JavaScript for the essential link |
| A-5 | Map iframe has a title and a text alternative; it must not trap focus |
| A-6 | Tap targets at least 44×44px with adequate spacing |
| A-7 | No information conveyed by colour alone — including "open now" status |
| A-8 | Motion: no autoplay video, no parallax that cannot be disabled; respect `prefers-reduced-motion` |
| A-9 | Text resizable to 200% without loss of content or horizontal scrolling at 320px |
| A-10 | Form-free flow means no form-label risk; WhatsApp fallback number must be selectable text |

## Mobile

Mobile is the assumed primary context: discovery runs through Instagram and Google (R-006, R-007, R-009).

| # | Requirement |
| --- | --- |
| M-1 | Directions reachable within the first screen on Home and Location |
| M-2 | Menu prices legible without zooming; no horizontal scroll at 320px |
| M-3 | Today's hours visible near the top of the Location page |
| M-4 | Images served responsively; below-the-fold images lazy-loaded |
| M-5 | Web fonts must not block first render; system fallback acceptable |
| M-6 | Map embed must not delay first meaningful paint; consider a static map with a link |
| M-7 | Navigation opens as a simple panel; no hover-dependent menus |

## Maintenance and menu editing

The owner needs to update menu items and prices without coding, and without IT staff (P1). **The mechanism is not decided in this stage.**

| Option | Trade-off | Note |
| --- | --- | --- |
| Structured content file edited by the freelancer on request | Cheapest, most robust; depends on a person | Acceptable if updates are rare (owner reports a few times a year) |
| Owner-editable content file with a simple interface | Low cost, moderate risk of formatting errors | Requires a short guide and a validation step |
| Headless CMS | Best owner autonomy; adds cost, account, and training | Justified only if updates are frequent or the owner insists |
| Spreadsheet-driven menu | Familiar to the owner; fragile if the sheet is edited carelessly | Needs a publish step and error handling |

**Decision required:** choose based on update frequency and the owner's comfort, then document the workflow and hand over a one-page guide. Frequency is currently described only as "every few months" and "irregular" (P1), which does not yet justify a CMS on its own.

## Measurement

| Action | Event | Where |
| --- | --- | --- |
| Directions click | outbound click | Home, Location, About, Contact |
| WhatsApp click | outbound click | Menu, Contact |
| Instagram click | outbound click | Home, Gallery, Contact |

No dashboard, no baseline, and no attribution model. Measurement is a "should", and any cookie-based analytics triggers a privacy-page change request.

## Legal and content constraints

- No claim may contradict the P3 prohibited-claims list.
- Photograph rights must be confirmed before publication; Instagram images are not licensed for site use.
- If analytics uses cookies, a privacy notice and consent mechanism become required — currently out of scope.
- No terms of service or account area needed while there is no transaction or login.

## Explicit non-requirements

- No user accounts, no saved favourites, no reviews on-site.
- No multi-language toggle.
- No live chat widget; WhatsApp is the supported channel.
- No booking or table availability.
- No newsletter signup; there is no list and no owner for it.
