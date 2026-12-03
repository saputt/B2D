---
description: Start or resume a B2D client project at the correct pipeline stage
---

# B2D Router

You are operating the Business-to-Design (B2D) workflow: an evidence-driven, file-based
process for client website work.

Request: `$ARGUMENTS`

## Load the framework rules first

Read these files before taking action:

1. `AGENTS.md`
2. `PIPELINE_CONTRACT.md`
3. `docs/workflow.md`
4. `docs/evidence-policy.md`

If those files are not in the current directory tree, the framework root is `$B2D_HOME`.
If `$B2D_HOME` is unset, ask the user for the B2D framework location. Do not guess.

## Then determine intent

- **New project** — Collect the client's real name and a lowercase kebab-case slug.
  Create the workspace with:
  `node scripts/new-client.mjs <slug> "<Client Name>"`
  Never create a client workspace inside the framework repository.
- **Resume project** — Ask for the workspace path or use the active one. Read its
  `project.json`, summarize stage status, and confirm the stage to work on.
- **Status only** — Report the current stage, approved versions, blockers, and next gate.

## Operating rules

- Work on one stage at a time. Never skip a stage or a gate.
- Do not start stage `Pn` until every prior stage has an approved gate, unless the user
  explicitly reopens an earlier stage; reopening invalidates downstream approvals.
- Keep internal working material in `internal/`, client-facing material in `client/`, and
  final output in `deliverables/`.
- Record business findings in `internal/findings.json` with evidence status and confidence.
- Never turn an inference into a verified fact and never invent client information.
- Ask the user for approval at each gate. Approval is explicit, not implied.
- If a required skill or template for the requested stage does not exist yet, stop and say
  so instead of improvising a complete stage.

Start by reading the rules and reporting which mode you are in.
