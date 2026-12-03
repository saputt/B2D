---
description: Business-to-Design entry point for new or existing client projects
---

# B2D entry point

Before doing anything else, load the **`b2d-orchestrator`** skill with the skill tool.

If the skill cannot be loaded, read
`~/Developer/business-to-design/skills/b2d-orchestrator/SKILL.md` and follow it exactly.
If that file is unavailable, stop and report that the B2D framework cannot be located.

Treat the following as the requested operation:

`$ARGUMENTS`

If no arguments were supplied, use the orchestrator's no-argument behavior: detect whether the
session is already associated with a B2D project, offer to continue it, or begin new-project
onboarding.

Canonical paths:

- Framework: `~/Developer/business-to-design` (or `$B2D_HOME`)
- Projects: `~/Developer/business-to-design/projects` (or `$B2D_PROJECTS_ROOT`)
- Contract: `~/Developer/business-to-design/PIPELINE_CONTRACT.md`

Rules for this entry point:

- Do not implement the workflow in this command. Delegate to the orchestrator skill and the
  pipeline contract.
- Do not assume the current working directory is a B2D project.
- Ask one question at a time; accept incomplete answers and uploaded attachments.
- Never ask the user to write or edit JSON.
- Never skip a stage or a human approval gate.
- Never invent client information.
- Report the resolved operation and project before proceeding.
