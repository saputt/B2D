#!/usr/bin/env node
import path from "node:path";
import process from "node:process";
import { inspectProject } from "./lib/project-status.mjs";
import { listProjectDirectories } from "./lib/workspace.mjs";

function usage() {
  console.error(`Usage:
  node scripts/list-projects.mjs [--root <dir>] [--json]

Lists B2D projects and their stage status without modifying project data.

Options:
  --root <dir>  Projects root (default: B2D_PROJECTS_ROOT, B2D_CLIENTS_ROOT, or projects/)
  --json        Print machine-readable results
  -h, --help`);
}

function parseArgs(argv) {
  const args = { root: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--root") {
      args.root = argv[i + 1];
      if (!args.root) throw new Error("--root requires a path");
      i += 1;
    } else if (value === "--json") {
      args.json = true;
    } else if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    } else if (value.startsWith("--")) {
      throw new Error(`Unknown option: ${value}`);
    } else {
      throw new Error(`Unexpected argument: ${value}`);
    }
  }
  return args;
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

  let listing;
  try {
    listing = await listProjectDirectories(args.root);
  } catch (error) {
    console.error(`Cannot read projects root: ${error.message}`);
    process.exit(1);
  }

  if (!listing.exists) {
    console.error(`Projects root does not exist: ${listing.projectsRoot}`);
    process.exit(1);
  }

  const results = [];
  for (const workspace of listing.entries) {
    try {
      const status = await inspectProject(workspace);
      results.push({
        path: workspace,
        slug: path.basename(workspace),
        projectId: status.projectId,
        clientName: status.clientName,
        currentStage: status.currentStage,
        approvedStages: status.approvedStages.map((stage) => stage.id),
        incompleteStages: status.incompleteStages.map((stage) => stage.id),
        missingArtifacts: status.missingArtifacts.length,
        complete: status.complete
      });
    } catch (error) {
      results.push({
        path: workspace,
        slug: path.basename(workspace),
        error: error.message
      });
    }
  }

  if (args.json) {
    console.log(JSON.stringify({ root: listing.projectsRoot, projects: results }, null, 2));
    return;
  }

  console.log(`Projects root: ${listing.projectsRoot}`);
  if (results.length === 0) {
    console.log("No B2D projects found.");
    return;
  }

  for (const project of results) {
    if (project.error) {
      console.log(`${project.slug}  ERROR  ${project.error}`);
      continue;
    }
    console.log(
      `${project.slug}  ${project.clientName}  stage ${project.currentStage ?? "none"}  ` +
        `approved ${project.approvedStages.length}/8  ` +
        `incomplete ${project.incompleteStages.join(",") || "none"}  ` +
        `missing ${project.missingArtifacts}`
    );
  }
}

main();
