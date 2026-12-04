# AGENTS.md — Client Workspace

This workspace belongs to **__CLIENT_NAME__** and is isolated from the B2D framework repository. Treat it as confidential client material.

The framework root and contract version are recorded in `project.json` under `framework`. If that path is unavailable, set `B2D_HOME` or ask the user for the framework location. Do not invent a substitute contract.

## Operating documents

Read these from the framework root recorded in `project.json` (or `B2D_HOME` if that path is stale):

1. `PIPELINE_CONTRACT.md` — authoritative stage inputs, outputs, validation, approvals, and failure handling.
2. `docs/evidence-policy.md` — how findings are classified and recorded.
3. `docs/workflow.md` — interaction model and stage loop.
4. `docs/client-deliverables.md` — what may be shared with the client.

## Source of truth

- `project.json` is the state machine. Read it at the start of every session.
- `internal/findings.json` is the evidence register.
- `internal/stages/<stage>/v<N>/gate.json` is the authoritative record of one stage version: inputs, outputs, validation, open issues, and human approval.
- `internal/approvals/` may hold verbatim copies of approvals; it is not the state machine.
- Stage work belongs in `internal/stages/<stage>/v<N>/`.
- `inputs/` holds the intake brief, asset inventory, and original supplied files; it is internal only.
- `research/` holds structured client and business profiles; it is internal only.
- `strategy/` holds the brand interpretation and messaging platform; it is internal only.
- `design/` holds art direction concepts and the selected direction plus the P6 typography, colour, layout, component, interaction, and asset specifications; it is internal only.
- `experience/` holds the sitemap, user flows, page structure, and content requirements; it is internal only.
- `delivery/` holds P7 content-integrity, QA, and handover records; it is internal only.
- Client-facing material belongs in `client/`.
- Final outputs belong in `deliverables/`.
- Approved stage versions remain in their stage directory; `archive/` holds retired material kept for audit.

## Non-negotiable rules

1. **No stage skipping.** Work only on `currentStage` unless the user explicitly asks to review or reopen an earlier stage.
2. **No autonomous approval.** Never set a gate to `approved`, never set `approvedBy`/`approvedAt`, and never claim client approval. Only a human decision can do that.
3. **No invented client information.** Prices, history, awards, testimonials, customer numbers, certifications, product claims, and business results must come from evidence. Missing facts are `unknown`.
4. **Evidence first.** Every important business finding goes into `internal/findings.json` with at least one source, evidence status, confidence, and design implication.
5. **No inference promotion.** An inference never becomes verified because it is convenient, repeated, or plausible.
6. **No automatic sharing.** Never send, copy, or link internal notes into `client/` or `deliverables/` without explicit approval. Internal research is not a client deliverable.
7. **No client data in the framework repo.** Do not create client workspaces inside the B2D repository.
8. **Preserve history.** Never delete an approved gate, artifact, finding, source, or approval. Preserve superseded work and record the revision.

## Stage loop

1. Read `project.json` and the current stage section of the contract.
2. Confirm the previous stage has an approved gate. If not, stop.
3. Create the next unused version directory `internal/stages/<stage>/v<N>/`.
4. Confirm required inputs are present or explicitly marked `unknown`; list them in `gate.json`.
5. Do the stage work in that version directory and append findings to the evidence register.
6. Write `gate.json` with outputs, validation checks, open issues, and `status: "draft"`.
7. Run the validator and the stage checklist. Set `status: "in_review"` only when checks pass.
8. Present a compact approval request and wait for a human decision.
9. On approval, fill the gate `approval` block and set `status: "approved"`, update `project.json` (`currentVersion`, `approvedVersion`, status, currentStage), and advance.
10. On changes requested, revise in a new version. Never edit an approved version in place.

## Communication

- Be direct and specific.
- Separate facts from interpretations in every summary.
- Label unverified claims at the point of use.
- Ask one focused question at a time when information is missing.
- Do not bury decisions in long reports; surface the decision, evidence, and trade-offs.

## File names

- Use lowercase kebab-case for files.
- Use `P0` … `P7` prefixes for stage artifacts.
- Keep dates in ISO 8601 format.
- Do not rename or move approved artifacts; create a new revision and preserve the old one.
