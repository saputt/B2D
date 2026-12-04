# Ruang Rasa — QA Report

**Date:** 2026-12-03
**Stage:** P7 Website Development and Visual QA
**Build:** `p7-v1`, static output in `deliverables/website/public/`
**Verdict:** **not ready** — launch blocked by missing content and access

## What was tested

Six pages (P-01 to P-06) at 390×844, 768×1024 and 1440×900 in headless Chrome 158, served from
a local static server. Eighteen page screenshots and one mobile-panel state were captured and
inspected. Full evidence is in `internal/stages/P7-build-qa/v1/screenshots/` and the machine
record is `delivery/qa-report.json`.

## Results

| Area | Result |
| --- | --- |
| Internal links and navigation | Pass |
| Mobile panel (open, Escape, focus trap, focus return, scroll lock) | Pass |
| Disabled unverified actions | Pass |
| Fonts, metadata, language, noindex | Pass |
| Heading structure and duplicate IDs | Pass |
| Horizontal overflow at all three widths | Pass |
| Reduced motion | Pass |
| Contrast | Pass; inherited from the verified P6 palette |
| 200% zoom and screen reader | Not tested |
| Performance | ~111 KB first view, no third-party requests; LCP not measured |

## Defects found and fixed

1. **Menu hierarchy (major):** duplicate section/group headings. Fixed by suppressing the
   duplicate group title and reducing group heading size.
2. **Hours caption (minor):** caption was centred. Fixed with left alignment.
3. **Gallery rule collision (minor):** notice and empty-frame borders formed a stepped double
   line at 768px. Fixed with spacing.
4. **Header crowding (minor):** directions label wrapped at 390px. Fixed with smaller padding
   and no-wrap.
5. **Mobile panel focus order (minor):** close button preceded the links. Fixed by moving it
   after the nav in DOM order and focusing the first link.

All fixes were rebuilt and recaptured. No open critical or major visual defect remains.

## Why it is not ready

- **Critical:** address, hours, menu items, prices, WhatsApp, Instagram and Google Maps link are
  missing; the directions path is disabled.
- **Major:** final copy is not approved; the site shows headings and “belum dikonfirmasi”
  notices instead of body content.
- **Major:** no photography or logo.
- **Major:** hosting, domain, analytics, consent and map access are undecided.
- **Minor:** cross-browser, real-device, 200% zoom and screen-reader tests are outstanding.

## Remaining issues

See RI-01 to RI-10 in `delivery/qa-report.json`. None are waived. The P7 gate is `blocked`
until content, assets and access are supplied and a new build is tested.

## Limitations

Headless Chrome only; local static measurement; no forms, analytics or consent to test;
performance is not a field measurement. These are documented rather than hidden.
