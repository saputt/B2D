# Layout

## Container

- Maximum width **1180px**, centred.
- Padding: 20px below 768px, 32px from 768px, 48px from 1024px.
- Body copy never fills the container: reading measure caps at **62ch**.

## Grid

| Breakpoint | Columns | Gutter | Behaviour |
| --- | --- | --- | --- |
| < 480px | 4 | 24px | Single content column |
| 480–767px | 4 | 24px | Single column; paired images may split |
| 768–1023px | 8 | 24px | Text spans 6–7; media may span 8 |
| ≥ 1024px | 12 | 24px | Text 5–6; images 6–7; menu 12 with internal split |

No layout exceeds three content columns side by side. C-01 is banded, not a tile grid.

## Breakpoints

| Name | Min width | Behaviour |
| --- | --- | --- |
| base | 320px | Single column, 17px body, no horizontal scroll |
| sm | 480px | Two-up images; display heading grows one step |
| md | 768px | 8 columns, 32px padding, section spacing 88px |
| lg | 1024px | 12 columns, 48px padding, two-column menu, body 18px |
| xl | 1280px | Container caps at 1180px; section spacing 112px |

## Spacing scale

| Token | Value | Use |
| --- | --- | --- |
| space-1 | 4px | Hairline gaps |
| space-2 | 8px | Label to value |
| space-3 | 12px | Inside menu rows |
| space-4 | 16px | Related elements |
| space-5 | 24px | Grid gutter, small groups |
| space-6 | 32px | Components inside a band |
| space-7 | 48px | Sub-sections on desktop |
| space-8 | 64px | Minimum band padding |
| space-9 | 96px | Text-led desktop bands |
| space-10 | 128px | Maximum pause, used sparingly |

## Section rhythm

- Mobile **64px**, tablet **88px**, desktop **112px** between bands.
- Each band carries one idea. Alternate image bands and text bands.
- Images may run edge to edge; text never does.
- Text bands stay on `background`; one band per page may use `surface`.
- Practical information (address, hours, directions) is a band, never footer treatment.

## Key compositions

- **Home opening:** statement and pairing left, photograph right at 42/58 from 1024px; stacked below.
- **Menu:** one column below 1024px; two columns of equal measure from 1024px, prices right-aligned within each.
- **Location:** address and directions first; hours as a two-column table from 480px; map last and never above the address.
- **Gallery:** one image per row below 480px, two from 480px, three from 1024px.
- **Header:** static, never sticky. The directions action is repeated in content rather than pinned.

## Rules

- The pairing rule keeps food and drink on one line at 390px; below 360px or with long names it rotates to a vertical tick.
- Prices wrap beneath the item name rather than forcing horizontal scroll.
- At 200% zoom the layout reflows to one column without loss of content.
- Minimum 44×44px targets with at least 8px between adjacent targets.
- No component reveals content on hover.
