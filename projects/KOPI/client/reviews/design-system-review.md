> **Status:** APPROVED — 2026-12-03
> **Version:** 1
> **Based on:** P6 Design System and Asset Direction v1
> **Prepared:** 2026-12-03

# Design System Review — Ruang Rasa

This document describes the visual system that will be used to build the website: the type, the colours, the spacing, the parts each page is made of, and how they behave. It is not the finished website. It is the set of rules the website will follow.

## The idea it protects

**Every screen places one thing at a time, in the order a visit happens: drink, food, table, address.**

That is the approved direction, Meja Panjang. The design system exists to keep that sequence intact when the site is built.

## Type

Two voices, used for different jobs:

- **Fraunces** for headings, dish names and the pairing line. It is warm and has character, but it is never used for long text, prices or hours.
- **IBM Plex Sans** for body text, prices, hours, addresses and buttons. Its numbers are clear and line up in a column, which matters when people are scanning costs.

Both are free, open-licence fonts that can be hosted with the site. No monthly font cost.

Prices are always set in the second voice, with aligned numerals and the format `Rp 35.000`.

## Colour

| | Colour | Used for |
| --- | --- | --- |
| Paper | `#F6F1E7` | The page background on every page |
| Deeper paper | `#EDE5D6` | Quiet bands, such as opening hours |
| Ink | `#1F1B16` | Body text and rules |
| Soft ink | `#2E231A` | Headings and the pairing rule |
| Rust | `#A6401F` | The directions button and the active menu item — nothing else |

The rust is a signal, not decoration. It is the colour of sambal or brick, not gold. The food photography supplies the rest of the colour.

All text combinations were tested. The body text is 15.2:1 against the paper, and the tightest text pair is the rust on the deeper paper at 4.97:1 — both above the accessibility target. There are no exceptions.

## Space and rhythm

- Content sits in a 1180px column, with text capped at a comfortable reading width.
- Pages are built in **bands**: one idea per band, alternating image and text.
- Images may run to the edge; text never does.
- Practical information — address, hours, directions — gets its own band, not the footer.
- Mobile is the same order as desktop, not a reduced version.

## The parts each page uses

Fifteen components cover all six pages. The main ones:

- **Header and mobile menu** — five links plus a directions action. Calm, no sticky bar, no dropdowns.
- **Action button** — one filled rust button per band. Directions is the filled one; menu, gallery and WhatsApp are quieter.
- **Pairing line** — the signature: one food name, a thin rule, one drink name, a short caption. It appears at most three times on Home.
- **Menu row** — name, description, price. Prices are right-aligned. No price, no published item.
- **Opening hours** — in words, with a last-verified date that matches your Google listing.
- **Address and map** — address and directions first; the map never replaces them.
- **Photo frame and gallery** — real photographs, captions visible, no hover tricks, no lightbox.
- **WhatsApp action** — one tap, with the number also readable as text.
- **Footer** — navigation and a compact repeat of address and hours.

There is no carousel, no card stack, no pop-up, no contact form, no online ordering.

## What it will look and feel like

Warm and generous, not luxurious. Unhurried but not empty. The page reads like a table being set: a drink, a plate, the table, the way there. The interface is quiet so the food can carry the colour.

## Photography

The system needs **8–14 real photographs**, shot as pairs: one plated dish and one drink on an actual table. Honest portions, natural light, no styling tricks.

Strictly no stock photos, no AI-generated food, and no interior photos until you supply or commission them. If a photo is missing, the design uses a text-only version rather than a placeholder.

## Logo

Until you give us a logo file or decide to keep the current one, the site uses the words **Ruang Rasa** set in Fraunces. We will not redraw or invent a logo. If the supplied logo does not sit well on the paper background, we adjust the surface, not the page order.

## What this means for you

The visual system is ready. The website cannot be finished until these arrive:

1. Logo file, or a decision to keep the text wordmark.
2. Photographs (or a shoot date).
3. Verified menu and prices.
4. Address, opening hours and Google Maps link.
5. WhatsApp number and Instagram URL.

## Decisions we still need

1. **Logo:** keep the current PNG, or treat the identity as new?
2. **Menu style:** full list with descriptions, or a denser price board? The system is built for the full list; the board changes density, not the colours or type.
3. **Menu updates:** we recommend a simple content file that we update for you at launch, with a one-page guide. A no-code admin is possible but adds cost; it is worth it only if you expect to change prices often.
4. **Photography:** who takes the photos, and when?

## What approval means

Approving this stage approves the **visual rules**: type, colour, spacing, components, interaction and accessibility. It does not approve the website copy, the final menu content, or the photography, and it does not release the build. Those come next.

Please approve the design system or tell us what to change.
