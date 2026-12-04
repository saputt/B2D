# Typography

Ruang Rasa uses two voices, strictly separated.

| Voice | Family | Role | Weights |
| --- | --- | --- | --- |
| Display | **Fraunces** | Dish names, section headings, pairing captions, provisional wordmark | 400, 500, 600 |
| Text | **IBM Plex Sans** | Body copy, prices, hours, addresses, interface labels | 400, 500, 600 |

- **Licence:** both SIL Open Font License 1.1.
- **Delivery:** self-hosted woff2, latin + latin-ext subsets, `font-display: swap`.
- **Fraunces axes:** pin `opsz` to the rendered size, `SOFT` 0, `WONK` 1. Do not expose other axes to authors.
- **Fallbacks:** Fraunces → Georgia, 'Times New Roman', serif. IBM Plex Sans → system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif.

## Scale

| Token | Size | Line height | Weight | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| `display-xl` | clamp 40 → 64px | 1.04 | 500 | -0.02em | Home opening statement only |
| `display-l` | clamp 32 → 48px | 1.06 | 500 | -0.02em | Page titles, major bands |
| `display-m` | clamp 26 → 34px | 1.12 | 500 | -0.01em | Section headings |
| `heading-s` | 22px | 1.2 | 500 | 0 | Category and sub-section headings |
| `body-l` | clamp 17 → 19px | 1.55 | 400 | 0 | Lead paragraphs |
| `body` | 17px | 1.6 | 400 | 0 | Default body |
| `body-s` | 15px | 1.55 | 400 | 0 | Supporting copy, long captions |
| `label` | 13px | 1.35 | 600 | 0.08em | Short uppercase eyebrows |
| `price` | 17px | 1.3 | 500 | 0 | Prices, tabular numerals |
| `caption` | 14px | 1.45 | 400 | 0 | Captions, last-verified notes |
| `item-name` | 17px | 1.3 | 500 | 0 | Menu item names |
| `callout` | 20px | 1.4 | 400 | 0 | Proposition line, pairing caption |

## Headings

| Level | Token | Size | Line height | Weight |
| --- | --- | --- | --- | --- |
| h1 | `display-xl` | 40 → 64px | 1.04 | 500 |
| h2 | `display-l` | 32 → 48px | 1.06 | 500 |
| h3 | `display-m` | 26 → 34px | 1.12 | 500 |
| h4 | `heading-s` | 22px | 1.2 | 500 |
| h5 | `body-l` | 17 → 19px | 1.3 | 600 |
| h6 | `label` | 13px | 1.35 | 600 |

One `h1` per page. Never skip a level.

## Responsive behaviour

| Width | Body | Heading scale | Behaviour |
| --- | --- | --- | --- |
| 320–479px | 17px / 1.6 | h1 40, h2 32, h3 26 | Single column; price may wrap beneath the item |
| 480–767px | 17px / 1.6 | h1 44, h2 34, h3 28 | Paired images may sit side by side |
| 768–1023px | 17px / 1.6 | h1 52, h2 40, h3 30 | 62ch measure; images may sit beside text |
| 1024–1439px | 18px / 1.6 | h1 60, h2 44, h3 32 | Two-column menu, 42/58 pairing band |
| ≥ 1440px | 18px / 1.6 | h1 64, h2 48, h3 34 | Scale stops; container caps at 1180px |

## Rules

1. Display never carries a paragraph. If a block exceeds two lines, it moves to the text voice.
2. Prices, hours and addresses are always IBM Plex Sans with tabular numerals.
3. Prices are right-aligned in a consistent column; the price never precedes the item name in the DOM.
4. Body copy is 17px minimum; no essential content below 15px.
5. Line length caps at 62ch. Full-width text bands are not allowed.
6. Uppercase only for labels of three words or fewer, with 0.08em tracking.
7. Italic only for foreign dish names; never for prices, hours or labels.
8. No weight below 400, no synthetic bold, no faux italic.
9. Web fonts must not block first render; the first screen stays legible before Fraunces arrives.
10. No third-party font CDN is required.
