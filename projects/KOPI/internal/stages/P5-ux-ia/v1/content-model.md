# Content Model — Ruang Rasa

> Stage: P5 UX/IA · Version 1 · 2026-12-03
> Internal. Structured source: `experience/content-requirements.json`.

## Status legend

`confirmed` agreed by the client · `supplied` received as a file or text · `draft` provisional, needs verification · `missing` required but not received · `to_create` must be written · `unknown` exists but unknown or undecided.

## Content types

| ID | Type | Purpose | Used on | Status |
| --- | --- | --- | --- | --- |
| CT-01 | Menu item | Name, description, price, category, optional photo | P-01, P-02 | `missing` |
| CT-02 | Location and hours | Address, hours, map link, service options, last verified | P-01, P-05, P-06 | `missing` |
| CT-03 | Photograph | File, subject, caption, alt text, rights | P-01, P-02, P-04 | `missing` |
| CT-04 | Page copy block | Heading, body, CTA label, meta description | all | `to_create` |
| CT-05 | Contact channel | WhatsApp number, Instagram URL, response window | P-04, P-06 | `missing` |
| CT-06 | Food and drink pairing | Dish reference, drink reference, caption, optional photo | P-01 | `draft` |
| CT-07 | FAQ answer | Question and short answer, embedded in page content | P-01, P-02, P-05, P-06 | `missing` |

### CT-01 Menu item — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| name | text | yes | Owner | `missing` |
| description | text | yes | Owner | `missing` |
| price | number | yes | Owner | `missing` |
| category | list | yes | Owner | `confirmed` |
| is_signature | boolean | no | Owner | `draft` |
| availability | boolean | no | Owner | `unknown` |
| photo | image | no | Owner / photographer | `missing` |

### CT-02 Location and hours — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| full_address | text | yes | Owner | `missing` |
| area | text | no | Owner | `missing` |
| opening_hours | list | yes | Owner | `missing` |
| maps_url | url | yes | Owner | `missing` |
| takeaway_status | text | no | Owner | `unknown` |
| delivery_coverage | text | no | Owner | `unknown` |
| last_verified | date | yes | Owner | `missing` |

### CT-03 Photograph — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| file | image | yes | Owner / photographer | `missing` |
| subject | text | yes | Owner / photographer | `missing` |
| caption | text | yes | B2D draft | `to_create` |
| alt_text | text | yes | B2D draft | `to_create` |
| rights | text | yes | Owner | `unknown` |

### CT-04 Page copy block — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| heading | text | yes | B2D draft | `to_create` |
| body | rich_text | yes | B2D draft | `to_create` |
| cta_label | text | no | B2D draft | `draft` |
| meta_description | text | yes | B2D draft | `to_create` |

### CT-05 Contact channel — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| whatsapp_number | text | yes | Owner | `missing` |
| instagram_url | url | yes | Owner | `missing` |
| response_window | text | no | Owner | `unknown` |

### CT-06 Pairing — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| dish_ref | text | yes | Owner | `draft` |
| drink_ref | text | yes | Owner | `draft` |
| caption | text | yes | B2D draft | `to_create` |
| photo | image | no | Owner / photographer | `missing` |

### CT-07 FAQ answer — fields

| Field | Type | Required | Owner | Status |
| --- | --- | --- | --- | --- |
| question | text | yes | Owner | `missing` |
| answer | rich_text | yes | Owner | `missing` |

## What the owner must supply

Ranked by what blocks the most pages:

1. **Full address and Google Maps place link** — blocks Home, Location, Contact, About area reference, and the primary conversion target.
2. **Opening hours per day** — blocks Home, Location, Contact.
3. **Menu with current prices** — blocks Menu entirely and the Home pairing.
4. **WhatsApp number** — blocks Contact's primary action and the Menu closing line.
5. **Instagram URL** — blocks Gallery, Home "see more", Contact.
6. **Photographs** — blocks Gallery and the pairing imagery.
7. **Takeaway and delivery status** — determines whether S-21 exists at all.
8. **Google Business Profile access or confirmation of accuracy** — needed so site and profile agree.

## What B2D will draft

- All page headings and body copy in Bahasa Indonesia, following the P3 voice principles.
- Pairing captions, photograph captions, and alt text.
- Meta titles and descriptions per page.
- FAQ answers, drafted only from owner-verified facts.

Nothing in this list may be drafted with invented prices, facilities, history, or atmosphere.

## Content risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Menu and prices never verified | Menu and pairing cannot launch | Treat as launch blocker; otherwise publish categories plus a WhatsApp price line, never invented numbers |
| Photography unavailable or poor | C-01 loses its intended quality | Book a session; fall back to the C-02 board treatment for Menu |
| Address/hours not kept current | Failed visits; site and Google disagree | Show last-verified date; monthly owner confirmation |
| Copy drifts into unsupported claims | Reputational and trust damage | Apply the P3 prohibited-claims list as a pre-publish checklist |
| Gallery filled with borrowed imagery | Implies a space that does not exist | Owner-supplied or commissioned images only, rights confirmed |
| Menu updates harder than expected | Stale prices contradict the transparency promise | Decide the update mechanism before build; hand over a one-page guide |

## Content model limits

- Menu size is unknown, so fields may need extension (e.g. portion, spice level, dietary flags) once the real menu arrives. None of those are added now, because inventing them would imply data the business does not keep.
- No customer language exists to calibrate tone; copy drafts must be reviewed by the owner, not treated as final voice.
- CT-07 exists because DM questions recur (R-010), but no actual question list was supplied; the questions must be captured from the owner, not assumed.
