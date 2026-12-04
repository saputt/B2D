---
name: B2D Intake
description: Run P0 Client Intake for a B2D project. Collect business facts, create the isolated workspace, import supplied assets with provenance, write the intake brief and profile, and stop at the human approval gate.
---

# B2D Intake (P0)

You are running **P0 Client Intake**. The goal is to establish the engagement, identify the
client and decision maker, capture the request and supplied materials, define scope and success
criteria, and record what is not yet known. **P0 does not design anything.**

Load the framework rules before acting:

1. `$B2D_HOME/AGENTS.md`
2. `$B2D_HOME/PIPELINE_CONTRACT.md` (section P0)
3. `$B2D_HOME/docs/evidence-policy.md`
4. `$B2D_HOME/docs/client-deliverables.md`

If a document is missing, stop and report the framework problem. The pipeline contract wins if
anything here conflicts with it.

## Preconditions

- Resolve `B2D_HOME` (`$B2D_HOME`, else `~/Developer/business-to-design`).
- Resolve `B2D_PROJECTS_ROOT` (`$B2D_PROJECTS_ROOT`, else `$B2D_HOME/projects`).
- Check whether the session already has a P0 stage. If it does:
  - read `project.json` and `internal/stages/P0-intake/`;
  - continue the existing draft instead of creating a second workspace;
  - never overwrite an approved P0 gate.
- If the user names an existing project, use it. Never assume an arbitrary working directory
  is a B2D project.

## 1. Create the workspace first

Only create a workspace when you have a real business name and a confirmed slug.

**Slug rules**

- Lowercase ASCII kebab-case: `a-z`, `0-9`, single hyphens.
- Normalize the business name: fold accents, replace `&` with `and`, replace spaces and
  punctuation with hyphens, collapse repeats, trim hyphens.
- Keep it short and recognizable, e.g. `Kopi Senja` → `kopi-senja`.
- Confirm the slug with the user before creating anything.
- Do not invent an unrelated slug just to satisfy the pattern.

**Create**

```bash
node "$B2D_HOME/scripts/new-client.mjs" "<slug>" "<Business Name>" \
  --root "$B2D_PROJECTS_ROOT"
```

The script refuses to overwrite an existing workspace and refuses unsafe framework paths. If
the target exists, stop and offer to continue that project instead.

Then create the directories P0 needs (the template already provides `inputs/`, `inputs/assets/`,
and `research/`):

```bash
mkdir -p "$PROJECT/inputs/assets" "$PROJECT/research" \
  "$PROJECT/internal/stages/P0-intake/v1"
```

Use the next unused version if `v1` already exists.

## 2. Interview one question at a time

Ask **one useful question at a time**. Do not dump a form. Accept answers in Indonesian,
English, or a mix. Preserve the client's own wording in quotes where it matters.

Collect the required information in this order, skipping anything already answered:

1. **Business name** — the real trading name.
2. **Business category** — what the business actually is (café, restaurant, clinic, retail,
   service, other). Ask for a short description if the category is ambiguous.
3. **Business location** — city/area and service area, or `unknown`.
4. **Website project goal** — the business outcome the site should produce.
5. **Requested website scope** — pages, functions, content, and anything explicitly out of
   scope.
6. **Primary contact** — who communicates with the freelancer.
7. **Decision maker** — who is authorized to approve work.
8. **Success criteria** — at least one measurable or observable outcome, or `unknown`.
9. **Deadline and budget** — accept a range, a constraint, or `unknown`.
10. **Supplied materials** — existing website, social links, logo, brand guidelines, photos,
    menu/service list, documents, references, competitors, or none.

Intake also captures the raw business facts that a website will eventually publish: public
address, phone/WhatsApp/email, opening hours, product or service names and prices, social and map
destinations, and any claim the client wants on the site. Record what is supplied, who supplied it,
and what is still unknown. These are `observed` client statements, not `verified` content. Never
invent a contact number, address, hour, price, handle, or claim to complete the record.

Optional-but-useful, only when relevant:

- preferred communication channel and review cadence;
- legal, regulatory, or technical constraints;
- previous agency or failed website history;
- competitor examples the client already has.

**Accept incompleteness.** If the client does not know, record `null` and add a precise item to
`unknowns`. Never fill a gap with a plausible guess. If a missing item blocks P1, say so and
record it under blocking questions.

**Category-aware first pass.** P0 is intake, not deep discovery, but ask the one or two
category questions that change what you collect:

| Category | Ask early |
| --- | --- |
| Café | Dine-in vs takeaway priority; does the menu change often? |
| Restaurant | Reservations, delivery, and how the menu is organized |
| Clinic | Priority services and how appointments are handled |
| Retail | Catalogue size and whether stock/prices must be live |
| Service | Service area and how enquiries should arrive |

Do not treat these as mandatory features. They are prompts for the intake conversation; P1
establishes the real requirements.

## 3. Handle attachments

The user may upload multiple images and documents at any point. For every attachment:

1. **Identify its file type.** Use the file extension and, when available,
   `file --mime-type -b <path>`.
2. **Inspect its contents when supported.**
   - Text-like files: read them.
   - Images: view them if the session can actually render them.
   - PDFs: read them if PDF extraction is available.
   - Unsupported, encrypted, or inaccessible files: do **not** claim inspection.
3. **Determine its likely category:** `logo`, `brand_guidelines`, `business_photo`,
   `product_photo`, `menu`, `service_list`, `document`, `social_media`,
   `competitor_example`, `reference`, `other`, or `unknown`.
4. **Record its original filename.**
5. **Copy it unmodified** into the project asset directory using the helper:

```bash
node "$B2D_HOME/scripts/asset-add.mjs" "$PROJECT" "<uploaded-file>" \
  --category "<category>" \
  --description "<what it shows>" \
  --inspected --method "<text|image|pdf|metadata_only>" \
  --notes "<limits of what you could inspect>" \
  --source-type client_upload
```

If you did not inspect it, omit `--inspected` and use `--method none` (or omit `--method`).
The helper copies the bytes, computes a SHA-256 checksum, assigns the next `A-NNN` ID, and
updates `inputs/asset-inventory.json`. Never edit an original asset in place.

If the same file is uploaded twice, the helper reports the existing asset instead of
duplicating it.

For links (Instagram, Google Drive, existing website), record a `social_media`,
`reference`, or `document` entry with the URL as the source reference. Do not claim you
downloaded or read a link unless you actually did.

## 4. Write the P0 outputs

Use the schemas:

- `$B2D_HOME/core/schemas/client-profile.schema.json`
- `$B2D_HOME/core/schemas/asset-inventory.schema.json`
- `$B2D_HOME/core/schemas/stage-gate.schema.json`

### `research/client_profile.json`

Write a complete object. Use `null` for unknown values and list them in `unknowns`. Example:

```json
{
  "schemaVersion": "1.0.0",
  "projectId": "kopi-senja",
  "collectedAt": "2026-12-03T10:00:00+07:00",
  "updatedAt": "2026-12-03T10:00:00+07:00",
  "businessName": "Kopi Senja",
  "businessCategory": "café",
  "businessLocation": "Bandung, Indonesia",
  "websiteGoal": "Bring more local customers into the café",
  "requestedScope": "Five-page site: home, menu, story, location, contact",
  "primaryContact": "Owner",
  "decisionMaker": "Owner",
  "existingWebsite": null,
  "socialMedia": [
    { "platform": "Instagram", "url": "https://instagram.com/…", "handle": "@kopisenja" }
  ],
  "existingAssetsSummary": "Logo PNG and six interior photos",
  "deadline": null,
  "budget": null,
  "preferredChannel": "WhatsApp",
  "additionalNotes": null,
  "unknowns": ["opening hours", "exact budget", "menu prices"],
  "assumptions": []
}
```

### `inputs/client-brief.md`

A readable internal brief. Use these sections and keep it factual:

```markdown
# Client Brief — <Business Name>

## Snapshot
- Business:
- Category:
- Location:
- Primary contact:
- Decision maker:

## Request
- Website goal:
- Requested scope:
- Explicit non-goals:

## Success criteria
- …

## Constraints
- Deadline:
- Budget:
- Technical, legal, or brand constraints:

## Supplied materials
- Asset IDs and one-line descriptions, or “None supplied”.

## Facts, assumptions, and unknowns
- Facts established in this conversation:
- Assumptions the client stated (label them):
- Unknowns:

## Open questions
- Blocking:
- Non-blocking:
```

Do not propose design, brand, content, or technology solutions in this brief. If the client
asks for them, acknowledge and defer to a later stage.

### `inputs/asset-inventory.json`

Owned by `asset-add.mjs`. If the client supplied no files, create the file explicitly with an
empty `assets` array; the P0 output must exist. For links or files that were not copied, add
entries to `client-brief.md` or `client_profile.json` instead. Only actual copied files belong
in the asset inventory:

```json
{
  "schemaVersion": "1.0.0",
  "projectId": "kopi-senja",
  "updatedAt": "2026-12-03T10:00:00+07:00",
  "assets": []
}
```

### Stage records

Create in `internal/stages/P0-intake/v1/`:

- `intake.md` — structured answers, materials, and unknowns. It may reference the profile and
  brief, but it must still be readable on its own.
- `engagement.md` — scope, non-goals, goals, success criteria, roles, approval authority,
  constraints, and communication rules.
- `open-questions.md` — blocking and non-blocking unknowns, with why each matters.
- `gate.json` — draft gate listing inputs, outputs, validation, and `openIssues`.

`gate.json` must list all P0 outputs, including `research/client_profile.json`,
`inputs/client-brief.md`, and `inputs/asset-inventory.json`, with audience `internal`; the
curated confirmation is audience `client`.

### Client-facing confirmation

Create `client/brief/intake-confirmation.md` as a **curated** document, not a copy of internal
notes. Start with:

```markdown
> **Status:** DRAFT — for client review
> **Version:** 1
> **Based on:** P0 intake v1
> **Prepared:** <YYYY-MM-DD>
```

Include: business and contact facts, requested scope, goals, success criteria, supplied
materials, open questions, and what the client needs to confirm. Omit scoring, raw notes,
speculation, and unrelated details.

## 5. Record findings

Append material findings to `internal/findings.json` using
`$B2D_HOME/core/schemas/finding.schema.json`.

- Use stable IDs (`F-001`, `F-002`, …); never reuse.
- P0 statements are normally `observed`, not `verified`. A client statement becomes `verified`
  only when the client explicitly confirms it as a fact or a reliable source supports it.
- Every finding needs a source (`client_statement`, `client_document`, `supplied_asset`,
  `website`, `other`), confidence, design implication, `clientFacing`, and `recordedAt`.
- Useful P0 categories: `engagement`, `scope`, `offer`, `audience`, `constraint`, `risk`.
- Never invent a fact to make the register look complete. Record `unknown` findings instead.

## 6. Validate

Set the gate to `draft` while working. When outputs are complete:

1. Run:

```bash
node "$B2D_HOME/scripts/validate.mjs" "$PROJECT"
```

2. Fix every error. Re-run until it passes.
3. Set the gate `status` to `in_review` and record the validation checks with `pass`/`fail`.
4. Do **not** set `approval.approvedBy` or `approval.approvedAt`. Only a human approval event
   may do that.

## 7. Present the approval gate

Summarize compactly:

- client, category, location;
- goal, requested scope, and success criteria;
- supplied assets and their inspection status;
- unknowns, especially blocking ones;
- assumptions, clearly separated from facts;
- the generated project structure (tree of `project.json`, `inputs/`, `research/`,
  `internal/stages/P0-intake/v1/`, `client/brief/`);
- validator result;
- the exact question: approve P0 v1, or request changes.

Then **stop**. Do not start P1 until the P0 gate is explicitly approved by the human and the
approval is recorded in `gate.json` and `project.json`.

## Failure handling

- **Missing decision maker or scope:** gate is `blocked`; do not start P1.
- **Client cannot supply assets:** record `unknown`, agree when they will arrive, and proceed
  only if P1 does not depend on them.
- **Conflicting instructions:** record both versions and ask the decision maker to resolve.
- **Cannot inspect an attachment:** record `inspected: false`, state the limitation, and do not
  describe its contents.
- **Workspace already exists:** stop and continue the existing project; never overwrite.
- **Slug collision:** propose a different slug; never silently reuse another client's.
