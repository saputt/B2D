#!/usr/bin/env node
import process from "node:process";
import { createProject, normalizeSlug } from "./lib/workspace.mjs";

function usage() {
  console.error(`Usage:
  node scripts/init-project.mjs <slug-or-name> [client-name] [options]

Creates a new B2D project workspace from the client template.

Options:
  --root <dir>          Projects root (default: B2D_PROJECTS_ROOT, B2D_CLIENTS_ROOT, or projects/)
  --slug <slug>         Explicit project slug; normalized to lowercase kebab-case
  --name <name>         Client name when a separate positional is not supplied
  --metadata key=value  Add a project metadata field; may be repeated
  --description <text>  Shorthand for --metadata description=<text>
  --json                Print a machine-readable result
  -h, --help            Show this help

Examples:
  node scripts/init-project.mjs "Acme Studio" --root ./projects
  node scripts/init-project.mjs acme-studio "Acme Studio" --metadata contact=hello@acme.test`);
}

function parseArgs(argv) {
  const args = {
    positionals: [],
    root: null,
    slug: null,
    name: null,
    metadata: {},
    json: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--root" || value === "--slug" || value === "--name" || value === "--description") {
      const next = argv[i + 1];
      if (!next) throw new Error(`${value} requires a value`);
      if (value === "--root") args.root = next;
      if (value === "--slug") args.slug = next;
      if (value === "--name") args.name = next;
      if (value === "--description") args.metadata.description = next;
      i += 1;
    } else if (value === "--metadata") {
      const pair = argv[i + 1];
      if (!pair) throw new Error("--metadata requires key=value");
      const splitAt = pair.indexOf("=");
      if (splitAt <= 0) throw new Error(`Invalid metadata value "${pair}"; use key=value`);
      args.metadata[pair.slice(0, splitAt)] = pair.slice(splitAt + 1);
      i += 1;
    } else if (value === "--json") {
      args.json = true;
    } else if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    } else if (value.startsWith("--")) {
      throw new Error(`Unknown option: ${value}`);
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
    usage();
    process.exit(1);
  }

  const [first, second] = args.positionals;
  if (!first && !args.slug) {
    usage();
    process.exit(1);
  }

  const clientName = args.name ?? second ?? first;
  const slug = args.slug ?? first;

  try {
    const result = await createProject({
      slug,
      clientName,
      root: args.root,
      metadata: args.metadata
    });

    if (args.json) {
      console.log(
        JSON.stringify(
          {
            created: true,
            projectId: result.projectId,
            clientName: result.project.clientName,
            path: result.target,
            currentStage: result.project.currentStage
          },
          null,
          2
        )
      );
    } else {
      console.log(`Created B2D project: ${result.target}`);
      console.log(`Project ID: ${result.projectId}`);
      console.log(`Normalized slug: ${normalizeSlug(slug)}`);
      console.log(`Stage: ${result.project.currentStage} (not started)`);
      console.log(`Validate with: node scripts/validate.mjs "${result.target}"`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
