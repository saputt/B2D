# P0 Open Questions — Ruang Rasa

> Stage: P0 Client Intake · Version 1 · Recorded 2026-12-03
> Internal record. Not client-facing.

## Blocking questions

**None for P1.** The owner is available, authorized, and able to answer discovery questions. P0 can be approved without the pending materials, provided they are recorded as unknowns and collected before the stages that need them.

## Non-blocking questions

These do not block P0 or P1 but must be resolved before the stage that depends on them.

| # | Question | Why it matters | Needed by | Status |
| --- | --- | --- | --- | --- |
| Q-01 | What is the full street address and specific area of the café? | Location & Hours page, Google Maps, local SEO, and directions. | P5 / P7 | Unknown |
| Q-02 | What are the opening days and hours? | Location & Hours page and customer confidence. | P5 / P7 | Unknown |
| Q-03 | Does Ruang Rasa offer delivery, and if so what is the coverage? | Contact/location content and service clarity; currently stated as not determined. | P5 | Unknown |
| Q-04 | What WhatsApp number should be published, and when? | Primary conversion action. Owner withholds it until publication. | P5 / P7 | Pending |
| Q-05 | What is the Instagram URL and handle? | Contact page and social link. | P5 | Pending |
| Q-06 | Does a Google Business Profile exist, who controls it, and is the information accurate? | Local discovery, Maps, and consistency with the website. | P2 / P7 | Pending verification |
| Q-07 | What is the verified menu: categories, item names, descriptions, prices, and availability? | Menu page content and price accuracy. | P5 / P7 | Pending verification |
| Q-08 | How often does the menu or pricing change? | Whether the menu needs a CMS or a simple update process. | P5 / P6 | Unknown |
| Q-09 | Are vegetarian, halal, allergen, or other dietary labels required? | Menu content accuracy and legal/ethical clarity. | P1 / P5 | Unknown |
| Q-10 | Is there a vector logo or brand guideline file? | Visual quality, favicon, and asset consistency. | P3 / P4 | Pending |
| Q-11 | Which food, drink, and interior photos are usable, and who owns them? | Gallery and menu imagery; rights confirmation. | P3 / P4 | Pending upload |
| Q-12 | Are there reference websites or visual preferences? | Art-direction calibration; owner prefers to react to examples. | P4 | Not provided |
| Q-13 | What is the budget range, and is there a ceiling? | Scope, production quality, and photography decisions. | P4 / P6 | Unknown |
| Q-14 | Is a domain already owned? Who manages hosting and DNS? | Build and launch planning. | P6 / P7 | Unknown |
| Q-15 | Should analytics and consent tooling be installed? | Measuring success and legal compliance. | P6 / P7 | Unknown |
| Q-16 | What language should the website use — Indonesian, English, or both? | Content and IA. | P5 | Unknown |
| Q-17 | Are there legal pages or business registrations required (privacy policy, terms, etc.)? | Compliance and launch readiness. | P5 / P7 | Unknown |
| Q-18 | What visitor baseline exists today, if any, and how can it be observed? | Success measurement; no tracking currently. | P5 / P7 | Unknown |
| Q-19 | Who will maintain the site after launch, and how will menu updates be made? | Handover and maintenance boundary. | P6 / P7 | Unknown |
| Q-20 | Is there a preferred review cadence and response time for feedback? | Project scheduling and approval flow. | P1 | Unknown |

## Collection plan

- The owner will collect the logo, photos, and menu after the initial process. When supplied, each file is copied into `inputs/assets/` through the asset helper, inspected, and recorded with provenance.
- Menu prices must be verified by the owner before publication.
- Address, opening hours, and contact details should be confirmed in writing before the Location & Hours and Contact pages are finalised.
- No missing item is to be filled with a plausible guess.
