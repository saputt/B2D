#!/usr/bin/env node
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCENARIO_DIR = path.join(FRAMEWORK_ROOT, "tests", "scenarios");
const KEEP = process.argv.includes("--keep");
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nH0AAAAASUVORK5CYII=",
  "base64"
);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

function iso(offsetSeconds = 0) {
  return new Date(Date.now() + offsetSeconds * 1000).toISOString();
}

function slugFor(name) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function writeAssetSource(directory, asset) {
  const target = path.join(directory, asset.filename);
  if (path.extname(asset.filename).toLowerCase() === ".png") {
    // Keep each fixture byte-distinct so the duplicate check does not collapse assets.
    await writeFile(target, Buffer.concat([PNG_1X1, Buffer.from(`\n${asset.filename}\n`)]));
  } else {
    await writeFile(target, `# ${asset.filename}\n\n${asset.description}\n`, "utf8");
  }
  return target;
}

async function planFor(categoryKey) {
  const { stdout } = await run(process.execPath, [
    path.join(FRAMEWORK_ROOT, "scripts", "interview-plan.mjs"),
    "--category",
    categoryKey,
    "--format",
    "plan"
  ]);
  return JSON.parse(stdout);
}

async function checkAdaptivity(scenario) {
  const plan = await planFor(scenario.categoryKey);
  const ids = plan.remaining.map((item) => item.id);
  for (const topic of scenario.expectedAdaptiveTopics) {
    assert(ids.includes(topic), `${scenario.id}: planner is missing expected topic "${topic}"`);
  }
  for (const topic of scenario.excludedTopics ?? []) {
    assert(!ids.includes(topic), `${scenario.id}: planner wrongly includes "${topic}"`);
  }
  const { stdout } = await run(process.execPath, [
    path.join(FRAMEWORK_ROOT, "scripts", "interview-plan.mjs"),
    "--category",
    scenario.categoryKey,
    "--known",
    scenario.expectedAdaptiveTopics.join(","),
    "--format",
    "plan"
  ]);
  const filtered = JSON.parse(stdout);
  for (const topic of scenario.expectedAdaptiveTopics) {
    assert(
      !filtered.remaining.some((item) => item.id === topic),
      `${scenario.id}: planner repeats a known topic "${topic}"`
    );
  }
}

function buildClientProfile(scenario, projectId, now) {
  return {
    schemaVersion: "1.0.0",
    projectId,
    collectedAt: now,
    updatedAt: now,
    businessName: scenario.businessName,
    businessCategory: scenario.category,
    businessLocation: scenario.location,
    websiteGoal: scenario.websiteGoal,
    requestedScope: scenario.requestedScope,
    primaryContact: scenario.primaryContact,
    decisionMaker: scenario.decisionMaker,
    existingWebsite: scenario.existingWebsite,
    socialMedia: scenario.socialMedia ?? [],
    existingAssetsSummary:
      scenario.assets.length === 0
        ? "No assets supplied yet"
        : scenario.assets.map((asset) => `${asset.category}: ${asset.description}`).join("; "),
    deadline: null,
    budget: null,
    preferredChannel: null,
    additionalNotes: null,
    unknowns: scenario.unknowns,
    assumptions: scenario.assumptions ?? []
  };
}

function buildBusinessProfile(scenario, projectId, now) {
  const defaults = {
    businessModel: null,
    productsServices: [],
    uniqueSellingProposition: null,
    targetAudience: [],
    customerProblems: [],
    marketPositioning: null,
    brandPerception: { current: null, desired: null },
    websiteObjectives: [],
    primaryConversion: null,
    functionalRequirements: [],
    currentState: null,
    desiredState: null
  };
  const profile = scenario.profile ?? {};
  return {
    schemaVersion: "1.0.0",
    projectId,
    updatedAt: now,
    ...defaults,
    ...profile,
    brandPerception: {
      ...defaults.brandPerception,
      ...(profile.brandPerception ?? {})
    },
    assumptions: profile.assumptions ?? scenario.assumptions ?? [],
    unknowns: profile.unknowns ?? scenario.unknowns,
    sources: [
      {
        type: "client_statement",
        reference: "internal/stages/P1-discovery/v1/discovery-notes.md",
        capturedAt: now
      }
    ]
  };
}

function clientBrief(scenario, projectId) {
  const line = (value) => (value === null || value === undefined ? "Unknown" : value);
  return `# Client Brief — ${scenario.businessName}

## Snapshot
- Business: ${scenario.businessName}
- Project: ${projectId}
- Category: ${line(scenario.category)}
- Location: ${line(scenario.location)}
- Primary contact: ${line(scenario.primaryContact)}
- Decision maker: ${line(scenario.decisionMaker)}

## Request
- Website goal: ${line(scenario.websiteGoal)}
- Requested scope: ${line(scenario.requestedScope)}
- Explicit non-goals: To be confirmed.

## Success criteria
- To be confirmed with the client.

## Constraints
- Deadline: Unknown
- Budget: Unknown
- Technical, legal, or brand constraints: Unknown

## Supplied materials
${
  scenario.assets.length === 0
    ? "- None supplied yet."
    : scenario.assets.map((asset) => `- ${asset.category}: ${asset.description}`).join("\n")
}

## Facts, assumptions, and unknowns
- Facts established in this conversation:
${scenario.assumptions.map((item) => `  - ${item}`).join("\n") || "  - None recorded."}
- Assumptions the client stated: See above; all are unconfirmed.
- Unknowns:
${scenario.unknowns.map((item) => `  - ${item}`).join("\n")}
`;
}

function discoveryReport(scenario) {
  const line = (value) => (value === null || value === undefined ? "Unknown" : value);
  const profile = scenario.profile;
  const list = (items) => (items.length ? items.map((item) => `- ${item}`).join("\n") : "- Unknown");
  return `# Business Discovery — ${scenario.businessName}

## Snapshot
- What the business does: ${line(profile.businessModel)}
- Business model: ${line(profile.businessModel)}
- Location and service area: ${line(scenario.location)}

## Offer
- Products/services and priority:
${list(profile.productsServices.map((item) => item.name))}
- Pricing or range: ${line(profile.productsServices[0]?.priceOrRange ?? null)}

## Customers
- Primary audience:
${list(profile.targetAudience.map((item) => item.segment))}
- Problems and needs:
${list(profile.customerProblems)}

## Positioning
- Differentiators: ${line(profile.uniqueSellingProposition)}
- Market positioning: ${line(profile.marketPositioning)}
- Current perception: ${line(profile.brandPerception.current)}
- Desired perception: ${line(profile.brandPerception.desired)}

## Website
- Objectives:
${list(profile.websiteObjectives)}
- Primary conversion: ${line(profile.primaryConversion)}
- Required functions:
${list(profile.functionalRequirements.map((item) => item.requirement))}
- Explicit non-goals: To be confirmed.

## Facts, assumptions, and unknowns
- Confirmed facts: None beyond the client's direct statements.
- Observed but unconfirmed: All client statements above.
- Assumptions (labelled):
${list(scenario.assumptions ?? [])}
- Unknowns:
${list(profile.unknowns ?? scenario.unknowns)}

## Sources
- internal/stages/P1-discovery/v1/discovery-notes.md (client interview)
`;
}

async function writeP0(workspace, scenario, projectId, now) {
  const stageDir = path.join(workspace, "internal", "stages", "P0-intake", "v1");
  await mkdir(stageDir, { recursive: true });
  await writeFile(
    path.join(stageDir, "intake.md"),
    `# P0 Intake — ${scenario.businessName}\n\nStructured intake facts are in research/client_profile.json and inputs/client-brief.md.\n\nUnknowns: ${scenario.unknowns.join(", ")}.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "engagement.md"),
    `# Engagement — ${scenario.businessName}\n\nScope: ${scenario.requestedScope ?? "Unknown"}\n\nGoal: ${scenario.websiteGoal ?? "Unknown"}\n\nApproval authority: ${scenario.decisionMaker ?? "Unknown"}.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "open-questions.md"),
    `# Open Questions\n\n${scenario.unknowns.map((item) => `- ${item}`).join("\n")}\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P0",
    version: 1,
    revisionOf: null,
    status: "approved",
    inputs: [
      { path: "project.json", kind: "project_manifest" }
    ],
    outputs: [
      { path: "research/client_profile.json", audience: "internal" },
      { path: "inputs/client-brief.md", audience: "internal" },
      { path: "inputs/asset-inventory.json", audience: "internal" },
      { path: "internal/stages/P0-intake/v1/intake.md", audience: "internal" },
      { path: "internal/stages/P0-intake/v1/engagement.md", audience: "internal" },
      { path: "internal/stages/P0-intake/v1/open-questions.md", audience: "internal" },
      { path: "client/brief/intake-confirmation.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "required-fields", status: "pass" },
        { id: "asset-provenance", status: "pass" },
        { id: "no-design-solutions", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: "Synthetic test approver",
      approvedAt: now,
      notes: "Test fixture only; not a real client approval."
    },
    openIssues: scenario.unknowns,
    nextStage: "P1"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  const clientDir = path.join(workspace, "client", "brief");
  await mkdir(clientDir, { recursive: true });
  await writeFile(
    path.join(clientDir, "intake-confirmation.md"),
    `> **Status:** DRAFT — for client review\n> **Version:** 1\n> **Based on:** P0 intake v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Intake Confirmation — ${scenario.businessName}\n\nPlease confirm the scope, facts, and open questions in this document.\n`,
    "utf8"
  );
}

async function writeP1(workspace, scenario, now) {
  const stageDir = path.join(workspace, "internal", "stages", "P1-discovery", "v1");
  await mkdir(stageDir, { recursive: true });
  await writeFile(
    path.join(stageDir, "interview-plan.md"),
    `# Interview Plan — ${scenario.businessName}\n\nCategory: ${scenario.categoryKey}\n\nAdaptive topics: ${scenario.expectedAdaptiveTopics.join(", ")}.\n\nSkipped or deferred: ${(scenario.excludedTopics ?? []).join(", ") || "none"}.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "discovery-notes.md"),
    `# Discovery Notes — ${scenario.businessName}\n\nDate: ${now}\nSpeaker: ${scenario.decisionMaker ?? "Unknown"}\n\nClient statements are observed, not independently verified.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "discovery-synthesis.md"),
    `# Discovery Synthesis — ${scenario.businessName}\n\nSee research/business_profile.json and research/discovery-report.md.\n\nUnknowns: ${((scenario.profile.unknowns ?? scenario.unknowns)).join(", ")}.\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P1",
    version: 1,
    revisionOf: null,
    status: "in_review",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P0-intake/v1/gate.json", kind: "approval" }
    ],
    outputs: [
      { path: "research/business_profile.json", audience: "internal" },
      { path: "research/discovery-report.md", audience: "internal" },
      { path: "internal/stages/P1-discovery/v1/interview-plan.md", audience: "internal" },
      { path: "internal/stages/P1-discovery/v1/discovery-notes.md", audience: "internal" },
      { path: "internal/stages/P1-discovery/v1/discovery-synthesis.md", audience: "internal" },
      { path: "client/brief/discovery-summary.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "dimensions-addressed", status: "pass" },
        { id: "evidence-status", status: "pass" },
        { id: "no-invented-facts", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: null,
      approvedAt: null,
      notes: null
    },
    openIssues: scenario.profile.unknowns ?? scenario.unknowns,
    nextStage: "P2"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "brief", "discovery-summary.md"),
    `> **Status:** DRAFT — for client review\n> **Version:** 1\n> **Based on:** P1 discovery v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Discovery Summary — ${scenario.businessName}\n\nPlease confirm the business model, offer, audience, positioning, website objectives, and open questions.\n`,
    "utf8"
  );
}

async function runScenario(scenario) {
  const projectId = slugFor(scenario.businessName);
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), `b2d-${scenario.id}-`));
  const workspace = path.join(tmpRoot, projectId);
  const now = iso();

  await run(process.execPath, [
    path.join(FRAMEWORK_ROOT, "scripts", "new-client.mjs"),
    projectId,
    scenario.businessName,
    "--root",
    tmpRoot
  ]);
  assert(await exists(path.join(workspace, "project.json")), `${scenario.id}: project.json missing`);

  const assetSourceDir = path.join(tmpRoot, "sources");
  await mkdir(assetSourceDir, { recursive: true });
  if (scenario.assets.length === 0) {
    await writeFile(
      path.join(workspace, "inputs", "asset-inventory.json"),
      `${JSON.stringify(
        {
          schemaVersion: "1.0.0",
          projectId,
          updatedAt: now,
          assets: []
        },
        null,
        2
      )}\n`,
      "utf8"
    );
  }
  for (const asset of scenario.assets) {
    const source = await writeAssetSource(assetSourceDir, asset);
    const args = [
      path.join(FRAMEWORK_ROOT, "scripts", "asset-add.mjs"),
      workspace,
      source,
      "--category",
      asset.category,
      "--description",
      asset.description,
      "--source-type",
      "client_upload"
    ];
    if (asset.inspected) {
      args.push("--inspected", "--method", asset.inspectionMethod);
    } else {
      args.push("--method", "none");
    }
    await run(process.execPath, args);
  }

  const inventory = await readJson(path.join(workspace, "inputs", "asset-inventory.json"));
  assert(
    inventory.assets.length === scenario.assets.length,
    `${scenario.id}: expected ${scenario.assets.length} assets, found ${inventory.assets.length}`
  );
  const originalNames = inventory.assets.map((asset) => asset.originalFilename).sort();
  const expectedNames = scenario.assets.map((asset) => asset.filename).sort();
  assert(
    JSON.stringify(originalNames) === JSON.stringify(expectedNames),
    `${scenario.id}: original filenames were not preserved`
  );
  if (scenario.id === "no-logo") {
    assert(
      !inventory.assets.some((asset) => asset.category === "logo"),
      "no-logo: inventory must not contain a logo"
    );
  }

  const clientProfile = buildClientProfile(scenario, projectId, now);
  await writeFile(
    path.join(workspace, "research", "client_profile.json"),
    `${JSON.stringify(clientProfile, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "inputs", "client-brief.md"),
    clientBrief(scenario, projectId),
    "utf8"
  );

  const businessProfile = buildBusinessProfile(scenario, projectId, now);
  await writeFile(
    path.join(workspace, "research", "business_profile.json"),
    `${JSON.stringify(businessProfile, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "research", "discovery-report.md"),
    discoveryReport(scenario),
    "utf8"
  );

  await writeP0(workspace, scenario, projectId, now);
  await writeP1(workspace, scenario, now);

  const projectFile = path.join(workspace, "project.json");
  const project = await readJson(projectFile);
  project.updatedAt = now;
  project.currentStage = "P1";
  project.stages.P0 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P1 = {
    status: "in_review",
    currentVersion: 1,
    approvedVersion: 0,
    startedAt: now
  };
  await writeFile(projectFile, `${JSON.stringify(project, null, 2)}\n`, "utf8");

  const findings = {
    schemaVersion: "1.0.0",
    projectId,
    findings: [
      {
        id: "F-001",
        stage: "P0",
        category: "scope",
        statement: `${scenario.businessName} requested: ${scenario.requestedScope ?? "scope not yet confirmed"}.`,
        sources: [
          {
            type: "client_statement",
            reference: "research/client_profile.json",
            capturedAt: now
          }
        ],
        evidenceStatus: "observed",
        confidence: "medium",
        designImplication: "Scope shapes page structure and the content to collect.",
        clientFacing: true,
        recordedAt: now
      },
      {
        id: "F-002",
        stage: "P1",
        category: "offer",
        statement:
          businessProfile.productsServices[0]?.name
            ? `The primary offer is ${businessProfile.productsServices[0].name}.`
            : "The primary offer is not yet known.",
        sources: [
          {
            type: "client_statement",
            reference: "internal/stages/P1-discovery/v1/discovery-notes.md",
            capturedAt: now
          }
        ],
        evidenceStatus: businessProfile.productsServices[0] ? "observed" : "unknown",
        confidence: businessProfile.productsServices[0] ? "medium" : "low",
        designImplication: "The primary offer determines the home page hierarchy.",
        clientFacing: true,
        recordedAt: now
      }
    ]
  };
  await writeFile(
    path.join(workspace, "internal", "findings.json"),
    `${JSON.stringify(findings, null, 2)}\n`,
    "utf8"
  );

  await checkAdaptivity(scenario);
  const { stdout, stderr } = await run(process.execPath, [
    path.join(FRAMEWORK_ROOT, "scripts", "validate.mjs"),
    workspace
  ]);
  assert(stdout.includes("PASS"), `${scenario.id}: validator did not pass\n${stdout}\n${stderr}`);

  const profile = await readJson(path.join(workspace, "research", "client_profile.json"));
  assert(profile.projectId === projectId, `${scenario.id}: client profile projectId mismatch`);
  for (const unknown of scenario.unknowns) {
    assert(
      profile.unknowns.includes(unknown),
      `${scenario.id}: client profile is missing unknown "${unknown}"`
    );
  }
  if (scenario.id === "incomplete-information") {
    assert(profile.businessLocation === null, "incomplete: location must stay null");
    assert(profile.websiteGoal === null, "incomplete: goal must stay null");
    assert(profile.decisionMaker === null, "incomplete: decision maker must stay null");
  }
  if (scenario.id === "instagram-only") {
    assert(profile.existingWebsite === null, "instagram-only: no website should be invented");
    assert(
      profile.socialMedia.some((item) => item.platform === "Instagram"),
      "instagram-only: Instagram source missing"
    );
    assert(
      inventory.assets.every((asset) => asset.category === "product_photo"),
      "instagram-only: only supplied photos should be present"
    );
  }

  const business = await readJson(path.join(workspace, "research", "business_profile.json"));
  assert(business.projectId === projectId, `${scenario.id}: business profile projectId mismatch`);
  assert(
    business.unknowns.length > 0,
    `${scenario.id}: business profile should record at least one unknown`
  );

  console.log(`PASS ${scenario.id} (${scenario.businessName})`);
  if (!KEEP) await rm(tmpRoot, { recursive: true, force: true });
  else console.log(`  kept: ${tmpRoot}`);
}

async function main() {
  const entries = (await readdir(SCENARIO_DIR))
    .filter((name) => name.endsWith(".json"))
    .sort();
  const scenarios = [];
  for (const entry of entries) {
    scenarios.push(await readJson(path.join(SCENARIO_DIR, entry)));
  }
  assert(scenarios.length >= 6, "Expected at least six scenarios");

  let failed = 0;
  for (const scenario of scenarios) {
    try {
      await runScenario(scenario);
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${scenario.id}: ${error.message}`);
    }
  }

  if (failed > 0) {
    console.error(`\n${failed} scenario(s) failed.`);
    process.exit(1);
  }
  console.log(`\n${scenarios.length} scenarios passed.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
