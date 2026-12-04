# Asset Direction — Ruang Rasa

> Stage: P6 Design System and Asset Direction · Version 1 · 2026-12-03
> Internal. Applies to `design/` outputs and the P7 build.
> This is a production brief, not a moodboard. It contains no licensed assets and no generated imagery.

## 1. Purpose

C-01 Meja Panjang lets photography carry the colour and the appetite while the interface stays near-monochrome. That makes images the highest-leverage and least-controlled part of the system.

This document defines **what to shoot, how to shoot it, what ratio it must arrive in, where it sits, and what must not be faked**. It exists so a photographer, the owner, or a developer can produce compliant assets without re-reading the art direction.

## 2. Non-negotiable rules

1. **Real food, real drinks, real table.** The plate as served, the actual cup, the actual glass. No styled-up portions.
2. **No stock, no AI-generated dishes, no borrowed interiors.** Not as a placeholder, not "temporarily", not in a mockup that ships.
3. **No implied dish or drink** the menu does not currently serve.
4. **No interior or atmosphere claim** until the owner supplies interior photographs or a shoot is arranged. R-012 stands.
5. **Rights confirmed in writing** before an image is published. Instagram images are not licensed for site use by default.
6. **No text inside an image.** Captions are live text below the frame, never burned in.
7. **One subject per frame.** A pair is two subjects deliberately composed, not a busy tabletop.

## 3. Photography

### 3.1 Subject

- **Primary:** one plated main course and one drink, together or as a strictly adjacent pair.
- **Secondary:** single dish, single drink, single dessert.
- **Tertiary:** interior and table context, only when supplied by the owner.
- **Never:** people's faces without consent, staff at work, hands entering frame for drama, pours, flames, steam machines, fake condensation.

### 3.2 Shot list for launch

Minimum viable set: **8–14 frames**. Item names below are the ones recorded from the owner's description (R-011); confirm every name and its current availability before shooting or publishing.

| # | Subject | Format | Where it can appear |
| --- | --- | --- | --- |
| 1 | Chicken katsu rice bowl + iced aren latte | 4:5 pair or two 1:1 | Home hero pair, Menu thumbnail |
| 2 | Creamy chicken pasta + signature latte | 4:5 pair or two 1:1 | Home pairing highlight |
| 3 | Sharing platter + two glasses / one drink | 3:2 | Home pairing highlight, Gallery |
| 4 | Signature latte, single | 1:1 | Menu, Gallery |
| 5 | Iced aren latte, single | 1:1 | Menu, Gallery |
| 6 | Matcha latte, single | 1:1 | Menu, Gallery |
| 7 | Chicken katsu rice bowl, single | 1:1 | Menu, Gallery |
| 8 | Creamy chicken pasta, single | 1:1 | Menu, Gallery |
| 9 | Dessert of the day | 1:1 | Menu, Gallery |
| 10 | Table-top context: two settings, no people | 3:2 | Home band, Gallery |
| 11 | Interior, wide, if supplied | 3:2 | Gallery only |
| 12 | Interior, detail, if supplied | 1:1 | Gallery only |

If the menu turns out to contain different items, the shot list follows the **verified menu**, not this table.

### 3.3 Composition

- **Paired frames:** plate and glass both fully visible, no overlap that hides the drink. The plate sits slightly forward; the drink is at the same focal plane.
- **Single frames:** centred or on a third, with enough table surface around the subject for a crop to 1:1 without cutting the food.
- **Eye level:** close to the guest's seated eye level, around 15–25° above the table. Not directly overhead, not low and dramatic.
- **Background:** the real table, wall or window. Shallow but not extreme depth of field; the subject must be sharp edge to edge.
- **Negative space:** keep the top 15% of a 4:5 frame calm so the image can sit beside text without competing.

### 3.4 Ratio and crop

| Use | Master ratio | Crop safety |
| --- | --- | --- |
| Home paired image | 4:5 portrait | Both subjects inside the central 80%; no important detail within 10% of any edge |
| Home wide band | 3:2 landscape | Subject group inside the central 70% so a 16:9 crop still works |
| Menu thumbnail | 1:1 | Dish centred with 15% breathing room on all sides |
| Gallery | 4:5, 3:2 or 1:1 | One ratio per row; do not mix ratios in a single row |
| Open Graph share image | 1200×630 (1.91:1) | Reuse a 3:2 frame with the subject inside the central 60%; no text overlay |

Deliver **one master per image at 2400px on the long edge**, plus derivatives at 480, 768, 1024 and 1600 widths. Do not upscale a phone image beyond its native resolution; a smaller crisp image is preferred to a soft large one.

### 3.5 Lighting and mood

- **Light:** natural daylight, ideally from one side, diffused. No on-camera flash, no coloured gel, no hard midday sun.
- **Temperature:** neutral to slightly warm. Do not warm the image to match the paper ground; the paper stays paper and the food stays food.
- **Mood:** welcoming, unhurried, honest. The feeling of being handed a menu and told to take your time — not a campaign, not a luxury shoot.
- **Contrast:** moderate. Keep highlight detail on white plates and shadow detail on dark drinks. No crushed blacks, no blown highlights.
- **Editing:** minimal. Correct exposure and white balance, light crop, no skin smoothing, no added steam, no compositing, no stock texture overlays.

### 3.6 Placement rules

- Images may run edge to edge; **text never does**.
- No text is placed over a photograph. Captions sit below the frame on the paper ground.
- The Home opening pair sits to the right of the statement at 1024px, below it at smaller widths.
- Gallery images sit below their page heading, one per row at 390px, never behind a hover.
- The map is not a photograph and does not use this treatment.

### 3.7 Alt text and captions

Every image needs both, written by B2D and approved by the owner.

- **Alt text** describes the content: “Chicken katsu rice bowl dan iced aren latte di atas meja kayu.”
- **Caption** names the dish or drink and nothing more: “Chicken katsu rice bowl dengan iced aren latte.”
- Never: “foto makanan”, “gambar”, “interior”, “suasana”.
- Decorative-only images are not used; if an image adds nothing, remove it.

## 4. Logo and wordmark

**Status: decision open.** No logo has been supplied.

- **Do not redraw, trace, “clean up” or invent a logo.** No monogram, no icon, no emblem.
- Until the owner decides, use a **provisional text wordmark**: “Ruang Rasa” set in Fraunces 500, colour `primary` (#2E231A), no letter-spacing, no underline.
- The wordmark inherits the pairing rule only as a 1px rule *beneath* it if needed; do not add a symbol.
- If the supplied logo conflicts with the warm paper ground, **revisit the surface, not the sequence** (P4 rule). Test the logo on #F6F1E7 first; do not add a dark plate behind it.
- The logo file must arrive as SVG or a 2× PNG with transparent background and confirmed usage rights.

## 5. Icons and graphic devices

- **No icon library.** The system does not need one.
- Allowed glyphs: a single 16px arrow for the directions action, 1.5px stroke, `aria-hidden`, drawn inline as SVG.
- **No WhatsApp, Instagram, Google Maps or other third-party logos** reproduced until brand usage terms are confirmed. Use text labels: “Chat lewat WhatsApp”, “Buka Instagram”, “Buka di Google Maps”.
- The only graphic device is the **pairing rule** (CMP-04): 1px ink line, short centre tick, one food name left and one drink name right. It is not a generic divider and never joins two foods or two drinks.
- No patterns, textures, grain overlays, blobs, gradients or decorative illustrations.

## 6. Favicon and share image

- **Favicon:** provisional “R” in Fraunces 500, ink on paper, 32×32 and 180×180. Replace with the supplied logo mark when the decision is made.
- **Apple touch icon:** paper ground, “R” centred, no rounded mask baked in.
- **Open Graph image:** 1200×630, a 3:2 food-and-drink photograph with no text overlay and no logo unless a logo exists. Alt text is supplied separately in metadata.
- **Theme colour:** `#F6F1E7`. Browser UI should blend with the paper ground, not add a dark bar.

## 7. Asset dependencies

| Asset | Blocks | Owner | Status |
| --- | --- | --- | --- |
| Paired food-and-drink photography (8–14 frames) | Home hero and pairing bands, Gallery, Menu thumbnails | Owner / photographer | missing |
| Single-item photography | Menu thumbnails, Gallery | Owner / photographer | missing |
| Interior photography | Gallery spatial half | Owner / photographer | missing — and not to be faked |
| Logo file or keep/replace decision | Header, footer, favicon, share image | Owner | open |
| Verified menu names and prices | Any captioned or priced image | Owner | missing |
| Instagram profile URL | Gallery and contact links | Owner | missing |
| Photograph rights confirmation | Every published image | Owner | unknown |

## 8. What would make the assets wrong

- A stock or AI image anywhere in the build.
- An interior shot implying a room the owner has not shown.
- A dish photographed that the menu does not serve.
- A crop that cuts the drink out of a “pair” image.
- Text burned into an image, or a caption that only appears on hover.
- A dark or heavily filtered grade that fights the paper ground.
- A logo redraw presented as the client's identity.

## 9. Acceptance checklist

- [ ] Every published image is owner-supplied or commissioned, with rights confirmed.
- [ ] Every image has specific alt text and a visible caption.
- [ ] Paired frames show one food and one drink, both fully visible at 390px.
- [ ] No text sits over an image.
- [ ] No stock, AI or borrowed interior appears anywhere.
- [ ] Masters are at least 1600px on the long edge and derivatives exist at 480/768/1024/1600.
- [ ] The provisional wordmark is used until the logo decision is recorded.
- [ ] No third-party logo is reproduced without confirmed usage terms.
