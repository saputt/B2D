# User Flows — Ruang Rasa

> Stage: P5 UX/IA · Version 1 · 2026-12-03
> Internal. Structured source: `experience/user-flows.json`.

## UF-01 — Dari Instagram ke meja (primary)

**Who:** student or young professional who saw Ruang Rasa on Instagram.
**Entry:** bio link, story link, or a shared link in a group chat.
**Goal:** confirm food, price level, location, and hours, then open directions.

| # | Page | Action | Expectation | Friction risk |
| --- | --- | --- | --- | --- |
| 1 | P-01 | Land and read the first screen | What it is, that a meal is served, where to tap | A photo-only hero hides that food is served |
| 2 | P-01 | Scan categories and the pairing | Main courses exist; a typical order is shown as a pair | Categories without price signal leave hesitation unresolved |
| 3 | P-02 | Check dishes and prices | Named items with prices and a last-updated note | Missing prices break trust and push the question back to DM |
| 4 | P-05 | Check address and today's hours | Full address, today's hours, map | Generic or unverified hours create doubt |
| 5 | P-05 | Tap directions | Maps opens with the destination set | A search result instead of directions adds a step and loses people |

**Conversion:** directions click on P-05. **Success signal:** a directions click from the site, if click tracking is implemented.

## UF-02 — Mencari tempat makan di sekitar (primary)

**Who:** person searching Google or Maps for somewhere to eat nearby.
**Entry:** Google local results, Maps listing, brand query.
**Goal:** confirm a real, nearby, open place with a full menu, then go.

| # | Page | Action | Expectation | Friction risk |
| --- | --- | --- | --- | --- |
| 1 | P-05 | Land directly from search | Address, hours, map, directions without deep scrolling | Storytelling first makes a high-intent visitor bounce |
| 2 | P-05 | Compare hours with the clock | Matches the Google Business Profile exactly | Mismatch undermines both sources |
| 3 | P-02 | Check that a real meal is served and its cost | Categories and prices within one tap | Absent prices send them back to the map and a competitor |
| 4 | P-05 | Tap directions | Navigation opens to the correct pin | An approximate pin sends people to the wrong street |

**Conversion:** directions click on P-05.

## UF-03 — Rombongan memilih menu (secondary)

**Who:** one person checking on behalf of a friend group or family.
**Entry:** shared link, forwarded DM, menu found by search.
**Goal:** confirm there is something for everyone, including non-coffee drinkers; fix a time.

| # | Page | Action | Expectation | Friction risk |
| --- | --- | --- | --- | --- |
| 1 | P-02 | Scan all five categories | Drinks, mains, snacks, desserts in one place | A drinks-only menu forces guessing about food |
| 2 | P-02 | Check prices across categories | A price beside every item | Any missing price triggers a DM that may go unanswered |
| 3 | P-06 | Ask on WhatsApp if unclear | Visible number, one-tap chat, pre-filled message | A number to copy, or a form with no owner, loses the question |
| 4 | P-05 | Agree a time against the hours | Hours clear enough to pick a slot | Ambiguous weekend hours collapse group plans |

**Conversion:** WhatsApp click on P-06 (secondary).

## UF-04 — Cek jam sebelum berangkat (secondary)

**Who:** returning visitor or nearby worker.
**Entry:** direct URL, brand search, bookmark.
**Goal:** find today's hours in seconds; maybe get directions.

| # | Page | Action | Expectation | Friction risk |
| --- | --- | --- | --- | --- |
| 1 | P-05 | Open the location page | Today's hours near the top | Hours buried under a gallery cause abandonment |
| 2 | P-05 | Optionally tap directions | One tap to navigation | Minor if the action is consistently placed |

**Conversion:** directions click on P-05 (secondary).

## Conversion summary

| Journey | Conversion | Type |
| --- | --- | --- |
| UF-01 | Directions from Location page | primary |
| UF-02 | Directions from Location page | primary |
| UF-03 | WhatsApp chat | secondary |
| UF-04 | Directions from Location page | secondary |

Two of four journeys end in the same action, from the same page. That is deliberate: the Location page is the decision surface, and the Home page is the persuasion surface. Both carry the directions action so the visitor never has to back-track.

## Assumptions and limits

- These are designed journeys from owner statements and market evidence — **not observed sessions**. No analytics, heatmaps, or recordings exist.
- Device split is assumed mobile-first because discovery is social and local; this is not measured.
- The WhatsApp journey assumes a reply within a reasonable window; no response-time commitment has been agreed, so no expectation may be published.
- Search demand is not sized; UF-02 models documented local-search behaviour (R-008, R-009), not measured query volume.
