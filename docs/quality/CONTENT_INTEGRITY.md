# Content Integrity

**Applies to:** P1, P5, P7  
**Primary artifact:** `delivery/content-integrity.json`  
**Schema:** `core/schemas/content-integrity.schema.json`

---

## 1. Purpose

A website can look finished while containing sample prices, placeholder copy, unconfirmed hours,
or invented claims. Content integrity makes the verification state of every important content item
explicit, so a demonstration environment cannot be mistaken for a publication-ready site.

Evidence status (`verified`, `observed`, `inferred`, `unknown`) describes **findings**. Content
status describes **what may be published**. They are related but not the same thing: an
`observed` client statement can become `verified` content only when the client confirms it as
accurate and current.

---

## 2. Content status model

Every important content item records exactly one status.

| Status | Meaning | May appear as real business information? | Required handling |
| --- | --- | --- | --- |
| `verified` | Confirmed accurate and current by the client or a reliable source. | Yes. | Record the source and `lastVerifiedAt`. |
| `pending_verification` | Supplied or drafted but not yet confirmed. | No. | Keep out of public content until verified. |
| `sample` | Illustrative content for demonstration or layout. | No, except a clearly identified demonstration environment. | Mark `demonstration_only`; never present as real. |
| `placeholder` | Temporary stand-in that is visibly unfinished. | No. | Keep visibly recognisable as unfinished until replaced. |
| `unknown` | Not known or not supplied. | No. | Record as unknown with `value: null`; never invent a value. |

### Usage rules

1. `verified` content may be presented as actual business information.
2. `pending_verification` must not be presented as confirmed.
3. `sample` content is allowed only in a clearly identified demonstration environment and must use
   `intendedUsage: "demonstration_only"`.
4. `placeholder` content must remain visibly recognisable as unfinished. It cannot be public content.
5. `unknown` must never be silently replaced with a plausible value. `value` must be `null`.

The validator enforces these rules for `delivery/content-integrity.json`. It cannot judge whether a
claimed verification is honest; that remains a human responsibility.

---

## 3. Required content item fields

Each item in `delivery/content-integrity.json` contains:

| Field | Purpose |
| --- | --- |
| `id` | Stable `CI-##` identifier. |
| `category` | One of the tracked business content categories. |
| `label` | Human-readable item name. |
| `value` | The content value, or `null` when unknown. |
| `status` | One of the five statuses above. |
| `source` | Source type, reference, capture date, and optional note. |
| `lastVerifiedAt` | Verification timestamp for `verified` items. |
| `notes` | What is uncertain, what must change, or why a value is withheld. |
| `intendedUsage` | `public_content`, `demonstration_only`, or `internal_reference`. |
| `pageIds` | Approved pages the item appears on or is intended for. |
| `acceptedException` | Optional human-accepted exception; requires `exceptionReason` and `exceptionApprovedBy`. |
| `exceptionReason` | Why the exception is acceptable. |
| `exceptionApprovedBy` | The human who accepted the exception. |

Tracked categories: `business_name`, `address`, `contact`, `opening_hours`, `product_name`,
`product_price`, `social_media_link`, `maps_link`, `claim`, and `other`.

---

## 4. Scope-dependent required categories

Publication requirements depend on the project, not on a generic checklist. The register declares
`scope.requiredCategories` based on the approved sitemap and content plan.

- `business_name` is always required.
- A location page or directions flow makes `address` and `maps_link` relevant.
- A contact page or phone/WhatsApp conversion makes `contact` relevant.
- A menu page makes `product_name` and `product_price` relevant.
- Opening hours are required when the site presents them or when visits depend on them.
- Social links are required only when the site exposes them as real destinations.
- Important business claims are required when they appear as public marketing statements.

An optional category that is not relevant must not block publication. A required category with no
verified public content does block publication.

---

## 5. Publication readiness checks

The content integrity register validates the following:

1. Business name — verified and matching the approved client profile.
2. Address — verified when address is a required category.
3. Contact information — verified when contact is a required category.
4. Opening hours — verified when hours are a required category.
5. Product names — verified when product names are a required category.
6. Product prices — verified when prices are presented as real.
7. Social media links — verified destinations, not guessed handles.
8. Maps links — resolve to the verified location, not a generic search.
9. Important business claims — verified or explicitly excluded from public content.

A website with any unresolved **required** critical business information must not be marked
publication-ready.

---

## 6. Validation and failure handling

The validator (`scripts/validate.mjs`) checks:

- duplicate item IDs;
- verified items have `lastVerifiedAt` and a usable source;
- unknown items have `value: null`;
- sample and placeholder items are not public content;
- public content items are verified or carry an accepted exception with a reason;
- `business_name` is a required category;
- every required category has at least one verified public item;
- verified business name matches `research/client_profile.json`;
- readiness `ready` has no blocking items and no unverified required items.

| Situation | Required response |
| --- | --- |
| A required value is missing | Record `unknown` with `value: null`; hold publication. |
| Client supplies a value but cannot confirm it | Keep `pending_verification`; do not publish. |
| Demonstration needs sample data | Use `sample` with `demonstration_only`; never present it as real. |
| Layout needs a price before it is known | Use a visibly unfinished `placeholder`; do not invent a price. |
| A claim has no evidence | Mark `pending_verification` or remove it from public content. |
| A required item is accepted despite the risk | Record `acceptedException`, the reason, and the human approver; do not silently waive it. |

---

## 7. Stage responsibilities

- **P1 Discovery** records client statements and unknowns using the evidence model, and captures
  the facts that will later need content verification.
- **P5 UX and IA** maps content requirements to pages and uses the same five content statuses for
  required content items.
- **P7 Development and Visual QA** creates `delivery/content-integrity.json`, verifies public
  content, and refuses a `publicationReady` pass while required content is unverified.
