#!/usr/bin/env node
import path from "node:path";
import process from "node:process";
import { inspectProject } from "./lib/project-status.mjs";

function usage() {
  console.error(`Usage:
  node scripts/project-status.mjs [workspace] [--json] [--strict]

Displays current stage, approval status, incomplete stages, and missing required artifacts.
With no workspace, uses the current directory.

Options:
  --json    Print machine-readable status
  --strict  Exit non-zero when a stage is incomplete or an artifact is missing
  -h, --help`);
}

function parseArgs(argv) {
  const args = { workspace: null, json: false, strict: false };
  for (const value of argv) {
    if (value === "--json") args.json = true;
    else if (value === "--strict") args.strict = true;
    else if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    } else if (value.startsWith("--")) {
      throw new Error(`Unknown option: ${value}`);
    } else if (args.workspace) {
      throw new Error("Only one workspace path may be supplied.");
    } else {
      args.workspace = value;
    }
  }
  return args;
}

function formatStatus(status) {
  return status.padEnd(12, " ");
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    usage();
    process.exit(1);
  }

  const workspace = path.resolve(args.workspace ?? process.cwd());
  let status;
  try {
    status = await inspectProject(workspace);
  } catch (error) {
    console.error(`Cannot read project status: ${error.message}`);
    process.exit(1);
  }

  if (args.json) {
    console.log(JSON.stringify(status, null, 2));
  } else {
    console.log(`Project: ${status.clientName} (${status.projectId})`);
    console.log(`Workspace: ${status.workspace}`);
    console.log(`Current stage: ${status.currentStage ?? "none"}`);
    console.log("");

    for (const stage of status.stages) {
      const approval =
        stage.approvedVersion > 0 ? `approved v${stage.approvedVersion}` : "not approved";
      console.log(
        `${stage.id}  ${formatStatus(stage.status)} current v${stage.currentVersion}  ${approval}`
      );
      for (const item of stage.missing) {
        console.log(`    missing: ${item}`);
      }
    }

    console.log("");
    console.log(
      `Incomplete stages: ${
        status.incompleteStages.length > 0
          ? status.incompleteStages.map((stage) => stage.id).join(", ")
          : "none"
      }`
    );
    console.log(`Missing required artifacts: ${status.missingArtifacts.length}`);
    for (const item of status.missingArtifacts) {
      console.log(`  - ${item.stage}: ${item.path}`);
    }
  }

  if (args.strict && !status.complete) process.exit(1);
}

main();
