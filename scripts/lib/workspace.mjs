#!/usr/bin/env node
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FRAMEWORK_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  ".."
);
export const TEMPLATE_ROOT = path.join(FRAMEWORK_ROOT, "core", "templates", "client-workspace");
export const STAGE_IDS = ["P0", "P1", "P2", "P3", "P4", "P5", "P6", "P7"];
export const STAGE_NAMES = {
  P0: "P0-intake",
  P1: "P1-discovery",
  P2: "P2-research",
  P3: "P3-brand",
  P4: "P4-art-direction",
  P5: "P5-ux-ia",
  P6: "P6-design-system",
  P7: "P7-build-qa"
};

export async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

export async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

export function normalizeSlug(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveProjectsRoot(explicitRoot) {
  return path.resolve(
    explicitRoot ??
      process.env.B2D_PROJECTS_ROOT ??
      process.env.B2D_CLIENTS_ROOT ??
      path.join(FRAMEWORK_ROOT, "projects")
  );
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

export async function createProject({
  slug,
  clientName,
  root,
  metadata = {},
  now = new Date().toISOString()
}) {
  if (!clientName || !String(clientName).trim()) {
    throw new Error("A client name is required.");
  }

  const projectId = normalizeSlug(slug || clientName);
  if (!projectId) {
    throw new Error(`Could not derive a valid project slug from "${slug ?? clientName}".`);
  }

  const projectsRoot = resolveProjectsRoot(root);
  const target = path.join(projectsRoot, projectId);
  const frameworkProjectsRoot = path.join(FRAMEWORK_ROOT, "projects");
  const insideFramework =
    path.resolve(target) === FRAMEWORK_ROOT ||
    target.startsWith(`${FRAMEWORK_ROOT}${path.sep}`);
  const insideProjects = target.startsWith(`${frameworkProjectsRoot}${path.sep}`);

  if (insideFramework && !insideProjects) {
    throw new Error(
      `Refusing to create a client workspace inside the framework source tree: ${target}`
    );
  }
  if (await pathExists(target)) {
    throw new Error(`Project already exists: ${target}. No files were changed.`);
  }

  const packageJson = await readJson(path.join(FRAMEWORK_ROOT, "package.json"));
  const frameworkVersion = packageJson.version ?? "0.0.0";

  await mkdir(projectsRoot, { recursive: true });
  // mkdir without recursive is the overwrite guard: it fails if another process won the race.
  await mkdir(target);
  try {
    await cp(TEMPLATE_ROOT, target, { recursive: true });
    await replacePlaceholders(target, {
      __PROJECT_ID__: projectId,
      __CLIENT_NAME__: String(clientName).trim(),
      __CREATED_AT__: now,
      __FRAMEWORK_ROOT__: FRAMEWORK_ROOT,
      __FRAMEWORK_VERSION__: frameworkVersion
    });

    const projectFile = path.join(target, "project.json");
    const project = await readJson(projectFile);
    if (metadata && Object.keys(metadata).length > 0) {
      project.metadata = { ...(project.metadata ?? {}), ...metadata };
      await writeFile(projectFile, `${JSON.stringify(project, null, 2)}\n`, "utf8");
    }

    return { target, project, projectId };
  } catch (error) {
    await rm(target, { recursive: true, force: true });
    throw error;
  }
}

export async function listProjectDirectories(root) {
  const projectsRoot = resolveProjectsRoot(root);
  if (!(await pathExists(projectsRoot))) return { projectsRoot, entries: [], exists: false };
  const entries = await readdir(projectsRoot, { withFileTypes: true });
  const projects = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(projectsRoot, entry.name);
    if (await pathExists(path.join(candidate, "project.json"))) projects.push(candidate);
  }
  projects.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
  return { projectsRoot, entries: projects, exists: true };
}
