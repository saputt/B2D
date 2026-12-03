#!/usr/bin/env node
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_ENV = { ...process.env };
delete BASE_ENV.B2D_PROJECTS_ROOT;
delete BASE_ENV.B2D_CLIENTS_ROOT;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function runScript(script, args) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [path.join(FRAMEWORK_ROOT, "scripts", script), ...args],
      { cwd: FRAMEWORK_ROOT, env: BASE_ENV },
      (error, stdout, stderr) => {
        resolve({
          code: typeof error?.code === "number" ? error.code : error ? 1 : 0,
          stdout: stdout ?? "",
          stderr: stderr ?? ""
        });
      }
    );
  });
}

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function testProjectCreation(root) {
  const result = await runScript("init-project.mjs", [
    "  Acme Studio!! ",
    "Acme Studio",
    "--root",
    root,
    "--metadata",
    "contact=hello@acme.test",
    "--description",
    "Fixture project",
    "--json"
  ]);
  assert(result.code === 0, `init-project failed: ${result.stderr}`);
  const created = JSON.parse(result.stdout);
  assert(created.projectId === "acme-studio", "slug was not normalized");
  const workspace = path.join(root, "acme-studio");
  assert(created.path === workspace, "created path mismatch");

  for (const directory of [
    "client",
    "internal",
    "deliverables",
    "archive",
    "design",
    "experience",
    "delivery"
  ]) {
    assert(await exists(path.join(workspace, directory)), `missing ${directory}/`);
  }

  const project = await readJson(path.join(workspace, "project.json"));
  assert(project.projectId === "acme-studio", "project.json projectId mismatch");
  assert(project.clientName === "Acme Studio", "project.json clientName mismatch");
  assert(project.currentStage === "P0", "new project must start at P0");
  assert(project.metadata.contact === "hello@acme.test", "metadata was not written");
  assert(project.metadata.description === "Fixture project", "description was not written");
  for (const stage of ["P0", "P1", "P2", "P3", "P4", "P5", "P6", "P7"]) {
    assert(project.stages[stage].status === "not_started", `${stage} must start not_started`);
    assert(project.stages[stage].approvedVersion === 0, `${stage} must not be auto-approved`);
  }

  return workspace;
}

async function testDuplicate(root, workspace) {
  await writeFile(path.join(workspace, "client", "marker.txt"), "preserve me", "utf8");
  const before = await readFile(path.join(workspace, "project.json"), "utf8");
  const result = await runScript("init-project.mjs", [
    "acme-studio",
    "Acme Studio",
    "--root",
    root
  ]);
  assert(result.code !== 0, "duplicate init should fail");
  assert(result.stderr.includes("already exists"), "duplicate error is not clear");
  const after = await readFile(path.join(workspace, "project.json"), "utf8");
  assert(before === after, "duplicate init overwrote project.json");
  assert(
    (await readFile(path.join(workspace, "client", "marker.txt"), "utf8")) === "preserve me",
    "duplicate init removed existing client files"
  );
}

async function testStatusAndMissingArtifacts(workspace) {
  const fresh = await runScript("project-status.mjs", [workspace, "--json"]);
  assert(fresh.code === 0, `status failed: ${fresh.stderr}`);
  const status = JSON.parse(fresh.stdout);
  assert(status.currentStage === "P0", "status currentStage mismatch");
  assert(status.incompleteStages.length === 8, "all eight stages should be incomplete");
  assert(status.missingArtifacts.length === 0, "not_started project should not demand artifacts");
  assert(status.stages[0].status === "not_started", "P0 status mismatch");

  const projectFile = path.join(workspace, "project.json");
  const project = await readJson(projectFile);
  project.stages.P0.status = "in_progress";
  project.stages.P0.currentVersion = 1;
  await writeFile(projectFile, `${JSON.stringify(project, null, 2)}\n`, "utf8");
  await mkdir(path.join(workspace, "internal", "stages", "P0-intake", "v1"), {
    recursive: true
  });

  const missing = await runScript("project-status.mjs", [workspace, "--json", "--strict"]);
  assert(missing.code !== 0, "strict status should fail when artifacts are missing");
  const missingStatus = JSON.parse(missing.stdout);
  const missingPaths = missingStatus.missingArtifacts.map((item) => item.path);
  assert(
    missingPaths.includes("internal/stages/P0-intake/v1/gate.json"),
    "status did not detect the missing gate"
  );
  assert(
    missingPaths.includes("research/client_profile.json"),
    "status did not detect missing required artifacts"
  );
  assert(
    missingStatus.projectId === "acme-studio",
    "status project identity changed unexpectedly"
  );
  return projectFile;
}

async function testSchemaValidation(workspace) {
  const projectFile = path.join(workspace, "project.json");
  const valid = await runScript("validate.mjs", ["--schema", "project", projectFile]);
  assert(valid.code === 0, `selected-schema validation failed: ${valid.stderr}`);
  assert(valid.stdout.includes("PASS"), "valid schema result was not readable");

  const invalidFile = path.join(workspace, "invalid-project.json");
  await writeFile(invalidFile, `${JSON.stringify({ hello: "world" })}\n`, "utf8");
  const invalid = await runScript("validate.mjs", ["--schema", "project", invalidFile]);
  assert(invalid.code !== 0, "invalid document should fail schema validation");
  assert(invalid.stderr.includes("FAIL"), "invalid result was not readable");
  assert(invalid.stderr.includes("required property"), "schema error detail is missing");

  const unknown = await runScript("validate.mjs", ["--schema", "not-a-schema", projectFile]);
  assert(unknown.code !== 0, "unknown schema should fail");
  assert(unknown.stderr.includes("Unknown schema"), "unknown schema error is not clear");

  const artifact = await runScript("validate.mjs", ["--artifact", projectFile]);
  assert(artifact.code === 0, `artifact validation failed: ${artifact.stderr}`);

  const workspaceValidation = await runScript("validate.mjs", [workspace]);
  assert(workspaceValidation.code === 0, `workspace validation failed: ${workspaceValidation.stderr}`);
}

async function testInvalidJson(workspace) {
  const projectFile = path.join(workspace, "project.json");
  const validContent = await readFile(projectFile, "utf8");
  await writeFile(projectFile, "{ not valid json", "utf8");

  const status = await runScript("project-status.mjs", [workspace]);
  assert(status.code !== 0, "status should fail on invalid project.json");
  assert(status.stderr.includes("Invalid project.json"), "status invalid-JSON error is unclear");

  const validation = await runScript("validate.mjs", [workspace]);
  assert(validation.code !== 0, "validate should fail on invalid project.json");
  assert(
    validation.stderr.includes("not valid JSON"),
    "validate invalid-JSON error is unclear"
  );

  await writeFile(projectFile, validContent, "utf8");
}

async function testListProjects(root) {
  const second = await runScript("init-project.mjs", [
    "second-project",
    "Second Project",
    "--root",
    root
  ]);
  assert(second.code === 0, `second init failed: ${second.stderr}`);
  await mkdir(path.join(root, "not-a-project"), { recursive: true });

  const before = await readFile(path.join(root, "acme-studio", "project.json"), "utf8");
  const listing = await runScript("list-projects.mjs", ["--root", root, "--json"]);
  assert(listing.code === 0, `list-projects failed: ${listing.stderr}`);
  const data = JSON.parse(listing.stdout);
  assert(data.projects.length === 2, "list-projects should list two projects");
  const slugs = data.projects.map((project) => project.slug).sort();
  assert(JSON.stringify(slugs) === JSON.stringify(["acme-studio", "second-project"]), "listed slugs mismatch");
  const after = await readFile(path.join(root, "acme-studio", "project.json"), "utf8");
  assert(before === after, "list-projects modified project data");
}

async function testMissingProject(root) {
  const empty = path.join(root, "empty-directory");
  await mkdir(empty, { recursive: true });
  const status = await runScript("project-status.mjs", [empty]);
  assert(status.code !== 0, "status should fail without project.json");
  assert(status.stderr.includes("Missing project.json"), "missing project error is unclear");

  const validation = await runScript("validate.mjs", [empty]);
  assert(validation.code !== 0, "validation should fail without project.json");
  assert(validation.stderr.includes("Missing project.json"), "validate missing-project error is unclear");

  const missingRoot = path.join(root, "missing-root");
  const listing = await runScript("list-projects.mjs", ["--root", missingRoot]);
  assert(listing.code !== 0, "list-projects should fail for a missing root");
  assert(listing.stderr.includes("does not exist"), "missing root error is unclear");
}

async function main() {
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), "b2d-scripts-"));
  try {
    const workspace = await testProjectCreation(tmpRoot);
    await testDuplicate(tmpRoot, workspace);
    await testSchemaValidation(workspace);
    await testInvalidJson(workspace);
    await testListProjects(tmpRoot);
    await testMissingProject(tmpRoot);
    await testStatusAndMissingArtifacts(workspace);
    console.log("PASS utility scripts (project creation, duplicates, status, schemas, listing, errors)");
  } finally {
    await rm(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`FAIL ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
