# Ruang Rasa — Handover Report

**Date:** 2026-12-03
**Status:** preview only; not handed over for publication

## Site overview

A six-page static website for Ruang Rasa, a café and casual dining business in Bandung:

| Page | File |
| --- | --- |
| Beranda | `index.html` |
| Menu | `menu.html` |
| Tentang Kami | `tentang-kami.html` |
| Galeri | `galeri.html` |
| Lokasi dan Jam Buka | `lokasi.html` |
| Kontak | `kontak.html` |

Primary action: directions to the venue. Secondary: browse the menu. Supporting: WhatsApp.
All three depend on verified business facts that have not been supplied.

## Stack

- Static HTML, CSS and one small JavaScript file.
- Node.js build script, no dependencies.
- Content stored in `deliverables/website/content/site.json`.
- Self-hosted Fraunces and IBM Plex Sans `woff2` files (SIL OFL 1.1).
- No server, database, CMS, forms, analytics, cookies, map embed or third-party scripts.
- `noindex, nofollow` and a disallow-all `robots.txt` protect the preview.

## Assets

| Asset | Status |
| --- | --- |
| Website source | Complete for the blocked preview |
| Generated `public/` | Complete for the blocked preview |
| Design tokens | `src/tokens.css`, copied to `public/tokens.css` |
| Fonts | Self-hosted, licensed under SIL OFL 1.1 |
| Logo | Not supplied; provisional text wordmark |
| Photography | Not supplied |
| Business content | Missing; fields are `null` and render as notices |

## Build and deployment

Build with `node build.mjs` from `deliverables/website/`. Deploy the contents of `public/`.
No hosting, domain, DNS or TLS exists. Recommended: a static host with HTTPS and atomic
deploys, chosen and owned by the client. Keep the previous release for rollback.

## Limitations

- Address, hours, menu, prices, contacts and map link are missing, so directions and contact
  actions are disabled.
- Final copy and photography are not approved.
- Only headless Chrome has been tested; 200% zoom, screen readers and real devices remain.
- Analytics, consent and legal pages are not implemented.
- Performance targets are not agreed and LCP is unmeasured.

## Maintenance

The intended workflow is to edit `content/site.json`, run `node build.mjs`, and redeploy
`public/`. A short guide is provided at `deliverables/website/content/README.md`. A CMS is not
justified by the reported update frequency; adding one is a scope change.

## What must happen before handover

1. Supply and verify all business content, photography and logo decisions.
2. Rebuild, re-run QA and create a new P7 version.
3. Provision hosting, domain and HTTPS in the client's name.
4. Decide analytics and consent; add legal text if required.
5. Record client acceptance and obtain explicit human approval of the P7 gate.
6. Launch with a documented rollback.

Until then, treat the build as an internal preview. It must not be published or presented as
the official Ruang Rasa website.
