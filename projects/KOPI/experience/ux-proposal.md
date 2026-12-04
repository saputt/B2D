# UX and Information Architecture — Ruang Rasa

> Internal. Stage P5 v1, 2026-12-03.
> Structured records: `experience/sitemap.json`, `user-flows.json`, `page-structure.json`, `content-requirements.json`.

## Decision requested

- **Pages proposed:** six — Beranda, Menu, Tentang Kami, Galeri, Lokasi & Jam Buka, Kontak.
- **What must be confirmed:** the page set, the navigation labels, the Home section order, the primary journey, and which content each party owns.

## Evidence and constraints

**Business objectives (P1):** more dine-in visitors, brand awareness, introduce signature food and drinks, show location and hours, increase confidence before visiting, and answer the recurring menu/price/location/hours questions before contact.

**Audience needs:** a student or young professional on a phone wants four answers before travelling — what is served, what it costs, where it is, when it is open. The owner reports those exact four questions arriving by DM (R-010), and price uncertainty as a hesitation point (R-015).

**Approved art direction (P4, C-01 Meja Panjang):** the site is a table being set — one thing at a time, in the order a visit happens: drink, food, table, address. Banded composition, one idea per band, a repeating food-and-drink pairing rule, practical information given its own band rather than footer treatment.

**Research findings used:** R-003, R-008, R-009, R-010, R-011, R-015, plus R-012/R-013 as constraints (no interior or identity evidence).

**Structural consequence:** the art direction dictates section *order* and *rhythm*, not just styling. A conventional café template — hero carousel, three feature tiles, footer hours — would actively contradict the approved direction, so the structure below is built from the sequence, not from a template.

## Sitemap

```
P-01 Beranda (/)
├─ P-02 Menu (/menu)
├─ P-03 Tentang Kami (/tentang-kami)
├─ P-04 Galeri (/galeri)
├─ P-05 Lokasi & Jam Buka (/lokasi)
└─ P-06 Kontak (/kontak)
```

All six pages are top-level children of Home: none is deep enough to justify nesting, and a flat one-level structure keeps navigation understandable for a six-page site.

**Navigation model**

- **Primary (header):** Beranda · Menu · Tentang Kami · Galeri · Lokasi
- **Secondary (footer, and header on desktop if space allows):** Kontak
- **Persistent action:** Petunjuk Arah, available on every page.
- **Utility:** none. No account, cart, search, or language switch, because none exists in scope.

Labels use the client's own terms from P1/P0. "Lokasi" is used in navigation while the page title reads "Lokasi & Jam Buka", so the nav stays short without losing meaning.

**Pages deliberately not included**

| Not included | Why |
| --- | --- |
| FAQ | The evidence says answers must be visible *before* contact, not collected in a help page. Answers are embedded in the menu, location, and contact sections. |
| Reservasi | Outside confirmed scope; owner did not request it. |
| Pesan online / keranjang | Outside confirmed scope; no ordering system exists. |
| Blog / Berita | No content, no owner, no publishing cadence. Would go stale. |
| Karier | No vacancies or employer content. |
| Kebijakan privasi / Syarat | No form, no account, no tracking cookies planned beyond lightweight click measurement. If analytics with cookies is added, a privacy page becomes a change request. |

## Page purposes and hierarchy

### P-01 Beranda
**Purpose:** state the proposition and offer directions in the first screen.
**Audience need:** decide in seconds whether this is a place for a meal, at what price level, and how far away.
**Sections:** S-01 Pembuka → S-02 Apa yang Kami Sajikan → S-03 Pasangan Pilihan → S-04 Lokasi dan Jam Buka → S-05 Lihat Lebih Dekat.
**Primary CTA:** Petunjuk Arah. **Secondary:** Lihat Menu.
**Business goal:** turn social or search interest into a directions click.

### P-02 Menu
**Purpose:** list what is served with current prices.
**Audience need:** choose items and judge affordability before travelling.
**Sections:** S-06 Pengantar → S-07 Kopi dan Non-Kopi → S-08 Makanan Utama → S-09 Camilan dan Pembuka → S-10 Dessert → S-11 Penutup.
**CTA:** Tanya lewat WhatsApp (tertiary), Petunjuk Arah (secondary).
**Business goal:** eliminate price and menu-fit hesitation; cut DM volume.

### P-03 Tentang Kami
**Purpose:** explain who the place suits and why food and coffee are offered together.
**Audience need:** recognise their own occasion and group.
**Sections:** S-12 Tentang Ruang Rasa → S-13 Cara Kami Menyajikan → S-14 Untuk Siapa → S-15 Rencanakan Kunjungan.
**CTA:** Petunjuk Arah.
**Business goal:** familiarity and brand awareness without unverifiable claims.

### P-04 Galeri
**Purpose:** show real photographs; link to Instagram.
**Audience need:** see what the food and place actually look like.
**Sections:** S-16 Foto Makanan dan Minuman → S-17 Instagram.
**CTA:** Buka Instagram (tertiary); directions as tertiary at page level.
**Business goal:** create desire with honest imagery.

### P-05 Lokasi & Jam Buka
**Purpose:** deliver address, hours, and directions unambiguously.
**Audience need:** get there reliably and know whether it is open.
**Sections:** S-18 Alamat → S-19 Jam Buka → S-20 Petunjuk Arah → S-21 Bawa Pulang dan Pesan Antar.
**CTA:** Buka di Google Maps (primary).
**Business goal:** convert the highest-intent visitor.

### P-06 Kontak
**Purpose:** provide WhatsApp and Instagram for residual questions, plus address and hours.
**Audience need:** reach a person about a specific item or group visit.
**Sections:** S-22 WhatsApp → S-23 Instagram → S-24 Alamat dan Jam Buka.
**CTA:** Chat lewat WhatsApp (primary).
**Business goal:** recover questions that would otherwise be abandoned.

## User journeys

### Primary — UF-01 "Dari Instagram ke meja"
Instagram bio link → Home first screen (proposition + pairing + directions) → category scan → Menu (items and prices) → Location (address, today's hours, map) → directions click.

Friction points that decide the outcome: an uninformative first screen, missing prices, generic hours, and a directions link that opens a search instead of navigation.

### Secondary journeys

- **UF-02 "Mencari tempat makan di sekitar":** Google Search or Maps → Location page directly → hours check → Menu check → directions. This visitor arrives with higher intent and lower patience for storytelling; the Location page must lead with facts.
- **UF-03 "Rombongan memilih menu":** shared link → Menu → price scan → WhatsApp question → Location/hours. Serves the group organiser acting for others.
- **UF-04 "Cek jam sebelum berangkat":** direct or brand search → Location → today's hours → optional directions. A five-second visit that still needs a correct answer.

### Conversion points

| Type | Page | Action |
| --- | --- | --- |
| Primary | P-01, P-05 | Open Google Maps directions |
| Secondary | P-02 | Browse menu and prices |
| Secondary | P-03 | Open directions after reading |
| Secondary | P-06 | Open WhatsApp |
| Secondary | P-06, P-04 | Open Instagram |

**Success signals are proposals, not measurements.** Directions clicks, WhatsApp clicks, and Instagram clicks are the three trackable actions if lightweight click measurement is implemented. No baseline exists.

## Functional requirements

- Six static pages, no authentication, no database required for reading.
- Directions link resolving to Google Maps navigation for the verified place, not a text search.
- WhatsApp deep link (`wa.me`) with a pre-filled message; plain number shown as fallback.
- Google Maps embed or static map plus an outbound link on the Location page.
- Instagram outbound link only; no feed embed.
- Menu content editable without code by the owner or staff. **The mechanism is not decided here** — options are recorded in `requirements.md` and deferred to P6/P7.
- Lightweight click measurement for the three conversion actions, subject to a consent decision.
- Language: Bahasa Indonesia, `lang="id"`, selective English category terms.

## Content requirements

Seven content types are defined: menu item, location and hours, photograph, page copy block, contact channel, food-and-drink pairing, and FAQ answer.

**Every business-critical item is currently missing and owned by the owner:** address, hours, menu and prices, WhatsApp number, Instagram URL, and all photography. Copy is marked `to_create` and drafted by B2D for owner approval. Captions and alt text are likewise B2D drafts.

This is the central risk of the project: the structure is ready, the facts are not. See `experience/content-requirements.json` for the per-page gap list.

## Scope and open questions

**Scope boundaries**

- No reservation, ordering, checkout, account, blog, or FAQ page.
- No embedded Instagram feed.
- No English version.
- No contact form.
- Gallery retained even though it cannot be populated yet, because it is confirmed scope and imagery is central to C-01.

**Change requests**

- None raised at this stage. If analytics requiring cookies is introduced, a privacy page and consent treatment become a change request.

**Decisions needed**

1. Confirm the six-page sitemap and the five primary navigation labels.
2. Confirm the Home section order — specifically that location and hours appear *before* the gallery/Instagram block, as the art direction requires.
3. Confirm the Menu page presentation: full list with prices (C-01) or a dense board (C-02 characteristic). This affects section density, not structure.
4. Confirm the menu-update mechanism preference: edit a simple content file via the freelancer, or a no-code admin. Cost and usability trade-offs will be presented in P6.
5. Confirm who owns photography and by when.
