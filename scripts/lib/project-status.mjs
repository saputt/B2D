#!/usr/bin/env node
import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathExists, readJson, STAGE_IDS, STAGE_NAMES } from "./workspace.mjs";

export const REQUIRED_STAGE_ARTIFACTS = {
  P0: ["inputs/client-brief.md", "research/client_profile.json", "inputs/asset-inventory.json"],
  P1: ["research/business_profile.json", "research/discovery-report.md"],
  P2: ["research/business_analysis.json", "research/research-report.md"],
  P3: ["strategy/brand_interpretation.json", "strategy/brand-strategy.md"],
  P4: ["design/art-direction.json", "design/art-direction-proposal.md"],
  P5: [
    "experience/sitemap.json",
    "experience/user-flows.json",
    "experience/page-structure.json",
    "experience/content-requirements.json",
    "experience/ux-proposal.md"
  ],
  P6: [
    "design/design-tokens.json",
    "design/typography.json",
    "design/color-palette.json",
    "design/layout-spec.json",
    "design/components.json",
    "design/interaction-spec.json",
    "design/asset-direction.md"
  ],
  P7: [
    "delivery/qa-report.json",
    "delivery/qa-report.md",
    "delivery/handover-report.md",
    "delivery/content-integrity.json",
    "deliverables/website"
  ]
};

async function latestStageVersion(workspace, stage) {
  const stageDir = path.join(workspace, "internal", "stages", STAGE_NAMES[stage]);
  if (!(await pathExists(stageDir))) return 0;
  const entries = await readdir(stageDir, { withFileTypes: true });
  let latest = 0;
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const match = /^v(\d+)$/.exec(entry.name);
    if (match) latest = Math.max(latest, Number(match[1]));
  }
  return latest;
}

export async function inspectProject(workspace) {
  const projectFile = path.join(workspace, "project.json");
  if (!(await pathExists(projectFile))) {
    throw new Error(`Missing project.json in ${workspace}`);
  }

  let project;
  try {
    project = await readJson(projectFile);
  } catch (error) {
    throw new Error(`Invalid project.json: ${error.message}`);
  }
  if (!project.stages || typeof project.stages !== "object") {
    throw new Error("Invalid project.json: missing stages object");
  }
  for (const stageId of STAGE_IDS) {
    if (!project.stages[stageId]) {
      throw new Error(`Invalid project.json: missing ${stageId} stage state`);
    }
  }

  const missingArtifacts = [];
  const stageResults = [];

  for (const stageId of STAGE_IDS) {
    const state = project.stages[stageId];
    const latestVersion = await latestStageVersion(workspace, stageId);
    const version = Math.max(
      Number(state.currentVersion ?? 0),
      Number(state.approvedVersion ?? 0),
      latestVersion
    );
    const stageMissing = [];

    if (state.status !== "not_started" || version > 0) {
      if (version === 0) {
        stageMissing.push("no stage version directory");
      } else {
        const gateRelative = `internal/stages/${STAGE_NAMES[stageId]}/v${version}/gate.json`;
        const gatePath = path.join(workspace, gateRelative);
        if (!(await pathExists(gatePath))) {
          stageMissing.push(gateRelative);
        } else {
          try {
            const gate = await readJson(gatePath);
            for (const output of gate.outputs ?? []) {
              if (!output?.path) continue;
              if (!(await pathExists(path.join(workspace, output.path)))) {
                stageMissing.push(output.path);
              }
            }
          } catch (error) {
            stageMissing.push(`${gateRelative} (invalid JSON: ${error.message})`);
          }
        }
      }

      for (const relativePath of REQUIRED_STAGE_ARTIFACTS[stageId]) {
        if (!(await pathExists(path.join(workspace, relativePath)))) {
          stageMissing.push(relativePath);
        }
      }
    }

    const uniqueMissing = [...new Set(stageMissing)];
    missingArtifacts.push(
      ...uniqueMissing.map((relativePath) => ({ stage: stageId, path: relativePath }))
    );
    stageResults.push({
      id: stageId,
      status: state.status,
      currentVersion: Number(state.currentVersion ?? 0),
      approvedVersion: Number(state.approvedVersion ?? 0),
      latestVersion,
      missing: uniqueMissing
    });
  }

  const incompleteStages = stageResults.filter((stage) => stage.status !== "approved");
  const approvedStages = stageResults.filter((stage) => stage.status === "approved");

  return {
    workspace,
    projectId: project.projectId,
    clientName: project.clientName,
    currentStage: project.currentStage,
    stages: stageResults,
    incompleteStages,
    approvedStages,
    missingArtifacts,
    complete: incompleteStages.length === 0 && missingArtifacts.length === 0
  };
}
