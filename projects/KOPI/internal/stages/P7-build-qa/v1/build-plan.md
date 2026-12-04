# P7 v1 — Build Plan

**Project:** Ruang Rasa (`ruang-rasa`)
**Stage:** P7 Website Development and Visual QA
**Version:** v1
**Status:** blocked preview; no production environment exists
**Date:** 2026-12-03

## Scope

Build the approved six-page site from the P5 information architecture and the P6 design
system, using only approved headings and verified business facts. The build must expose missing
content honestly rather than fill it with plausible copy.

In scope: Home, Menu, About Us, Gallery, Location & Hours, Contact; responsive layout; mobile
navigation; accessibility fundamentals; metadata and indexing controls; visual QA at 390px,
768px and 1440px; build, launch and handoff documentation.

Out of scope: reservations, online ordering, payments, forms, CMS, accounts, embedded
Instagram feed, full English translation, analytics, cookie consent, legal pages.

## Stack

| Layer | Decision | Reason |
| --- | --- | --- |
| Output | Static HTML, CSS and one small script | No server needed; fastest and cheapest to host |
| Build | Node.js `build.mjs`, zero dependencies | Reproducible without a package registry; easy for a freelancer to run |
| Content | `content/site.json` | One structured source; owner edits text without touching templates |
| Styling | Hand-written CSS over released P6 tokens | Keeps the design system authoritative; no framework drift |
| Fonts | Self-hosted Fraunces and IBM Plex Sans `woff2` | No third-party requests; both SIL OFL 1.1 |
| JavaScript | `src/app.js`, plain ES5-compatible syntax | Only the mobile navigation panel needs scripting |
| Maps | Link to a verified Google Maps place | A keyed embedded map is undecided and would add a third party |
| Integrations | None | WhatsApp and Instagram are plain outbound links once verified |
| Indexing | `noindex, nofollow` + disallow-all `robots.txt` | Preview must not be indexed or mistaken for the live site |

## Environments

| Environment | URL | Purpose | Status |
| --- | --- | --- | --- |
| Local preview | `http://127.0.0.1:8099/` | Build and QA | Active |
| Staging | none | Client review | Not provisioned |
| Production | none | Public site | Not provisioned |

No hosting account, domain, DNS record, TLS certificate or deployment credential exists.
No analytics, consent tool, map API key or business profile access has been supplied.

## Build and release procedure

1. Confirm `content/site.json` contains only owner-confirmed facts. `null` means unknown.
2. Run `node build.mjs` from `deliverables/website/`.
3. Preview `public/` locally and run the P7 checks in `qa-report.md`.
4. Record any defect and fix it before release.
5. Create a new P7 version if the approved output changes after this gate.
6. On a human launch decision, provision hosting and domain, upload `public/`, verify TLS,
   remove the preview bar and allow indexing, then re-run the launch checklist.

Recommended host class: any static host with HTTPS and atomic deploys. The choice is the
owner's; no vendor is assumed.

## Deployment approach

- Publish the contents of `public/`, not the repository root.
- Relative asset paths mean the site works at a domain root or a subdirectory.
- No rewrite rules are required; each page is a real `.html` file.
- Add cache headers for `fonts/` and hashed static assets when a host is chosen.
- Keep the previous release available for rollback.
- Never deploy `content/`, `src/`, `internal/` material or this plan.

## Accessibility target

The P5 requirement is WCAG 2.2 AA. Implemented: semantic landmarks, skip link, one `h1` per
page, visible focus, 44px targets, keyboard-operable mobile panel with Escape and focus return,
reduced-motion support, and the P6 contrast-verified palette. Outstanding: manual screen-reader
testing, 200% zoom/reflow, and a real touch-device pass.

## Performance target

No performance target has been agreed with the owner. Provisional budget for this build:
under 300 KB first-view transfer, no third-party requests, fonts limited to two `woff2` files
per family. Observed first-view transfer is approximately 111 KB uncompressed for the heaviest
page. This budget must be confirmed or replaced before launch.

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Business facts never arrive | Site cannot launch | Gate is blocked; missing fields are visible and documented |
| Copy is written without evidence | Misleading claims | Only approved headings and neutral notices are rendered |
| Map link points to the wrong place | Visitors go elsewhere | Map action stays disabled until a verified place URL exists |
| Menu changes break layout | Visual defects | Items render from structured data; rebuild and re-check |
| Photo rights are unclear | Legal exposure | Gallery stays empty until rights are confirmed |
| Fonts not available offline | Fallback typography | Self-hosted files; metric fallbacks declared |

## Versioning

This is P7 v1. Approved P0–P6 material is not edited. Any change to the released output after
approval requires a new P7 version; the approved version remains the historical record.
