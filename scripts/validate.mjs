#!/usr/bin/env node
import Ajv from "ajv";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA_DIR = path.join(FRAMEWORK_ROOT, "core", "schemas");
const STAGE_NAMES = {
  P0: "P0-intake",
  P1: "P1-discovery",
  P2: "P2-research",
  P3: "P3-brand",
  P4: "P4-art-direction",
  P5: "P5-ux-ia",
  P6: "P6-design-system",
  P7: "P7-build-qa"
};

function usage() {
  console.error(`Usage:
  node scripts/validate.mjs [workspace]
  node scripts/validate.mjs --all [projects-root]
  node scripts/validate.mjs --schemas

With no arguments, validates the current directory if it contains project.json.`);
}

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function formatErrors(errors) {
  return (errors ?? []).map((error) => {
    const location = error.instancePath || "/";
    return `${location}: ${error.message}`;
  });
}

const SCHEMA_NAMES = [
  "project",
  "finding",
  "stage-gate",
  "client-profile",
  "asset-inventory",
  "business-profile",
  "business-analysis",
  "brand-interpretation",
  "art-direction",
  "sitemap",
  "user-flows",
  "page-structure",
  "content-requirements"
];

async function buildValidator() {
  const ajv = new Ajv({ allErrors: true, strict: false, allowUnionTypes: true });
  for (const name of SCHEMA_NAMES) {
    const schema = await readJson(path.join(SCHEMA_DIR, `${name}.schema.json`));
    ajv.addSchema(schema, schema.$id);
  }
  return {
    project: ajv.getSchema("https://b2d.local/schemas/project.schema.json"),
    finding: ajv.getSchema("https://b2d.local/schemas/finding.schema.json"),
    gate: ajv.getSchema("https://b2d.local/schemas/stage-gate.schema.json"),
    clientProfile: ajv.getSchema("https://b2d.local/schemas/client-profile.schema.json"),
    assetInventory: ajv.getSchema("https://b2d.local/schemas/asset-inventory.schema.json"),
    businessProfile: ajv.getSchema("https://b2d.local/schemas/business-profile.schema.json"),
    businessAnalysis: ajv.getSchema("https://b2d.local/schemas/business-analysis.schema.json"),
    brandInterpretation: ajv.getSchema(
      "https://b2d.local/schemas/brand-interpretation.schema.json"
    ),
    artDirection: ajv.getSchema("https://b2d.local/schemas/art-direction.schema.json"),
    sitemap: ajv.getSchema("https://b2d.local/schemas/sitemap.schema.json"),
    userFlows: ajv.getSchema("https://b2d.local/schemas/user-flows.schema.json"),
    pageStructure: ajv.getSchema("https://b2d.local/schemas/page-structure.schema.json"),
    contentRequirements: ajv.getSchema(
      "https://b2d.local/schemas/content-requirements.schema.json"
    )
  };
}

function resolveInside(workspace, relativePath) {
  const resolved = path.resolve(workspace, relativePath);
  if (resolved !== workspace && !resolved.startsWith(`${workspace}${path.sep}`)) {
    return null;
  }
  return resolved;
}

async function validateWorkspace(workspace, validators) {
  const errors = [];
  const warnings = [];
  const projectFile = path.join(workspace, "project.json");

  if (!(await pathExists(projectFile))) {
    return { workspace, errors: ["Missing project.json"], warnings };
  }

  let project;
  try {
    project = await readJson(projectFile);
  } catch (error) {
    return { workspace, errors: [`project.json is not valid JSON: ${error.message}`], warnings };
  }

  if (!validators.project(project)) {
    errors.push(...formatErrors(validators.project.errors).map((line) => `project.json ${line}`));
    return { workspace, errors, warnings };
  }

  const findingsFile = path.join(workspace, "internal", "findings.json");
  if (!(await pathExists(findingsFile))) {
    errors.push("Missing internal/findings.json");
  } else {
    try {
      const register = await readJson(findingsFile);
      if (!validators.finding(register)) {
        errors.push(
          ...formatErrors(validators.finding.errors).map((line) => `findings.json ${line}`)
        );
      } else {
        const seen = new Set();
        for (const finding of register.findings) {
          if (seen.has(finding.id)) {
            errors.push(`findings.json duplicate finding id: ${finding.id}`);
          }
          seen.add(finding.id);
          if (
            finding.evidenceStatus === "verified" &&
            finding.sources.every((source) => source.type === "unavailable")
          ) {
            errors.push(
              `findings.json ${finding.id}: a verified finding cannot rely only on unavailable sources`
            );
          }
        }
        if (register.projectId !== project.projectId) {
          errors.push("findings.json projectId does not match project.json");
        }
      }
    } catch (error) {
      errors.push(`findings.json is not valid JSON: ${error.message}`);
    }
  }

  const optionalProfiles = [
    ["research/client_profile.json", validators.clientProfile, "client_profile.json"],
    ["inputs/asset-inventory.json", validators.assetInventory, "asset-inventory.json"],
    ["research/business_profile.json", validators.businessProfile, "business_profile.json"],
    ["research/business_analysis.json", validators.businessAnalysis, "business_analysis.json"],
    [
      "strategy/brand_interpretation.json",
      validators.brandInterpretation,
      "brand_interpretation.json"
    ],
    ["design/art-direction.json", validators.artDirection, "art-direction.json"],
    ["experience/sitemap.json", validators.sitemap, "sitemap.json"],
    ["experience/user-flows.json", validators.userFlows, "user-flows.json"],
    ["experience/page-structure.json", validators.pageStructure, "page-structure.json"],
    [
      "experience/content-requirements.json",
      validators.contentRequirements,
      "content-requirements.json"
    ]
  ];
  for (const [relativePath, validator, label] of optionalProfiles) {
    const file = path.join(workspace, relativePath);
    if (!(await pathExists(file))) continue;
    try {
      const data = await readJson(file);
      if (!validator(data)) {
        errors.push(
          ...formatErrors(validator.errors).map((line) => `${label} ${line}`)
        );
      } else if (data.projectId !== project.projectId) {
        errors.push(`${label} projectId does not match project.json`);
      }
    } catch (error) {
      errors.push(`${label} is not valid JSON: ${error.message}`);
    }
  }

  const analysisPath = path.join(workspace, "research", "business_analysis.json");
  if (await pathExists(analysisPath)) {
    const analysis = await readJson(analysisPath);
    const knownFindingIds = new Set((analysis.findings ?? []).map((item) => item.id));
    const collectRefs = (value, refs) => {
      if (Array.isArray(value)) {
        for (const item of value) collectRefs(item, refs);
        return;
      }
      if (!value || typeof value !== "object") return;
      for (const [key, item] of Object.entries(value)) {
        if (
          key === "findingIds" ||
          key === "businessEvidence" ||
          key === "evidenceFindingIds" ||
          key === "sourceFindingIds"
        ) {
          if (Array.isArray(item)) refs.push(...item.filter((id) => typeof id === "string"));
        } else {
          collectRefs(item, refs);
        }
      }
    };

    for (const relativePath of [
      "strategy/brand_interpretation.json",
      "design/art-direction.json",
      "experience/user-flows.json",
      "experience/content-requirements.json"
    ]) {
      const file = path.join(workspace, relativePath);
      if (!(await pathExists(file))) continue;
      const refs = [];
      collectRefs(await readJson(file), refs);
      for (const id of refs) {
        if (!knownFindingIds.has(id)) {
          errors.push(`${relativePath}: references unknown research finding ${id}`);
        }
      }
    }
  }

  const sitemapPath = path.join(workspace, "experience", "sitemap.json");
  if (await pathExists(sitemapPath)) {
    const sitemap = await readJson(sitemapPath);
    const pageIds = new Set(sitemap.pages.map((page) => page.id));
    const pageSections = new Map(
      sitemap.pages.map((page) => [page.id, new Set(page.sections.map((item) => item.id))])
    );

    for (const collection of [
      sitemap.navigation.primary,
      sitemap.navigation.secondary,
      sitemap.navigation.utility
    ]) {
      for (const item of collection) {
        if (!pageIds.has(item.pageId)) {
          errors.push(`experience/sitemap.json: navigation points to unknown page ${item.pageId}`);
        }
      }
    }
    for (const point of sitemap.conversionPoints) {
      if (!pageIds.has(point.pageId)) {
        errors.push(
          `experience/sitemap.json: conversion point points to unknown page ${point.pageId}`
        );
      }
    }

    const flowsPath = path.join(workspace, "experience", "user-flows.json");
    if (await pathExists(flowsPath)) {
      const flows = await readJson(flowsPath);
      const flowIds = new Set(flows.flows.map((flow) => flow.id));
      if (!flowIds.has(flows.primaryFlowId)) {
        errors.push(
          `experience/user-flows.json: primaryFlowId ${flows.primaryFlowId} does not exist`
        );
      }
      for (const flow of flows.flows) {
        for (const step of flow.steps) {
          if (!pageIds.has(step.pageId)) {
            errors.push(
              `experience/user-flows.json: ${flow.id} step points to unknown page ${step.pageId}`
            );
          }
        }
        if (!pageIds.has(flow.conversionPoint.pageId)) {
          errors.push(
            `experience/user-flows.json: ${flow.id} conversion points to unknown page ${flow.conversionPoint.pageId}`
          );
        }
      }
    }

    const structurePath = path.join(workspace, "experience", "page-structure.json");
    if (await pathExists(structurePath)) {
      const structure = await readJson(structurePath);
      for (const page of structure.pages) {
        if (!pageIds.has(page.pageId)) {
          errors.push(
            `experience/page-structure.json: unknown page ${page.pageId}`
          );
          continue;
        }
        for (const section of page.sections) {
          if (!pageSections.get(page.pageId).has(section.sectionId)) {
            errors.push(
              `experience/page-structure.json: ${page.pageId} references unknown section ${section.sectionId}`
            );
          }
        }
      }
    }

    const contentPath = path.join(workspace, "experience", "content-requirements.json");
    if (await pathExists(contentPath)) {
      const content = await readJson(contentPath);
      for (const page of content.pageContent) {
        if (!pageIds.has(page.pageId)) {
          errors.push(
            `experience/content-requirements.json: unknown page ${page.pageId}`
          );
        }
      }
    }
  }

  const stagesRoot = path.join(workspace, "internal", "stages");
  for (const [stageId, stageDirName] of Object.entries(STAGE_NAMES)) {
    const stageDir = path.join(stagesRoot, stageDirName);
    const state = project.stages[stageId];

    if (!(await pathExists(stageDir))) {
      if (state.currentVersion > 0 || state.status !== "not_started") {
        errors.push(`Missing stage directory for ${stageId}: internal/stages/${stageDirName}`);
      }
      continue;
    }

    const versions = (await readdir(stageDir, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory() && /^v\d+$/.test(entry.name))
      .map((entry) => Number(entry.name.slice(1)))
      .sort((a, b) => a - b);

    const expectedVersion = state.currentVersion;
    if (expectedVersion > 0 && !versions.includes(expectedVersion)) {
      errors.push(
        `${stageId}: project.json points to version ${expectedVersion}, but no v${expectedVersion} directory exists`
      );
    }
    if (state.approvedVersion > 0 && !versions.includes(state.approvedVersion)) {
      errors.push(
        `${stageId}: project.json marks v${state.approvedVersion} approved, but no v${state.approvedVersion} directory exists`
      );
    }
    if (state.status === "not_started" && state.currentVersion !== 0) {
      errors.push(
        `${stageId}: status is not_started but currentVersion is ${state.currentVersion}`
      );
    }
    if (state.status === "approved" && state.approvedVersion === 0) {
      errors.push(`${stageId}: status is approved but approvedVersion is 0`);
    }
    if (state.status === "approved" && state.currentVersion !== state.approvedVersion) {
      errors.push(
        `${stageId}: approved status points at v${state.approvedVersion}, but currentVersion is ${state.currentVersion}`
      );
    }

    for (const version of versions) {
      const gateFile = path.join(stageDir, `v${version}`, "gate.json");
      if (!(await pathExists(gateFile))) {
        errors.push(`${stageId} v${version}: missing gate.json`);
        continue;
      }

      let gate;
      try {
        gate = await readJson(gateFile);
      } catch (error) {
        errors.push(`${stageId} v${version}: gate.json is not valid JSON: ${error.message}`);
        continue;
      }

      if (!validators.gate(gate)) {
        errors.push(
          ...formatErrors(validators.gate.errors).map(
            (line) => `${stageId} v${version} gate.json ${line}`
          )
        );
        continue;
      }

      if (gate.stage !== stageId) {
        errors.push(`${stageId} v${version}: gate.stage is ${gate.stage}, expected ${stageId}`);
      }
      if (gate.version !== version) {
        errors.push(`${stageId} v${version}: gate.version is ${gate.version}, expected ${version}`);
      }
      if (state.approvedVersion === version && gate.status !== "approved") {
        errors.push(
          `${stageId} v${version}: project.json marks it approved, but gate.status is ${gate.status}`
        );
      }
      if (gate.status === "approved") {
        if (!gate.validation.passed) {
          errors.push(`${stageId} v${version}: approved gate has validation.passed = false`);
        }
        if (!gate.approval.approvedBy || !gate.approval.approvedAt) {
          errors.push(`${stageId} v${version}: approved gate is missing approval fields`);
        }
        if (state.approvedVersion !== version) {
          warnings.push(
            `${stageId} v${version}: gate is approved, but project.json approvedVersion is ${state.approvedVersion}`
          );
        }
      }

      for (const output of gate.outputs) {
        const resolved = resolveInside(workspace, output.path);
        if (!resolved) {
          errors.push(`${stageId} v${version}: output escapes the workspace: ${output.path}`);
          continue;
        }
        if (!(await pathExists(resolved))) {
          errors.push(`${stageId} v${version}: output does not exist: ${output.path}`);
        }
        const relative = path.relative(workspace, resolved).split(path.sep).join("/");
        const internalPrefixes = [
          "internal/",
          "inputs/",
          "research/",
          "strategy/",
          "design/",
          "experience/"
        ];
        if (
          output.audience === "internal" &&
          !internalPrefixes.some((prefix) => relative.startsWith(prefix))
        ) {
          errors.push(
            `${stageId} v${version}: internal output is outside internal/, inputs/, research/, strategy/, design/, or experience/: ${output.path}`
          );
        }
        if (output.audience === "client" && !relative.startsWith("client/")) {
          errors.push(`${stageId} v${version}: client output is outside client/: ${output.path}`);
        }
        if (output.audience === "deliverable" && !relative.startsWith("deliverables/")) {
          errors.push(
            `${stageId} v${version}: deliverable output is outside deliverables/: ${output.path}`
          );
        }
      }
    }

    if (versions.length > 0 && state.currentVersion === 0) {
      warnings.push(`${stageId}: stage files exist but project.json currentVersion is 0`);
    }
  }

  const stageIds = Object.keys(STAGE_NAMES);
  const firstUnapproved = stageIds.find((id) => project.stages[id].status !== "approved") ?? null;
  if (project.currentStage !== firstUnapproved) {
    errors.push(
      `currentStage is ${project.currentStage ?? "null"}, but the earliest unapproved stage is ${firstUnapproved ?? "none"}`
    );
  }
  if (project.currentStage) {
    const currentIndex = stageIds.indexOf(project.currentStage);
    for (const priorId of stageIds.slice(0, currentIndex)) {
      if (project.stages[priorId].status !== "approved") {
        errors.push(`${project.currentStage} cannot start before ${priorId} is approved`);
      }
    }
  }

  return { workspace, errors, warnings };
}

async function listWorkspaces(root) {
  if (!(await pathExists(root))) return [];
  const entries = await readdir(root, { withFileTypes: true });
  const workspaces = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(root, entry.name);
    if (await pathExists(path.join(candidate, "project.json"))) workspaces.push(candidate);
  }
  return workspaces;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    usage();
    return;
  }
  if (argv.includes("--schemas")) {
    const ajv = new Ajv({ allErrors: true, strict: false, allowUnionTypes: true });
    for (const name of SCHEMA_NAMES) {
      const schema = await readJson(path.join(SCHEMA_DIR, `${name}.schema.json`));
      ajv.addSchema(schema, schema.$id);
      ajv.getSchema(schema.$id);
    }
    console.log("Schemas compile successfully.");
    return;
  }

  const validators = await buildValidator();
  let workspaces = [];

  if (argv.includes("--all")) {
    const index = argv.indexOf("--all");
    const root = path.resolve(
      argv[index + 1] ??
        process.env.B2D_CLIENTS_ROOT ??
        path.join(FRAMEWORK_ROOT, "projects")
    );
    workspaces = await listWorkspaces(root);
    if (workspaces.length === 0) {
      console.error(`No client workspaces found under ${root}`);
      process.exit(1);
    }
  } else {
    const workspace = path.resolve(argv[0] ?? process.cwd());
    workspaces = [workspace];
  }

  let failed = false;
  for (const workspace of workspaces) {
    const result = await validateWorkspace(workspace, validators);
    const label = path.basename(workspace);
    if (result.errors.length === 0) {
      console.log(`PASS ${label} (${workspace})`);
    } else {
      failed = true;
      console.error(`FAIL ${label} (${workspace})`);
      for (const error of result.errors) console.error(`  - ${error}`);
    }
    for (const warning of result.warnings) console.warn(`  ! ${warning}`);
  }

  if (failed) process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
