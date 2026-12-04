# External Skill Integration

**Status:** Implemented for B2D P4–P7  
**Audience:** B2D operators and agents  
**Scope:** Integration of three external OpenCode skills into the B2D pipeline without replacing B2D’s business workflow or approval model.  
**Verified against:** OpenCode v2.3.0, Node.js v22.23.5, Python 3.13.5, 2026-12-03.

---

## 1. Purpose and boundary

B2D remains the workflow orchestrator. The external skills are **specialist advisors**, not stage
owners and not approval authorities.

| B2D keeps | External skills provide |
| --- | --- |
| Business discovery, research, and evidence classification | Design intelligence, visual craft, and guideline review |
| Brand interpretation and concept selection | Pattern, typography, colour, layout, and UX references |
| Stage contracts, outputs, and gates | Implementation guidance and review findings |
| Human approval and client decisions | Recommendations only |

The external skills must never:

- invent business facts, competitors, customers, proof, or claims;
- select a brand direction or design concept;
- approve a stage or gate;
- override `PIPELINE_CONTRACT.md`, `AGENTS.md`, or an explicit client decision;
- replace browser-based functional testing or screenshot inspection.

---

## 2. Runtime verification

All three skills were verified through the running OpenCode API and the filesystem before
integration.

| Skill | Discovered ID | Verified SKILL.md | Primary assets |
| --- | --- | --- | --- |
| UI/UX Pro Max | `ui-ux-pro-max` | `~/.agents/skills/ui-ux-pro-max/SKILL.md` | `scripts/search.py`, `references/quick-reference.md`, `references/pro-rules.md`, `data/` |
| Frontend Design | `frontend-design` | `~/.agents/skills/frontend-design/SKILL.md` | `LICENSE.txt` |
| Web Design Guidelines | `web-design-guidelines` | `~/.agents/skills/web-design-guidelines/SKILL.md` | `references/command.md` (pinned snapshot) |

Verified discovery command:

```bash
opencode api get '/api/skill?location%5Bdirectory%5D=%2Ftmp' \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);for(const x of j.data.filter(x=>["ui-ux-pro-max","frontend-design","web-design-guidelines"].includes(x.id)).sort((a,b)=>a.id.localeCompare(b.id)))console.log(x.id+"\t"+x.path)})'
```

Observed result:

```text
frontend-design        /home/sauki/.agents/skills/frontend-design/SKILL.md
ui-ux-pro-max          /home/sauki/.agents/skills/ui-ux-pro-max/SKILL.md
web-design-guidelines  /home/sauki/.agents/skills/web-design-guidelines/SKILL.md
```

**Path rule:** never hardcode the absolute paths above into project artifacts. Resolve the skill
directory from the `skill` tool result or from the OpenCode skill resource. If the path is not
available, fall back to `$B2D_EXTERNAL_SKILLS_ROOT/<skill-id>/`, where
`B2D_EXTERNAL_SKILLS_ROOT` defaults to `~/.agents/skills`. If the skill still cannot be found,
follow the failure protocol in §8.

---

## 3. Registry

### 3.1 `ui-ux-pro-max`

| Field | Value |
| --- | --- |
| **Skill ID** | `ui-ux-pro-max` |
| **Location** | Resolved from OpenCode discovery; default `~/.agents/skills/ui-ux-pro-max/` |
| **Responsibility** | Searchable UI/UX design intelligence: product patterns, styles, palettes, font pairings, UX guidelines, landing structure, icons, charts, motion presets, and stack-specific implementation guidance. |
| **Required inputs** | Approved business context and audience; selected art direction; product type; detected stack (or explicit “unknown”); constraints; one dominant query intent. |
| **Expected outputs** | Ranked recommendations with source identity and category; design-system candidate (pattern, style, colours, typography, effects, anti-patterns); optional DTCG/CSS token candidates; UX guideline references. |
| **Applicable stages** | P4 Art Direction, P5 UX Architecture, P6 Design System. Not P0–P3. |
| **Invocation** | Load the skill with the `skill` tool, then run its search tool. See §5.1. |
| **Fallback** | Use the approved-art-direction and design-system rules already in B2D; record “ui-ux-pro-max unavailable” and lower confidence. Never fabricate search results or claim a database match. |

**Actual capabilities (from the installed skill):**

- `--design-system` for coherent product-wide direction, optionally with `--variance`,
  `--motion`, and `--density` dials;
- `--domain` searches for `style`, `color`, `typography`, `google-fonts`, `product`, `ux`,
  `landing`, `icons`, `chart`, `gsap`, `react`, and `web`;
- `--stack` guidance for React, Next.js, Vue, Svelte, Astro, Nuxt, Angular, Laravel, SwiftUI,
  React Native, Flutter, Jetpack Compose, HTML/Tailwind, shadcn, Three.js, JavaFX, WPF, WinUI,
  Avalonia, Uno, UWP, and PySide6 QSS;
- `--tokens dtcg` or `--tokens css` to export token candidates;
- `--persist` to write `MASTER.md` and optional page overrides under a project root;
- `--json` for machine-readable results.

**Boundaries:** results are recommendations. Do not use `--force`, do not overwrite an existing
`MASTER.md`, and do not persist generated files into `design/`, `deliverables/`, or `client/`
without curation and approval. If persisting for working purposes, write under
`internal/stages/<stage>/v<N>/external/` and cite what was used.

### 3.2 `frontend-design`

| Field | Value |
| --- | --- |
| **Skill ID** | `frontend-design` |
| **Location** | Resolved from OpenCode discovery; default `~/.agents/skills/frontend-design/` |
| **Responsibility** | Distinctive, intentional visual design and implementation guidance: composition, typography execution, layout, imagery, motion restraint, copy in UI, and avoidance of generic generated-interface defaults. |
| **Required inputs** | Approved business context; selected art direction; approved P5 structure; approved P6 design system; target stack and repository conventions; content and asset status; explicit non-goals. |
| **Expected outputs** | A compact visual implementation plan (colour, type, layout, principles), a critique of the proposed design against the brief, and specific implementation guidance or revisions. |
| **Applicable stages** | P6 Design System implementation guidance, P7 Development and visual refinement. |
| **Invocation** | Load the skill with the `skill` tool and provide the context bundle in §4. See §5.2. |
| **Fallback** | Proceed from the approved P6 specifications and the P7 visual QA checklist; record “frontend-design unavailable” and do not claim its review occurred. |

**Boundaries:** `frontend-design` must not introduce a new visual direction. It works inside the
approved concept. Any proposed change to approved design or content is a change request, not an
automatic edit.

### 3.3 `web-design-guidelines`

| Field | Value |
| --- | --- |
| **Skill ID** | `web-design-guidelines` |
| **Location** | Resolved from OpenCode discovery; default `~/.agents/skills/web-design-guidelines/` |
| **Responsibility** | Review UI code against the bundled Web Interface Guidelines snapshot and report terse `file:line` findings. |
| **Required inputs** | File paths or glob patterns for the implemented site; the review scope; the approved accessibility and interaction requirements. |
| **Expected outputs** | Findings in the skill’s `file:line` format, covering accessibility, interaction, responsive behavior, semantics, consistency, and applicable guidelines. |
| **Applicable stages** | P7 Visual QA, functional and accessibility review. |
| **Invocation** | Load the skill, read its bundled `references/command.md` before the review, then provide the file list. See §5.3. |
| **Fallback** | Use the P7 manual accessibility and semantics checklist; record “web-design-guidelines unavailable” and do not claim guideline compliance. |

**Boundaries:** this skill reviews code. It does **not** replace:

- browser-based functional testing;
- rendered screenshot inspection at 390/768/1440;
- performance measurement;
- human judgement of visual quality.

It is a code-level guideline review, used alongside those controls.

---

## 4. Standard context bundle

Before invoking any external skill, assemble a compact bundle from approved artifacts. Never
include secrets, credentials, raw personal data, or unapproved internal notes.

```text
Business: <name, category, location>
Primary objective: <approved P1 objective>
Primary conversion: <approved P1 conversion>
Audience: <approved P1/P2 audience>
Evidence: <R-### findings relevant to the task, with status>
Brand: <approved P3 essence, personality, positioning, constraints>
Selected concept: <P4 concept ID, name, visual thesis, risks>
UX structure: <P5 page IDs, page purposes, primary journey, conversion points>
Design system: <P6 tokens, type, colour, layout, components, interactions>
Stack: <detected framework and versions, or “unknown”>
Content status: <verified/pending_verification/sample/placeholder/unknown>
Constraints: <accessibility target, performance target, licensing, scope>
Task: <one dominant intent for this invocation>
Out of scope: <what the skill must not change>
```

The bundle is input context, not a new source of truth. Approved B2D artifacts win if the external
skill suggests something different.

---

## 5. Invocation patterns

### 5.1 `ui-ux-pro-max`

1. Load the skill with the `skill` tool using the exact ID `ui-ux-pro-max`.
2. Resolve `<SKILL_DIR>` from the skill result; if unavailable, use
   `${B2D_EXTERNAL_SKILLS_ROOT:-$HOME/.agents/skills}/ui-ux-pro-max`.
3. Use the smallest query mode that fits:
   - system-wide direction: `--design-system`;
   - focused concern: one `--domain`;
   - known stack: `--stack`.
4. Run from the project root so relative output stays inside the project, or use an absolute
   internal output directory.

```bash
# P4 example: explore a visual territory
python3 "<SKILL_DIR>/scripts/search.py" \
  "cafe local neighborhood calm work-friendly" --domain style -n 5

# P5 example: navigation and conversion patterns
python3 "<SKILL_DIR>/scripts/search.py" \
  "cafe mobile menu location conversion" --domain landing

# P6 example: design system candidate and tokens
python3 "<SKILL_DIR>/scripts/search.py" \
  "cafe neighborhood warm editorial" --design-system \
  --tokens dtcg -p "<Project Name>" --output-dir "<project-root>/internal/stages/P6-design-system/v<N>/external"
```

Use `--json` when the output will be summarised into a B2D artifact. Do not copy unverified output
into an approved file. Record the query, the result identity, and what was accepted or rejected.

If the search returns no useful result: retry once with a narrower query or explicit domain/stack.
If it still fails, say “no verified match” and label general guidance as a fallback. Do not present
a zero-result search as data.

### 5.2 `frontend-design`

1. Load the skill with the `skill` tool using the exact ID `frontend-design`.
2. Provide the context bundle and the specific task:
   - P6: “Review this design system for distinctive visual implementation and propose a compact
     plan; do not change the approved direction.”
   - P7: “Implement/refine the approved pages with this visual plan; critique the result against
     the brief and the approved system.”
3. Ask for a **plan first**, then implementation guidance, then a **self-critique**.
4. Compare the result against the approved P6 specifications and the P4 concept. Reject any
   unapproved direction change.

### 5.3 `web-design-guidelines`

1. Load the skill with the `skill` tool using the exact ID `web-design-guidelines`.
2. Read its bundled `references/command.md` before the review. Do not fetch rules from the network.
3. Provide the file paths or glob patterns to review.
4. Capture the `file:line` findings.
5. Verify each finding against the actual code and the approved requirements before recording it
   in the QA report.

```text
Review scope: <paths/patterns>
Approved requirements: <accessibility, interaction, responsive, semantic>
Output: file:line findings only
```

If no files are available, ask for the target paths. If the site is not implemented, record the
review as `not_applicable`, not as passed.

---

## 6. Stage integration matrix

| Stage | External skill | Why | Required when | Output reviewed by |
| --- | --- | --- | --- | --- |
| P4 Art Direction | `ui-ux-pro-max` | Explore genuinely different style, palette, typography, and pattern territories without inventing references. | Recommended when available; optional. | Freelancer; client selects direction. |
| P5 UX Architecture | `ui-ux-pro-max` | Check navigation, landing structure, forms, and UX patterns against a local knowledge base. | Recommended when available; optional. | Freelancer; client approves IA. |
| P6 Design System | `ui-ux-pro-max` | Candidate palettes, type pairings, spacing, tokens, and component patterns. | Recommended when available; optional. | Freelancer; client approves system. |
| P6 Design System | `frontend-design` | Critique the system for distinctive, non-templated visual implementation. | Recommended when available; optional. | Freelancer; client approves system. |
| P7 Development | `frontend-design` | Visual composition, typography execution, responsive layout, image presentation, and self-critique. | Recommended when available; optional. | Freelancer. |
| P7 Visual QA | `web-design-guidelines` | Code-level review for guideline, accessibility, interaction, and semantic compliance. | Required when available; otherwise use manual checklist and record the limitation. | Freelancer; human accepts delivery. |

**Do not invoke every external skill at every stage.** P0–P3 do not use these skills. P4–P6 use
`ui-ux-pro-max` only for a specific decision. P7 may use both `frontend-design` and
`web-design-guidelines`, but they serve different purposes: implementation craft versus code
review.

---

## 7. Evaluating external output

Every external result must pass this review before it influences a B2D artifact:

1. **Evidence fit** — does it follow the approved business evidence and brand interpretation?
2. **Direction fit** — does it stay inside the selected P4 concept?
3. **Structure fit** — does it respect the approved P5 sitemap, page purposes, and journeys?
4. **Specification fit** — does it match the approved P6 tokens, components, and accessibility rules?
5. **Stack fit** — is it implementable in the detected stack without unnecessary dependencies?
6. **Asset reality** — does it depend on images, fonts, or content the client has not supplied or
   licensed?
7. **Accessibility** — does it preserve contrast, focus, keyboard access, labels, and reduced motion?
8. **Originality and licensing** — is it a pattern recommendation rather than copied protected work?
9. **Honesty** — is the recommendation labelled as a recommendation, not a verified fact?

If any answer is “no”, reject the recommendation or convert it into an explicit open issue.

---

## 8. Failure handling

### 8.1 Skill not found or cannot be loaded

1. Report the exact missing skill ID and the stage.
2. Do not pretend the skill was executed.
3. Check the discovery command in §2 and the fallback path.
4. Continue only if the stage can proceed without it.
5. Record the limitation in:
   - the stage record `external-skills.md`;
   - the gate `openIssues` when it affects confidence or completeness;
   - the QA report `knownLimitations` when it affects P7.
6. Use the internal fallback:
   - P4: proceed from approved brand evidence and B2D art-direction rules.
   - P5: proceed from approved business goals and B2D UX rules.
   - P6: proceed from the approved P4/P5 outputs and B2D design-system rules.
   - P7: use the P7 manual checklist; do not claim guideline compliance.

### 8.2 Skill loads but its tool or data is unavailable

Examples: Python is missing for `ui-ux-pro-max`; `references/command.md` is missing for
`web-design-guidelines`.

Treat this as skill-unavailable. Record the concrete cause. Do not substitute invented data.

### 8.3 Skill output is off-topic, empty, or contradicts approved artifacts

- Retry once with a narrower query or clearer context.
- If it still conflicts, reject it and record why.
- Approved B2D artifacts and human decisions always win.
- Never let an external recommendation silently change a gate, direction, page, or token.

### 8.4 Skill output suggests an unapproved change

Treat it as a change request:

- record the proposal;
- identify the affected approved stage;
- stop for human approval if it changes business interpretation, brand direction, concept
  selection, UX structure, design system, or delivery scope.

---

## 9. Human approval boundary

External skill output is **advice**. It never changes a gate, selects a concept, approves a design,
or authorizes delivery.

| Decision | Authority |
| --- | --- |
| Business facts and evidence status | Client + B2D evidence policy |
| Brand interpretation | Human approval gate (P3) |
| Art-direction concept selection | Human/client decision (P4) |
| Sitemap and UX scope | Human approval gate (P5) |
| Design system | Human approval gate (P6) |
| Implementation and launch | Human approval gate (P7) |

Any external recommendation that would alter an approved decision must be recorded as a change
request and routed back to the relevant gate.

---

## 10. Traceability records

When an external skill is used, create `external-skills.md` in the stage directory:

```markdown
# External Skill Support — <Stage> v<N>

## Skill used
- ID:
- Resolved path:
- Invocation date:
- Query / task:

## Context provided
- Approved artifacts:
- Evidence IDs:
- Constraints:

## Result summary
- What the skill recommended:
- What was accepted:
- What was rejected and why:

## Evaluation
- Evidence fit:
- Direction fit:
- Structure fit:
- Specification fit:
- Stack fit:
- Accessibility:
- Licensing:

## Limitations
- Unavailable capabilities:
- Effect on confidence:
- Gate/open-issue reference:
```

If a skill was not used, record the reason in the same file or in the gate notes. Do not create a
record that implies execution when none occurred.

---

## 11. Verification through OpenCode

### 11.1 Discoverability

```bash
opencode api get '/api/skill?location%5Bdirectory%5D=%2Ftmp'
```

Expected IDs include `ui-ux-pro-max`, `frontend-design`, and `web-design-guidelines` alongside the
nine `b2d-*` skills.

### 11.2 Resolved paths

```bash
opencode api get '/api/skill?location%5Bdirectory%5D=%2Ftmp' \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);for(const x of j.data.filter(x=>x.id.includes("ui-ux")||x.id.includes("frontend-design")||x.id.includes("web-design-guidelines")))console.log(x.id+"\t"+x.path)})'
```

### 11.3 Tool availability

```bash
python3 ~/.agents/skills/ui-ux-pro-max/scripts/search.py --help
test -f ~/.agents/skills/web-design-guidelines/references/command.md
test -f ~/.agents/skills/frontend-design/SKILL.md
```

### 11.4 Framework checks

```bash
node scripts/validate.mjs --schemas
npm test
```

External skills are not required for schema validation. Their absence must produce a recorded
limitation, not a schema failure.

---

## 12. Known limitations

- External skills are installed outside the B2D repository. Global installation does not vendor
  them, and a different machine may not have them.
- `ui-ux-pro-max` requires Python 3 and its local data. A missing Python installation disables the
  search tool even if the skill loads.
- `web-design-guidelines` reviews code, not rendered pages. It cannot detect visual defects that
  only appear in a browser.
- `frontend-design` is guidance, not an executable validator. Its critique must be evaluated by a
  human.
- External skill versions can change independently of B2D. Record the observed path and date when
  a review materially affects a stage.
- B2D does not automatically validate external output. The stage skill and human review remain the
  control.

---

## 13. Change control

When an external skill is upgraded or replaced:

1. Re-run the discovery checks in §11.
2. Re-read its actual SKILL.md and bundled references.
3. Update this registry if its capabilities, invocation, or fallback change.
4. Update the affected internal skill sections.
5. Add a regression note to the relevant stage record.
6. Do not change B2D’s approval semantics to accommodate an external skill.
