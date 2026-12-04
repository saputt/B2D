# Colour

Warm paper, ink, one signal. Colour is delegated to photography; the interface stays near-monochrome.

## Palette

| Role | HEX | Usage |
| --- | --- | --- |
| `background` | `#F6F1E7` | Page ground; label colour on accent buttons |
| `surface` | `#EDE5D6` | Deeper paper band: hours block, footer |
| `text` | `#1F1B16` | Body copy and focus ring |
| `primary` | `#2E231A` | Display headings, wordmark, pairing rule |
| `secondary` | `#6D5B47` | Secondary headings and quiet meta |
| `muted` | `#5F574B` | Descriptions, captions, last-verified notes |
| `border` | `#877D6B` | Hairlines, image frames, perceivable boundaries |
| `accent` | `#A6401F` | Directions action, active navigation only |
| `interactive` | `#A6401F` | Links and primary actions |
| `on-accent` | `#F6F1E7` | Label on a filled accent button |

## States

| State | HEX | Note |
| --- | --- | --- |
| Hover | `#8A3216` | Darker accent; 8.24:1 with the paper label |
| Focus | `#1F1B16` | 2px ring, 2px offset, always on the paper ground |
| Active | `#6E2710` | Pressed accent; 10.71:1 with the paper label |
| Disabled | `#C4BAA9` | Exempt from contrast; never the only signal |

## Contrast — computed from these HEX values

| Foreground | Background | Ratio | Minimum | Result |
| --- | --- | --- | --- | --- |
| text | background | **15.21:1** | 4.5 | pass |
| text | surface | **13.68:1** | 4.5 | pass |
| primary | background | **13.60:1** | 3.0 (large) | pass |
| primary | surface | **12.23:1** | 3.0 (large) | pass |
| secondary | background | **5.76:1** | 4.5 | pass |
| secondary | surface | **5.18:1** | 4.5 | pass |
| muted | background | **6.32:1** | 4.5 | pass |
| muted | surface | **5.69:1** | 4.5 | pass |
| accent / interactive | background | **5.53:1** | 4.5 | pass |
| accent / interactive | surface | **4.97:1** | 4.5 | pass |
| background label | accent fill | **5.53:1** | 4.5 | pass |
| border | background | **3.60:1** | 3.0 | pass |
| border | surface | **3.24:1** | 3.0 | pass |

The tightest pair is accent on surface at 4.97:1. Do not lighten the accent.

## Rules

- The accent is a signal, not decoration: directions action, active navigation, outlined emphasis.
- Never use the accent as a background wash, gradient, large decorative type or a second brand colour.
- The pairing rule is drawn in `primary` ink, never in the accent.
- No text is placed over photography; there is no transparent overlay treatment.
- No dark mode. No dark luxury surfaces, gold, brass, pastel gradients or neon.
- Do not signal state by colour alone: hover adds an underline, current page adds underline plus `aria-current`, open hours are stated in words.
- Disabled controls also change label and fill/underline, not only colour.
