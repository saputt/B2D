#!/usr/bin/env node
import { cp, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_ROOT = path.join(FRAMEWORK_ROOT, "core", "templates", "client-workspace");
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const packageJson = JSON.parse(await readFile(path.join(FRAMEWORK_ROOT, "package.json"), "utf8"));
const FRAMEWORK_VERSION = packageJson.version ?? "0.0.0";

function usage() {
  console.error(`Usage:
  node scripts/new-client.mjs <slug> "<Client Name>" [--root <clients-root>]

Creates a client workspace under the projects/ directory (or an explicit --root).
Defaults to B2D_CLIENTS_ROOT, or projects/ inside this repository.`);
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

async function replacePlaceholders(directory, replacements) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await replacePlaceholders(fullPath, replacements);
      continue;
    }
    if (!entry.isFile()) continue;

    let content = await readFile(fullPath, "utf8");
    let changed = false;
    const values = fullPath.endsWith(".json")
      ? Object.fromEntries(
          Object.entries(replacements).map(([token, value]) => [
            token,
            JSON.stringify(value).slice(1, -1)
          ])
        )
      : replacements;
    for (const [token, value] of Object.entries(values)) {
      if (content.includes(token)) {
        content = content.split(token).join(value);
        changed = true;
      }
    }
    if (changed) await writeFile(fullPath, content, "utf8");
  }
}

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [slug, clientName] = args.positionals;

  if (!slug || !clientName) {
    usage();
    process.exit(1);
  }
  if (!SLUG_PATTERN.test(slug)) {
    console.error(`Invalid slug "${slug}". Use lowercase kebab-case, e.g. acme-studio.`);
    process.exit(1);
  }

  const clientsRoot = path.resolve(
    args.root ?? process.env.B2D_CLIENTS_ROOT ?? path.join(FRAMEWORK_ROOT, "projects")
  );
  const target = path.join(clientsRoot, slug);
  const projectsRoot = path.join(FRAMEWORK_ROOT, "projects");
  const insideFramework =
    path.resolve(target) === FRAMEWORK_ROOT ||
    target.startsWith(`${FRAMEWORK_ROOT}${path.sep}`);
  const insideProjects = target.startsWith(`${projectsRoot}${path.sep}`);

  if (insideFramework && !insideProjects) {
    console.error("Refusing to create a client workspace inside the framework source tree.");
    console.error(`Use the dedicated projects directory instead: ${projectsRoot}`);
    process.exit(1);
  }
  if (await pathExists(target)) {
    console.error(`Workspace already exists: ${target}`);
    process.exit(1);
  }

  const createdAt = new Date().toISOString();
  await mkdir(clientsRoot, { recursive: true });
  await cp(TEMPLATE_ROOT, target, { recursive: true });
  await replacePlaceholders(target, {
    __PROJECT_ID__: slug,
    __CLIENT_NAME__: clientName,
    __CREATED_AT__: createdAt,
    __FRAMEWORK_ROOT__: FRAMEWORK_ROOT,
    __FRAMEWORK_VERSION__: FRAMEWORK_VERSION
  });

  console.log(`Created B2D client workspace: ${target}`);
  console.log(`Stage: P0 (intake) not started. Start by reading ${path.join(target, "README.md")}.`);
  console.log(`Validate with: npm run validate -- "${target}"`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
