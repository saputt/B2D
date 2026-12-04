#!/usr/bin/env node
import Ajv from "ajv";
import { createHash } from "node:crypto";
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
  node scripts/validate.mjs --schema <name|schema-file> <json-file>
  node scripts/validate.mjs --artifact <project-relative-json-file>

With no arguments, validates the current directory if it contains project.json.

Examples:
  node scripts/validate.mjs projects/acme-studio
  node scripts/validate.mjs --schema qa-report delivery/qa-report.json
  node scripts/validate.mjs --artifact projects/acme-studio/design/color-palette.json`);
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

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value) => {
    const normalized = value / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(foreground, background) {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

function readPngDimensions(buffer) {
  if (buffer.length < 24) return null;
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buffer.subarray(0, 8).equals(signature)) return null;
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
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
  "content-requirements",
  "design-tokens",
  "typography",
  "color-palette",
  "layout-spec",
  "components",
  "interaction-spec",
  "content-integrity",
  "qa-report"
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
    ),
    designTokens: ajv.getSchema("https://b2d.local/schemas/design-tokens.schema.json"),
    typography: ajv.getSchema("https://b2d.local/schemas/typography.schema.json"),
    colorPalette: ajv.getSchema("https://b2d.local/schemas/color-palette.schema.json"),
    layoutSpec: ajv.getSchema("https://b2d.local/schemas/layout-spec.schema.json"),
    components: ajv.getSchema("https://b2d.local/schemas/components.schema.json"),
    interactionSpec: ajv.getSchema(
      "https://b2d.local/schemas/interaction-spec.schema.json"
    ),
    contentIntegrity: ajv.getSchema(
      "https://b2d.local/schemas/content-integrity.schema.json"
    ),
    qaReport: ajv.getSchema("https://b2d.local/schemas/qa-report.schema.json")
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
    ],
    ["design/design-tokens.json", validators.designTokens, "design-tokens.json"],
    ["design/typography.json", validators.typography, "typography.json"],
    ["design/color-palette.json", validators.colorPalette, "color-palette.json"],
    ["design/layout-spec.json", validators.layoutSpec, "layout-spec.json"],
    ["design/components.json", validators.components, "components.json"],
    ["design/interaction-spec.json", validators.interactionSpec, "interaction-spec.json"],
    ["delivery/qa-report.json", validators.qaReport, "qa-report.json"]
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

    const pagePaths = new Set(sitemap.pages.map((page) => page.path));
    const checkCtaTarget = (cta, label) => {
      if (!cta) return;
      const target = cta.target;
      if (target.startsWith("http://") || target.startsWith("https://")) return;
      if (target.startsWith("#")) return;
      if (target.startsWith("/")) {
        if (!pagePaths.has(target)) {
          errors.push(`${label}: CTA target ${target} does not match a known page path`);
        }
        return;
      }
      errors.push(`${label}: CTA target ${target} is not a page path, anchor, or URL`);
    };
    for (const page of sitemap.pages) {
      checkCtaTarget(page.cta, `experience/sitemap.json: page ${page.id}`);
      for (const section of page.sections) {
        checkCtaTarget(
          section.cta,
          `experience/sitemap.json: ${page.id}/${section.id}`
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
      const structuredPages = new Set(structure.pages.map((page) => page.pageId));
      for (const page of structure.pages) {
        if (!pageIds.has(page.pageId)) {
          errors.push(
            `experience/page-structure.json: unknown page ${page.pageId}`
          );
          continue;
        }
        const structureSections = new Set(page.sections.map((item) => item.sectionId));
        for (const section of page.sections) {
          if (!pageSections.get(page.pageId).has(section.sectionId)) {
            errors.push(
              `experience/page-structure.json: ${page.pageId} references unknown section ${section.sectionId}`
            );
          }
        }
        for (const sectionId of pageSections.get(page.pageId)) {
          if (!structureSections.has(sectionId)) {
            errors.push(
              `experience/page-structure.json: ${page.pageId} is missing sitemap section ${sectionId}`
            );
          }
        }
      }
      for (const pageId of pageIds) {
        if (!structuredPages.has(pageId)) {
          errors.push(
            `experience/page-structure.json: approved page ${pageId} has no page structure`
          );
        }
      }
    }

    const contentPath = path.join(workspace, "experience", "content-requirements.json");
    if (await pathExists(contentPath)) {
      const content = await readJson(contentPath);
      const contentPages = new Set(content.pageContent.map((page) => page.pageId));
      for (const page of content.pageContent) {
        if (!pageIds.has(page.pageId)) {
          errors.push(
            `experience/content-requirements.json: unknown page ${page.pageId}`
          );
        }
      }
      for (const pageId of pageIds) {
        if (!contentPages.has(pageId)) {
          errors.push(
            `experience/content-requirements.json: approved page ${pageId} has no content requirements`
          );
        }
      }
    }
  }

  const designSpecs = [
    "design/design-tokens.json",
    "design/typography.json",
    "design/color-palette.json",
    "design/layout-spec.json",
    "design/components.json",
    "design/interaction-spec.json"
  ];
  const designData = {};
  for (const relativePath of designSpecs) {
    const file = path.join(workspace, relativePath);
    if (await pathExists(file)) designData[relativePath] = await readJson(file);
  }

  const artPath = path.join(workspace, "design", "art-direction.json");
  if (await pathExists(artPath)) {
    const art = await readJson(artPath);
    const selected = art.decision?.selectedConceptId ?? null;
    for (const [relativePath, data] of Object.entries(designData)) {
      if (data.sourceConceptId && selected && data.sourceConceptId !== selected) {
        errors.push(
          `${relativePath}: sourceConceptId ${data.sourceConceptId} does not match the selected art direction ${selected}`
        );
      }
    }
  }

  if (designData["design/design-tokens.json"]) {
    const tokens = designData["design/design-tokens.json"];
    for (const relativePath of Object.values(tokens.tokenFiles)) {
      const file = resolveInside(workspace, relativePath);
      if (!file || !(await pathExists(file))) {
        errors.push(`design-tokens.json: token file does not exist: ${relativePath}`);
      }
    }
  }

  if (designData["design/color-palette.json"]) {
    const palette = designData["design/color-palette.json"];
    for (const check of palette.contrastChecks) {
      const foreground = palette.roles[check.foregroundRole]?.hex;
      const background = palette.roles[check.backgroundRole]?.hex;
      if (!foreground || !background) continue;
      const computed = contrastRatio(foreground, background);
      if (Math.abs(computed - check.ratio) > 0.05) {
        errors.push(
          `color-palette.json: ${check.foregroundRole}/${check.backgroundRole} ratio is ${computed.toFixed(2)}, recorded ${check.ratio}`
        );
      }
      const passes = computed >= check.minimum;
      if (passes !== check.passesAA) {
        errors.push(
          `color-palette.json: ${check.foregroundRole}/${check.backgroundRole} pass flag is inconsistent with the computed ratio`
        );
      }
      if (!passes) {
        errors.push(
          `color-palette.json: ${check.foregroundRole}/${check.backgroundRole} fails the ${check.minimum}:1 contrast target`
        );
      }
    }
  }

  const sitemapForDesign = path.join(workspace, "experience", "sitemap.json");
  const knownPageIds = (await pathExists(sitemapForDesign))
    ? new Set((await readJson(sitemapForDesign)).pages.map((page) => page.id))
    : null;
  if (knownPageIds && designData["design/components.json"]) {
    for (const component of designData["design/components.json"].components) {
      for (const pageId of component.usedOn) {
        if (!knownPageIds.has(pageId)) {
          errors.push(
            `design/components.json: ${component.id} is used on unknown page ${pageId}`
          );
        }
      }
    }
  }
  if (designData["design/components.json"] && designData["design/interaction-spec.json"]) {
    const componentIds = new Set(
      designData["design/components.json"].components.map((component) => component.id)
    );
    for (const interaction of designData["design/interaction-spec.json"].interactions) {
      if (!componentIds.has(interaction.componentId)) {
        errors.push(
          `design/interaction-spec.json: ${interaction.id} references unknown component ${interaction.componentId}`
        );
      }
    }
  }

  const contentIntegrityPath = path.join(workspace, "delivery", "content-integrity.json");
  let contentIntegrity = null;
  if (await pathExists(contentIntegrityPath)) {
    contentIntegrity = await readJson(contentIntegrityPath);
    const itemIds = new Set();
    const requiredCategories = new Set(contentIntegrity.scope.requiredCategories);
    if (knownPageIds) {
      for (const pageId of contentIntegrity.scope.pages) {
        if (!knownPageIds.has(pageId)) {
          errors.push(
            `delivery/content-integrity.json: scope references unknown page ${pageId}`
          );
        }
      }
    }
    for (const item of contentIntegrity.items) {
      if (itemIds.has(item.id)) {
        errors.push(`delivery/content-integrity.json: duplicate item id ${item.id}`);
      }
      itemIds.add(item.id);
      if (knownPageIds) {
        for (const pageId of item.pageIds) {
          if (!knownPageIds.has(pageId)) {
            errors.push(
              `delivery/content-integrity.json: ${item.id} references unknown page ${pageId}`
            );
          }
        }
      }
      if (item.status === "verified") {
        if (!item.lastVerifiedAt) {
          errors.push(
            `delivery/content-integrity.json: ${item.id} is verified but has no lastVerifiedAt`
          );
        }
        if (item.source.type === "unavailable") {
          errors.push(
            `delivery/content-integrity.json: ${item.id} is verified from an unavailable source`
          );
        }
      }
      if (item.status === "unknown" && item.value !== null) {
        errors.push(
          `delivery/content-integrity.json: ${item.id} is unknown but carries an invented value`
        );
      }
      if (
        (item.status === "sample" || item.status === "placeholder") &&
        item.intendedUsage === "public_content"
      ) {
        errors.push(
          `delivery/content-integrity.json: ${item.id} is ${item.status} but marked as public content`
        );
      }
      if (
        item.intendedUsage === "public_content" &&
        item.status !== "verified" &&
        !item.acceptedException
      ) {
        errors.push(
          `delivery/content-integrity.json: ${item.id} is public content but not verified`
        );
      }
      if (item.acceptedException && !item.exceptionReason) {
        errors.push(
          `delivery/content-integrity.json: ${item.id} accepts an exception without a reason`
        );
      }
      if (item.acceptedException && !item.exceptionApprovedBy) {
        errors.push(
          `delivery/content-integrity.json: ${item.id} accepts an exception without a human approver`
        );
      }
    }

    if (!requiredCategories.has("business_name")) {
      errors.push(
        "delivery/content-integrity.json: business_name must be a required content category"
      );
    }
    for (const category of requiredCategories) {
      const categoryItems = contentIntegrity.items.filter((item) => item.category === category);
      if (categoryItems.length === 0) {
        errors.push(
          `delivery/content-integrity.json: required category ${category} has no content item`
        );
        continue;
      }
      const verified = categoryItems.some(
        (item) => item.status === "verified" && item.intendedUsage === "public_content"
      );
      if (!verified) {
        errors.push(
          `delivery/content-integrity.json: required category ${category} has no verified public content`
        );
      }
    }

    const clientProfilePath = path.join(workspace, "research", "client_profile.json");
    if (await pathExists(clientProfilePath)) {
      const clientProfile = await readJson(clientProfilePath);
      const nameItem = contentIntegrity.items.find(
        (item) => item.category === "business_name" && item.status === "verified"
      );
      if (
        nameItem &&
        clientProfile.businessName &&
        String(nameItem.value).trim() !== clientProfile.businessName.trim()
      ) {
        errors.push(
          "delivery/content-integrity.json: verified business name does not match research/client_profile.json"
        );
      }
    }

    const readiness = contentIntegrity.publicationReadiness;
    for (const id of [...readiness.blockingItemIds, ...readiness.acceptedExceptionIds]) {
      if (!itemIds.has(id)) {
        errors.push(
          `delivery/content-integrity.json: readiness references unknown item ${id}`
        );
      }
    }
    const unverifiedRequired = contentIntegrity.items.filter(
      (item) =>
        requiredCategories.has(item.category) &&
        item.status !== "verified" &&
        !item.acceptedException
    );
    if (readiness.status === "ready") {
      if (readiness.blockingItemIds.length > 0) {
        errors.push(
          "delivery/content-integrity.json: readiness is ready but blockingItemIds is not empty"
        );
      }
      for (const item of unverifiedRequired) {
        errors.push(
          `delivery/content-integrity.json: readiness is ready but ${item.id} is not verified`
        );
      }
    }
  }

  const qaReportPath = path.join(workspace, "delivery", "qa-report.json");
  if (await pathExists(qaReportPath)) {
    const qa = await readJson(qaReportPath);
    if (knownPageIds) {
      for (const pageId of qa.pagesTested) {
        if (!knownPageIds.has(pageId)) {
          errors.push(`delivery/qa-report.json: tested unknown page ${pageId}`);
        }
      }
    }
    const widths = new Set(qa.testedViewports.map((viewport) => viewport.width));
    for (const requiredWidth of [390, 768, 1440]) {
      if (!widths.has(requiredWidth)) {
        errors.push(
          `delivery/qa-report.json: required viewport width ${requiredWidth}px is missing`
        );
      }
    }

    const screenshotHashes = new Map();
    const screenshotWidths = new Set();
    for (const evidence of qa.screenshotEvidence) {
      const file = resolveInside(workspace, evidence.path);
      if (!file) {
        errors.push(`delivery/qa-report.json: screenshot escapes the workspace: ${evidence.path}`);
        continue;
      }
      if (!(await pathExists(file))) {
        errors.push(`delivery/qa-report.json: screenshot does not exist: ${evidence.path}`);
        continue;
      }
      if (knownPageIds && !knownPageIds.has(evidence.pageId)) {
        errors.push(
          `delivery/qa-report.json: ${evidence.id} references unknown page ${evidence.pageId}`
        );
      }
      screenshotWidths.add(evidence.viewportWidth);
      const buffer = await readFile(file);
      const dimensions = readPngDimensions(buffer);
      if (!dimensions) {
        errors.push(
          `delivery/qa-report.json: ${evidence.id} is not a readable PNG screenshot`
        );
        continue;
      }
      if (
        dimensions.width !== evidence.imageWidth ||
        dimensions.height !== evidence.imageHeight
      ) {
        errors.push(
          `delivery/qa-report.json: ${evidence.id} image is ${dimensions.width}x${dimensions.height}, recorded ${evidence.imageWidth}x${evidence.imageHeight}`
        );
      }
      if (dimensions.width < 320 || dimensions.height < 320) {
        errors.push(
          `delivery/qa-report.json: ${evidence.id} is too small to be real viewport evidence`
        );
      }
      const hash = createHash("sha256").update(buffer).digest("hex");
      if (screenshotHashes.has(hash)) {
        errors.push(
          `delivery/qa-report.json: ${evidence.id} duplicates ${screenshotHashes.get(hash)}; placeholder evidence`
        );
      } else {
        screenshotHashes.set(hash, evidence.id);
      }
    }
    for (const requiredWidth of [390, 768, 1440]) {
      if (!screenshotWidths.has(requiredWidth)) {
        errors.push(
          `delivery/qa-report.json: no screenshot evidence at ${requiredWidth}px`
        );
      }
    }

    for (const issue of qa.issues) {
      if (knownPageIds && issue.pageId && !knownPageIds.has(issue.pageId)) {
        errors.push(`delivery/qa-report.json: ${issue.id} references unknown page`);
      }
      if (
        (issue.severity === "critical" || issue.severity === "high") &&
        issue.status !== "fixed" &&
        issue.status !== "accepted"
      ) {
        errors.push(
          `delivery/qa-report.json: ${issue.id} is ${issue.severity} and ${issue.status}`
        );
      }
      if (issue.status === "accepted" && (!issue.acceptedBy || !issue.acceptanceNote)) {
        errors.push(
          `delivery/qa-report.json: ${issue.id} is accepted without an approver and note`
        );
      }
    }

    for (const check of qa.responsiveChecks) {
      const flags = [
        check.horizontalOverflow,
        check.brokenLayout,
        check.textClipping,
        check.overlappingComponents,
        check.unusableButtons,
        check.navigationFailures,
        check.incorrectImageCrops,
        check.inappropriateContentOrder
      ];
      if (check.status === "pass" && flags.some(Boolean)) {
        errors.push(
          `delivery/qa-report.json: ${check.id} passes while a responsive defect flag is true`
        );
      }
      if (check.status === "fail" && qa.verdict !== "not_ready") {
        errors.push(`delivery/qa-report.json: ${check.id} responsive check fails`);
      }
    }

    if (qa.verdict !== "not_ready") {
      if (qa.screenshotEvidence.length === 0) {
        errors.push("delivery/qa-report.json: a ready verdict needs screenshot evidence");
      }
      for (const evidence of qa.screenshotEvidence) {
        if (!evidence.inspected) {
          errors.push(
            `delivery/qa-report.json: ${evidence.id} is recorded but was not inspected`
          );
        }
      }
      if (qa.responsiveChecks.length < 3) {
        errors.push(
          "delivery/qa-report.json: a ready verdict needs responsive checks at each required viewport"
        );
      }
      const checkedWidths = new Set(qa.responsiveChecks.map((check) => check.width));
      for (const requiredWidth of [390, 768, 1440]) {
        if (!checkedWidths.has(requiredWidth)) {
          errors.push(
            `delivery/qa-report.json: no responsive check at ${requiredWidth}px`
          );
        }
      }
      for (const issue of qa.visualIssues) {
        if (
          (issue.severity === "critical" || issue.severity === "high") &&
          issue.status !== "fixed"
        ) {
          errors.push(
            `delivery/qa-report.json: ${issue.id} is ${issue.severity} and not fixed`
          );
        }
      }
      for (const issue of qa.remainingIssues) {
        if (
          (issue.severity === "critical" || issue.severity === "high") &&
          issue.status !== "resolved"
        ) {
          errors.push(
            `delivery/qa-report.json: ${issue.id} remains ${issue.severity}`
          );
        }
      }
      for (const test of qa.functionalTests) {
        if (test.status !== "pass") {
          errors.push(`delivery/qa-report.json: ${test.id} functional test is ${test.status}`);
        }
      }
      const functionalCategories = new Set(
        qa.functionalTests.map((test) => test.category)
      );
      for (const requiredCategory of ["navigation", "cta"]) {
        if (!functionalCategories.has(requiredCategory)) {
          errors.push(
            `delivery/qa-report.json: no ${requiredCategory} functional test was recorded`
          );
        }
      }
      for (const observation of qa.accessibilityObservations) {
        if (observation.status !== "pass") {
          errors.push(
            `delivery/qa-report.json: ${observation.id} accessibility check is ${observation.status}`
          );
        }
      }
      for (const observation of qa.performanceObservations) {
        if (observation.status === "fail") {
          errors.push(`delivery/qa-report.json: ${observation.id} performance check fails`);
        }
      }

      const gates = qa.qualityGates;
      if (gates.publicationReady.status !== "passed") {
        errors.push(
          "delivery/qa-report.json: a ready verdict requires qualityGates.publicationReady to pass"
        );
      }
      for (const gateName of [
        "contentApproved",
        "designApproved",
        "visualQaPassed",
        "functionalQaPassed",
        "accessibilityReviewPassed"
      ]) {
        if (gates[gateName].status !== "passed") {
          errors.push(
            `delivery/qa-report.json: publication readiness requires ${gateName} to pass`
          );
        }
      }
      if (gates.contentApproved.status === "passed") {
        if (!contentIntegrity) {
          errors.push(
            "delivery/qa-report.json: contentApproved cannot pass without delivery/content-integrity.json"
          );
        } else if (contentIntegrity.publicationReadiness.status !== "ready") {
          errors.push(
            "delivery/qa-report.json: contentApproved cannot pass while content readiness is not ready"
          );
        }
      }
      if (gates.designApproved.status === "passed") {
        const artPath = path.join(workspace, "design", "art-direction.json");
        if (await pathExists(artPath)) {
          const art = await readJson(artPath);
          if (art.decision?.status !== "approved") {
            errors.push(
              "delivery/qa-report.json: designApproved cannot pass before art direction is approved"
            );
          }
        }
      }
    }

    if (qa.verdict === "already_ready") {
      errors.push("delivery/qa-report.json: invalid verdict");
    }
    const hasAcceptedIssues = qa.issues.some((issue) => issue.status === "accepted");
    if (qa.verdict === "ready" && hasAcceptedIssues) {
      errors.push(
        "delivery/qa-report.json: ready must not carry accepted issues; use ready_with_accepted_exceptions"
      );
    }
    if (qa.verdict === "ready_with_accepted_exceptions" && !hasAcceptedIssues) {
      errors.push(
        "delivery/qa-report.json: ready_with_accepted_exceptions requires a recorded accepted issue"
      );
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
          "experience/",
          "delivery/"
        ];
        if (
          output.audience === "internal" &&
          !internalPrefixes.some((prefix) => relative.startsWith(prefix))
        ) {
          errors.push(
            `${stageId} v${version}: internal output is outside internal/, inputs/, research/, strategy/, design/, experience/, or delivery/: ${output.path}`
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

const ARTIFACT_SCHEMAS = {
  "project.json": "project",
  "internal/findings.json": "finding",
  "research/client_profile.json": "client-profile",
  "inputs/asset-inventory.json": "asset-inventory",
  "research/business_profile.json": "business-profile",
  "research/business_analysis.json": "business-analysis",
  "strategy/brand_interpretation.json": "brand-interpretation",
  "design/art-direction.json": "art-direction",
  "experience/sitemap.json": "sitemap",
  "experience/user-flows.json": "user-flows",
  "experience/page-structure.json": "page-structure",
  "experience/content-requirements.json": "content-requirements",
  "design/design-tokens.json": "design-tokens",
  "design/typography.json": "typography",
  "design/color-palette.json": "color-palette",
  "design/layout-spec.json": "layout-spec",
  "design/components.json": "components",
  "design/interaction-spec.json": "interaction-spec",
  "delivery/content-integrity.json": "content-integrity",
  "delivery/qa-report.json": "qa-report"
};

function schemaId(name) {
  return `https://b2d.local/schemas/${name}.schema.json`;
}

function normalizeSchemaName(spec) {
  return path
    .basename(spec)
    .replace(/\.schema\.json$/i, "")
    .replace(/\.json$/i, "");
}

async function findWorkspaceRoot(filePath) {
  let current = path.dirname(filePath);
  while (true) {
    if (await pathExists(path.join(current, "project.json"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

function artifactSchemaName(workspace, filePath) {
  const relative = workspace
    ? path.relative(workspace, filePath).split(path.sep).join("/")
    : path.basename(filePath);
  if (ARTIFACT_SCHEMAS[relative]) return ARTIFACT_SCHEMAS[relative];
  if (/^internal\/stages\/[^/]+\/v\d+\/gate\.json$/.test(relative)) return "stage-gate";
  return null;
}

async function createAjvWithSchemas() {
  const ajv = new Ajv({ allErrors: true, strict: false, allowUnionTypes: true });
  for (const name of SCHEMA_NAMES) {
    const schema = await readJson(path.join(SCHEMA_DIR, `${name}.schema.json`));
    ajv.addSchema(schema, schema.$id);
  }
  return ajv;
}

async function validateJsonFile(schemaSpec, filePath) {
  const absoluteFile = path.resolve(filePath);
  if (!(await pathExists(absoluteFile))) {
    console.error(`FAIL ${absoluteFile}`);
    console.error(`  - file does not exist`);
    process.exit(1);
  }

  let data;
  try {
    data = await readJson(absoluteFile);
  } catch (error) {
    console.error(`FAIL ${absoluteFile}`);
    console.error(`  - invalid JSON: ${error.message}`);
    process.exit(1);
  }

  const ajv = await createAjvWithSchemas();
  let validate;
  let label;

  if (await pathExists(schemaSpec)) {
    const schemaPath = path.resolve(schemaSpec);
    try {
      const schema = await readJson(schemaPath);
      if (!schema.$id) throw new Error("schema has no $id");
      ajv.addSchema(schema, schema.$id);
      validate = ajv.getSchema(schema.$id);
      label = schemaPath;
    } catch (error) {
      console.error(`FAIL ${absoluteFile}`);
      console.error(`  - cannot load schema ${schemaPath}: ${error.message}`);
      process.exit(1);
    }
  } else {
    const name = normalizeSchemaName(schemaSpec);
    if (!SCHEMA_NAMES.includes(name)) {
      console.error(`Unknown schema "${schemaSpec}".`);
      console.error(`Available schemas: ${SCHEMA_NAMES.join(", ")}`);
      process.exit(1);
    }
    validate = ajv.getSchema(schemaId(name));
    label = name;
  }

  if (!validate) {
    console.error(`FAIL ${absoluteFile}`);
    console.error(`  - schema could not be compiled: ${schemaSpec}`);
    process.exit(1);
  }

  if (validate(data)) {
    console.log(`PASS ${absoluteFile} (${label})`);
    return;
  }

  console.error(`FAIL ${absoluteFile} (${label})`);
  for (const error of formatErrors(validate.errors)) console.error(`  - ${error}`);
  process.exit(1);
}

async function validateArtifact(filePath) {
  const absoluteFile = path.resolve(filePath);
  if (!(await pathExists(absoluteFile))) {
    console.error(`FAIL ${absoluteFile}`);
    console.error("  - artifact does not exist");
    process.exit(1);
  }
  const workspace = await findWorkspaceRoot(absoluteFile);
  const schemaName = artifactSchemaName(workspace, absoluteFile);
  if (!schemaName) {
    console.error(`FAIL ${absoluteFile}`);
    console.error("  - no schema is mapped for this artifact path");
    process.exit(1);
  }
  await validateJsonFile(schemaName, absoluteFile);
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    usage();
    return;
  }
  if (argv.includes("--schemas")) {
    const ajv = await createAjvWithSchemas();
    for (const name of SCHEMA_NAMES) ajv.getSchema(schemaId(name));
    console.log("Schemas compile successfully.");
    return;
  }

  const schemaIndex = argv.indexOf("--schema");
  const artifactIndex = argv.indexOf("--artifact");
  if (schemaIndex !== -1 || artifactIndex !== -1) {
    if (schemaIndex !== -1 && artifactIndex !== -1) {
      console.error("Use either --schema or --artifact, not both.");
      process.exit(1);
    }
    if (schemaIndex !== -1) {
      const schemaSpec = argv[schemaIndex + 1];
      const file = argv[schemaIndex + 2];
      if (!schemaSpec || !file) {
        console.error("--schema requires <name|schema-file> <json-file>");
        process.exit(1);
      }
      await validateJsonFile(schemaSpec, file);
      return;
    }
    const file = argv[artifactIndex + 1];
    if (!file) {
      console.error("--artifact requires a JSON file path");
      process.exit(1);
    }
    await validateArtifact(file);
    return;
  }

  const validators = await buildValidator();
  let workspaces = [];

  if (argv.includes("--all")) {
    const index = argv.indexOf("--all");
    const root = path.resolve(
      argv[index + 1] ??
        process.env.B2D_PROJECTS_ROOT ??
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
