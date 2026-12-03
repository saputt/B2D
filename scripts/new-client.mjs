#!/usr/bin/env node
import process from "node:process";
import { createProject } from "./lib/workspace.mjs";

function usage() {
  console.error(`Usage:
  node scripts/new-client.mjs <slug> "<Client Name>" [--root <clients-root>]

Backward-compatible alias for init-project.mjs.
Creates a client workspace under the projects/ directory (or an explicit --root).
Defaults to B2D_PROJECTS_ROOT, B2D_CLIENTS_ROOT, or projects/ inside this repository.`);
}

function parseArgs(argv) {
  const args = { positionals: [], root: null };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--root") {
      args.root = argv[i + 1];
      if (!args.root) throw new Error("--root requires a path");
      i += 1;
    } else if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    } else {
      args.positionals.push(value);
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
    process.exit(1);
  }

  const [slug, clientName] = args.positionals;
  if (!slug || !clientName) {
    usage();
    process.exit(1);
  }

  try {
    const result = await createProject({ slug, clientName, root: args.root });
    console.log(`Created B2D client workspace: ${result.target}`);
    console.log(
      `Stage: ${result.project.currentStage} (not started). Start by reading ${result.target}/README.md.`
    );
    console.log(`Validate with: node scripts/validate.mjs "${result.target}"`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
