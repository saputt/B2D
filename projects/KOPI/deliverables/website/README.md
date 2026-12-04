# Ruang Rasa — Website Deliverable

Status: **blocked preview, not approved for publication.** Missing content is shown in the
interface as “belum dikonfirmasi”. Do not launch or share this build as the official site.

## What this is

A static, dependency-free website for Ruang Rasa: six pages built from `content/site.json`
against the approved P5 information architecture and P6 design system.

- `build.mjs` — renders the six pages into `public/`
- `content/site.json` — business facts and menu data (single source of content)
- `src/styles.css` — layout and components using the released design tokens
- `src/tokens.css` — copied from `deliverables/design-system/tokens.css` at build time
- `src/app.js` — mobile navigation panel behaviour only
- `src/fonts/` — self-hosted Fraunces and IBM Plex Sans (`woff2`, SIL OFL 1.1)
- `public/` — generated output; never edit by hand

## Build

Requires Node.js 18 or newer. No packages to install.

```sh
node build.mjs
```

## Optional build overrides

For throwaway visual demos only, the build accepts:

- `SITE_CONTENT` — alternate content JSON
- `SITE_OUT` — alternate output directory
- `SITE_ASSETS` — directory copied to `assets/`

Demo output must stay outside `public/` and must never be published. The normal build with no
variables remains the only production path.

## Preview locally

```sh
cd public
python3 -m http.server 8099
```

Then open `http://127.0.0.1:8099/`.

## Editing content

1. Edit `content/site.json`.
2. Run `node build.mjs`.
3. Re-check the affected pages at 390px, 768px and 1440px.

Every field set to `null` is an intentional blocker. Replace it only with a fact confirmed by
the owner. Never guess a price, address, opening hour, phone number, social URL or menu item.

The menu is a plain list: to add an item, put `{ "name": "...", "description": "...",
"price": 0, "priceNote": null }` into the matching group's `items` array. The build renders
items automatically once they exist. See `content/README.md` for the full procedure.

## Pages

| Page | File | Approved sections |
| --- | --- | --- |
| Beranda | `index.html` | S-01 to S-05 |
| Menu | `menu.html` | S-06 to S-11 |
| Tentang Kami | `tentang-kami.html` | S-12 to S-15 |
| Galeri | `galeri.html` | S-16 to S-17 |
| Lokasi dan Jam Buka | `lokasi.html` | S-18 to S-21 |
| Kontak | `kontak.html` | S-22 to S-24 |

## Hosting and launch

The site is plain static files and can be hosted on any static host. A custom domain, DNS,
TLS, analytics, consent and a privacy page are **not configured**. Those decisions belong to
the owner and are listed in `internal/stages/P7-build-qa/v1/launch-checklist.md`.

`public/robots.txt` disallows all crawling and every page carries `noindex, nofollow`. Remove
both only after content approval and an explicit launch decision.

## Accessibility

- Semantic landmarks, one `h1` per page, skip link, visible focus ring.
- Mobile panel supports Escape, focus trap, focus return and scroll lock.
- Reduced motion is respected.
- Palette contrast is inherited from the verified P6 design system.
- Runtime screen-reader and 200% zoom testing remain outstanding.

## Known limitations

- All business-critical facts and photography are missing.
- Final Bahasa Indonesia copy is not approved; only approved headings and neutral status
  notices are rendered.
- Google Maps, WhatsApp and Instagram actions are disabled until verified targets exist.
- The wordmark is a provisional text treatment; the logo decision is open.
