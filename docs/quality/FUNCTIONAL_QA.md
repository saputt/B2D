# Functional QA

**Applies to:** P7  
**Primary artifact:** `delivery/qa-report.json` (`functionalTests`)  
**Schema:** `core/schemas/qa-report.schema.json`

---

## 1. Purpose

A screenshot cannot prove that a button works. Functional QA exercises the real interactions in a
running build and records what happened. **A feature is not "working" until it has been tested.**
When something was not tested, it is recorded as `not_tested`, never as `pass`.

---

## 2. Required test categories

Test what the project actually contains. The minimum set for a typical local-business site:

| Category | What to exercise |
| --- | --- |
| `navigation` | Every primary and secondary nav link reaches the intended page or section. No 404s, no dead anchors. |
| `mobile_menu` | Open, close, focus behaviour, and link navigation at mobile width. Keyboard and touch. |
| `cta` | Every primary and secondary call to action resolves to its approved destination and is not blocked by overlays. |
| `whatsapp` | `wa.me` / WhatsApp links open the correct number and include any prefilled message. |
| `social_link` | Instagram and other social links point to the confirmed destination (not a guessed handle). |
| `maps_link` | Map links resolve to the verified location, not a generic search or wrong pin. |
| `form` | Validation, required fields, error association, success state, and failure behaviour. |
| `interactive` | Accordions, tabs, sliders, filters, modals, galleries, and any scripted element. |
| `error_state` | 404 page, failed submission, empty states, and network failure where applicable. |
| `image_loading` | Images load, reserve space, and degrade gracefully; no broken-image placeholders. |

Add categories when the site adds an interaction. A site without a form does not need a form test;
a site with one cannot claim a functional pass without it.

Navigation and CTA tests are **always required** for a ready verdict; the validator enforces both.

---

## 3. Recording a test

Each entry in `functionalTests` uses an `FT-##` ID and records:

| Field | Meaning |
| --- | --- |
| `id` | Stable `FT-##` identifier. |
| `name` | What was tested. |
| `category` | One of the categories above. |
| `status` | `pass`, `fail`, or `not_tested`. |
| `method` | How it was tested (browser, pointer, keyboard, devtools, device). |
| `evidence` | Screenshot, path, URL result, or other proof. |
| `testedAt` | ISO timestamp of the test. |
| `notes` | Observed behaviour, edge cases, and limitations. |

A `fail` or `not_tested` entry alongside a `ready` verdict fails validation, with one deliberate
exception: a `not_tested` category that is genuinely not applicable to the site should instead
have no test entry, and the omission is explained in `knownLimitations`.

---

## 4. Test procedure

1. Build and serve the same artifact that will be deployed.
2. Walk the primary journey end to end as a real user.
3. Test each link and control with a pointer, then with the keyboard.
4. Submit each form with empty, invalid, and valid input.
5. Follow every external link (WhatsApp, maps, social) and confirm the destination.
6. Throttle or disable network to observe image and error behaviour.
7. Record each result with evidence and a timestamp.
8. Fix defects, then re-test the affected interaction and update the record.

---

## 5. Interaction with visual QA

Visual QA proves appearance; functional QA proves behaviour. They are separate gates. A polished
screenshot with a dead CTA is a **functional** failure even if the visual pass succeeded. Do not
trade one for the other.

Accessibility interactions (keyboard, focus, labels, contrast) are recorded separately in
`accessibilityObservations` and reviewed as their own gate, because usable is not the same as
accessible.

---

## 6. Honesty rules

- Do not mark a test `pass` from source-code inspection alone; the interaction must be exercised.
- Do not claim a feature works because a framework or library provides it.
- Do not test a different build than the one being delivered.
- Do not silently drop a required category; if it cannot be tested, record `not_tested`, explain
  why, and block publication.
- Report external-destination limits honestly: a link can be verified to resolve, but the
  destination account cannot always be confirmed as the client's.
