# P7 v1 — Dummy-Content Demo

This is an exploratory visual demo, not approved output, not a P7 version, and not a client
deliverable. It exists to show how the approved pages read once filled.

- Demo site: `internal/stages/P7-build-qa/v1/demo-site/`
- Demo content: `internal/stages/P7-build-qa/v1/demo-content/site.json`
- Demo images: `internal/stages/P7-build-qa/v1/demo-assets/`
- Screenshots: `internal/stages/P7-build-qa/v1/demo-screenshots/`

Build command, from `deliverables/website/`:

```sh
SITE_CONTENT=../../internal/stages/P7-build-qa/v1/demo-content/site.json \
SITE_OUT=../../internal/stages/P7-build-qa/v1/demo-site \
SITE_ASSETS=/home/sauki/Documents/PROJECT/EKSPERIMEN/B2D/KOPI/internal/stages/P7-build-qa/v1/demo-assets \
node build.mjs
```

## What is dummy

- Address: `Jl. Contoh No. 123, Sukajadi` (fictional).
- WhatsApp: `620000000000` (placeholder).
- Instagram: `instagram.com/contoh.ruangrasa` (placeholder).
- Google Maps link: a generic Bandung search, not a Ruang Rasa place pin.
- All menu names, descriptions and prices.
- All page body copy.
- All photography.

Every page carries a red DEMO bar plus `noindex, nofollow`; the footer repeats that the content
is example material. Do not publish, share as official, or migrate any of it into
`content/site.json` without owner confirmation.

## Photo credits

All images were downloaded from Unsplash on 2026-12-03 and are used under the Unsplash License
for demo purposes only. They are not photos of Ruang Rasa.

| File | Unsplash photo |
| --- | --- |
| `demo-interior.jpg` | `photo-1554118811-1e0d58224f24` |
| `demo-latte.jpg` | `photo-1541167760496-1628856ab772` |
| `demo-rice-bowl.jpg` | `photo-1512058564366-18510be2db19` |
| `demo-matcha.jpg` | `photo-1515823064-d6e0c04616a7` |
| `demo-pasta.jpg` | `photo-1551183053-bf91a1d81141` |
| `demo-fries.jpg` | `photo-1573080496219-bb080dd4f877` |
| `demo-croissant.jpg` | `photo-1555507036-ab1f4038808a` |
| `demo-dessert.jpg` | `photo-1551024506-0bccd828d307` |
| `demo-iced-coffee.jpg` | `photo-1461023058943-07fcbe16d735` |

Source URLs follow the pattern
`https://images.unsplash.com/<photo-id>?auto=format&fit=crop&w=1200&q=70`.

## Production impact

None. The production build still reads `deliverables/website/content/site.json`, where all
unverified fields remain `null`, and still outputs to `public/`. The P7 gate remains `blocked`.
