# P7 v1 — Launch Checklist

**Status:** not executable. Launch is blocked until content, assets, hosting and approvals
exist. Nothing below has been performed.

## 1. Content and assets

- [ ] Final Bahasa Indonesia copy approved by the owner
- [ ] Verified full address recorded and matched to Google Business Profile
- [ ] Opening hours per day recorded, with a last-verified date
- [ ] Menu items, descriptions and prices confirmed
- [ ] Price note (tax/service) confirmed
- [ ] WhatsApp number confirmed in international format
- [ ] Instagram profile URL confirmed
- [ ] Google Maps place URL confirmed by opening it and checking the pin
- [ ] Takeaway and delivery status decided
- [ ] Photography supplied with confirmed usage rights
- [ ] Logo decision made (keep text wordmark or supply a logo file)
- [ ] Menu update mechanism agreed (structured file + freelancer, or CMS)

## 2. Build and quality

- [ ] `node build.mjs` run against approved content
- [ ] No `null` business field remains unless the owner explicitly accepts the omission
- [ ] QA repeated at 390px, 768px and 1440px
- [ ] 200% zoom and reflow checked manually
- [ ] Screen-reader pass completed (NVDA or VoiceOver)
- [ ] Chrome, Safari and Firefox checked on real devices
- [ ] All actions point to verified destinations
- [ ] Gallery images have alt text and confirmed rights
- [ ] No placeholder notice remains in production copy

## 3. Hosting and domain

- [ ] Hosting provider selected and paid for by the owner
- [ ] Deployment method documented (manual upload or repository integration)
- [ ] Domain ownership confirmed
- [ ] DNS A/ALIAS/CNAME records configured
- [ ] TLS certificate issued and forced HTTPS verified
- [ ] `www` vs apex redirect decided and implemented
- [ ] Old or staging URLs blocked from indexing

## 4. Indexing and metadata

- [ ] `noindex, nofollow` removed from all six pages
- [ ] `robots.txt` changed from disallow-all to allow
- [ ] Preview bar removed
- [ ] Titles and descriptions reflect final approved copy
- [ ] Sitemap generated and submitted (only if the owner wants search visibility)
- [ ] Canonical URLs set if the domain is final
- [ ] Open Graph image supplied (optional)

## 5. Analytics, consent and legal

- [ ] Analytics decision recorded (none, privacy-friendly, or full)
- [ ] If cookies or personal data are involved: consent banner and privacy page added
- [ ] Privacy contact and data handling text approved
- [ ] No tracking script is added without consent treatment
- [ ] Font licences retained (SIL OFL 1.1)

## 6. Launch and rollback

- [ ] Release candidate backed up
- [ ] Previous release retained for rollback
- [ ] Launch window agreed with the owner
- [ ] Post-deploy smoke test: six pages, every action, mobile menu
- [ ] DNS propagation checked from a second network
- [ ] Rollback procedure: restore the previous `public/` release and DNS, then record the incident
- [ ] Owner confirms the live site matches the approved content
- [ ] Client acceptance recorded in `client/reviews/acceptance.md`

## Blocking items

1. No verified business facts (address, hours, menu, prices, contacts, map).
2. No photography or logo.
3. No hosting, domain, DNS or TLS access.
4. No analytics/consent decision.
5. P7 gate has no human approval.

**Do not publish the current build.**
