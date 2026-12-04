# P7 v1 — Handoff

**Status:** not handed over. This document defines what must be transferred when the site is
approved; no credential or ownership has changed hands.

## What exists

A static six-page website in `deliverables/website/`:

- `public/` — deployable output (HTML, CSS, JS, fonts, favicon, `robots.txt`)
- `src/` — stylesheet, interaction script, design tokens and font files
- `content/site.json` — all business and menu content
- `build.mjs` — dependency-free build script
- `README.md` and `content/README.md` — build and content-editing instructions

The site has no server, database, CMS, form handler, analytics, cookie, map key or third-party
script. That keeps handoff simple but also means content changes require editing `site.json`
and rebuilding.

## Access to transfer at handoff

None of the following exists yet. Each must be created in the owner's name, not the
freelancer's, and transferred or shared with the owner before launch.

| Asset | Owner | Current status |
| --- | --- | --- |
| Domain registrar account | Owner Ruang Rasa | Not supplied |
| DNS control | Owner / hosting provider | Not configured |
| Hosting account | Owner | Not selected |
| TLS certificate | Hosting provider | Not issued |
| Google Business Profile | Owner | Access not supplied |
| Google Maps place link | Owner | Not supplied |
| WhatsApp Business number | Owner | Not supplied |
| Instagram account | Owner | URL not supplied |
| Analytics account (if any) | Owner | Not decided |
| Logo and photography files | Owner / photographer | Not supplied |

Do not transfer credentials by email or chat. Use the host's or registrar's own ownership
transfer flow and record the date.

## Support boundary

Unless a separate maintenance agreement is signed, handoff includes:

- the source and build instructions;
- one walkthrough of how to edit `content/site.json` and rebuild;
- the QA report and known limitations.

It does not include:

- ongoing content updates;
- hosting management, uptime monitoring or backups;
- security patching of a host or CMS (there is no CMS);
- analytics interpretation or SEO campaigns;
- photography, copywriting or logo design;
- emergency fixes after launch.

## Maintenance recommendation

Use `content/site.json` as the single content source. The owner can edit simple text and menu
items directly, then run `node build.mjs`, or send changes to a freelancer for a small monthly
retainer. A CMS is not justified by the reported update frequency; if the owner wants one, it
is a scope change with new hosting, security and cost implications.

## Outstanding before handoff

1. All content and assets from the launch checklist.
2. A new P7 version built from approved content and re-tested.
3. Owner acceptance recorded in `client/reviews/acceptance.md`.
4. Explicit human approval of the P7 gate.
5. A live deployment with HTTPS and a documented rollback.

Until then, the correct handoff state is: **preview only, not for publication.**
