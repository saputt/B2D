#!/usr/bin/env node
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { deflateSync } from "node:zlib";

const run = promisify(execFile);
const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCENARIO_DIR = path.join(FRAMEWORK_ROOT, "tests", "scenarios");
const KEEP = process.argv.includes("--keep");
const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nH0AAAAASUVORK5CYII=",
  "base64"
);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuffer = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function makePng(width, height, rgb) {
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const offset = y * (width * 3 + 1);
    rows[offset] = 0;
    for (let x = 0; x < width; x += 1) {
      const pixel = offset + 1 + x * 3;
      rows[pixel] = rgb[0];
      rows[pixel + 1] = rgb[1];
      rows[pixel + 2] = rgb[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(rows)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}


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
    revenuePriorities: [],
    uniqueSellingProposition: null,
    differentiation: null,
    targetAudience: [],
    customerBehavior: [],
    customerProblems: [],
    marketPositioning: null,
    brandPerception: { current: null, desired: null },
    websiteObjectives: [],
    primaryConversion: null,
    operationalConstraints: [],
    contentManagement: { requirements: [], status: "unknown" },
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
    status: "approved",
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
      approvedBy: "Synthetic test approver",
      approvedAt: now,
      notes: "Test fixture only; not a real client approval."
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

async function writeP2(workspace, scenario, projectId, now) {
  const stageDir = path.join(workspace, "internal", "stages", "P2-research", "v1");
  await mkdir(stageDir, { recursive: true });

  const hasPhoto = scenario.assets.some((asset) =>
    ["business_photo", "product_photo"].includes(asset.category)
  );
  const hasLogo = scenario.assets.some((asset) => asset.category === "logo");
  const offer = scenario.profile.productsServices?.[0]?.name ?? null;
  const audience = scenario.profile.targetAudience?.[0]?.segment ?? null;
  const conversion = scenario.profile.primaryConversion ?? null;

  const source = (type, reference, note = null) => ({ type, reference, accessedAt: now, note });
  const findings = [];
  const add = (finding) => {
    findings.push({
      id: `R-${String(findings.length + 1).padStart(3, "0")}`,
      business_implication:
        finding.business_implication ??
        "Informs the business decision this research question was meant to support.",
      ...finding
    });
    return findings[findings.length - 1].id;
  };

  const offerId = offer
    ? add({
        dimension: "products_services",
        finding: `The primary offer is ${offer}.`,
        evidence_status: "observed",
        source: source(
          "interview",
          "internal/stages/P1-discovery/v1/discovery-notes.md#offer",
          "Client statement; not independently verified."
        ),
        confidence: "medium",
        reasoning:
          "The client named this offer during discovery. No independent menu or price source was supplied.",
        design_implication:
          "The offer should be understandable from the first screen, with supporting detail available nearby."
      })
    : add({
        dimension: "products_services",
        finding: "The primary offer is not yet known.",
        evidence_status: "unknown",
        source: source("unavailable", "No product or service information was supplied"),
        confidence: "low",
        reasoning: "Neither the client nor any supplied material identified a primary offer.",
        design_implication: "Content structure cannot be decided until the offer is confirmed."
      });

  const audienceId = audience
    ? add({
        dimension: "audience_culture",
        finding: `The client identifies ${audience} as a primary audience.`,
        evidence_status: "observed",
        source: source(
          "interview",
          "internal/stages/P1-discovery/v1/discovery-notes.md#audience",
          "Client description; no audience research supplied."
        ),
        confidence: "medium",
        reasoning:
          "This is a client-stated segment. Its size, needs, and behaviour are not independently measured.",
        design_implication:
          "Content should address this segment's stated needs, while avoiding invented demographics."
      })
    : add({
        dimension: "audience_culture",
        finding: "No audience segment has been confirmed.",
        evidence_status: "unknown",
        source: source("unavailable", "No audience information was supplied"),
        confidence: "low",
        reasoning: "No client statement or independent source identifies an audience.",
        design_implication: "Messaging and prioritisation must wait for a confirmed audience."
      });

  const experienceId = conversion
    ? add({
        dimension: "customer_experience",
        finding: `The intended primary conversion is: ${conversion}.`,
        evidence_status: "observed",
        source: source(
          "interview",
          "internal/stages/P1-discovery/v1/discovery-notes.md#conversion",
          "Client-stated objective."
        ),
        confidence: "medium",
        reasoning:
          "The client named this action, but no journey data or analytics confirms current behaviour.",
        design_implication:
          "The conversion path should be identifiable and reachable, without prescribing a specific component."
      })
    : add({
        dimension: "customer_experience",
        finding: "The intended primary conversion is not yet known.",
        evidence_status: "unknown",
        source: source("unavailable", "No conversion objective was supplied"),
        confidence: "low",
        reasoning: "Without a stated objective, the current and desired journeys cannot be compared.",
        design_implication: "Journey decisions must wait for a confirmed objective."
      });

  const physicalId = hasPhoto
    ? add({
        dimension: "physical_environment",
        finding:
          "Supplied photographs show part of the physical environment, including the atmosphere the client chose to present.",
        evidence_status: "observed",
        source: source(
          "supplied_asset",
          "inputs/asset-inventory.json#business_photo",
          "Only the framed contents of the supplied photographs are visible."
        ),
        confidence: "medium",
        reasoning:
          "The photographs are client-supplied and show selected views, not the whole premises or typical conditions.",
        design_implication:
          "The site can reflect the presented atmosphere, but should not claim features that were not photographed."
      })
    : add({
        dimension: "physical_environment",
        finding: "No physical environment evidence was supplied.",
        evidence_status: "unknown",
        source: source("unavailable", "No interior, exterior, or storefront photographs"),
        confidence: "low",
        reasoning: "Without photographs or a site description, the physical environment cannot be assessed.",
        design_implication: "The physical setting cannot inform content or imagery yet."
      });

  const identityId = hasLogo
    ? add({
        dimension: "existing_visual_identity",
        finding: "A logo file was supplied and is the only confirmed identity asset.",
        evidence_status: "observed",
        source: source(
          "supplied_asset",
          "inputs/asset-inventory.json#logo",
          "The file exists; no brand guidelines were supplied."
        ),
        confidence: "high",
        reasoning:
          "The asset inventory records a copied logo file. Typography, colour usage, and guidelines remain unverified.",
        design_implication:
          "The logo must be preserved as supplied; broader identity decisions belong to a later stage."
      })
    : add({
        dimension: "existing_visual_identity",
        finding: "No logo or brand guideline file was supplied.",
        evidence_status: "unknown",
        source: source("unavailable", "No logo or identity asset in the inventory"),
        confidence: "low",
        reasoning: "The absence of a supplied file does not prove no identity exists elsewhere.",
        design_implication: "Identity work must not assume an existing mark or invent one."
      });

  const marketId = add({
    dimension: "market_competitors",
    finding: "No competitor was researched because the fixtures supply no identifying details.",
    evidence_status: "unknown",
    source: source(
      "unavailable",
      "No competitor names, locations, or URLs were supplied",
      "Fixture limitation, not a finding about the market."
    ),
    confidence: "low",
    reasoning:
      "Competitor research requires identifying information. Inventing comparables would violate the evidence policy.",
    design_implication: "Positioning cannot be benchmarked against competitors yet."
  });

  const dimensionSummary = (summary, ids) => ({ summary, findingIds: ids });

  const analysis = {
    schemaVersion: "1.0.0",
    projectId,
    researchedAt: now,
    executiveSummary: `${scenario.businessName} has a client-stated offer and audience, but independent market evidence is limited to supplied materials. Competitor research was not possible without identifying details, so conclusions remain provisional.`,
    dimensions: {
      physical_environment: dimensionSummary(
        hasPhoto ? "Partially observed through supplied photographs." : null,
        [physicalId]
      ),
      products_services: dimensionSummary(offer ? `Primary offer: ${offer}.` : null, [offerId]),
      customer_experience: dimensionSummary(
        conversion ? `Intended conversion: ${conversion}.` : null,
        [experienceId]
      ),
      existing_visual_identity: dimensionSummary(
        hasLogo ? "A logo file was supplied; other identity elements are unverified." : null,
        [identityId]
      ),
      market_competitors: dimensionSummary(null, [marketId]),
      audience_culture: dimensionSummary(
        audience ? `Client-stated audience: ${audience}.` : null,
        [audienceId]
      )
    },
    findings,
    unknownInformation: [
      {
        dimension: "market_competitors",
        item: "Competitor set, positioning, and pricing",
        impact: "Differentiation cannot be evidence-based yet."
      },
      {
        dimension: "audience_culture",
        item: "Audience size, behaviour, and needs beyond the client statement",
        impact: "Messaging priorities remain provisional."
      }
    ],
    opportunities: [
      {
        opportunity: "Make the confirmed offer and audience immediately legible.",
        findingIds: [offerId, audienceId],
        designImplication:
          "Information architecture should answer what is offered and for whom before secondary detail."
      },
      {
        opportunity: "Clarify the single intended conversion path.",
        findingIds: [experienceId, offerId],
        designImplication:
          "The conversion action should be reachable from the pages where the decision is made."
      }
    ],
    designConstraints: [
      {
        constraint: "Do not assume competitor positioning.",
        findingIds: [marketId],
        reason: "No competitor identifiers were supplied, so comparisons would be fabricated."
      },
      {
        constraint: "Do not invent brand identity elements.",
        findingIds: [identityId],
        reason: hasLogo
          ? "Only a logo file exists; no guidelines confirm typography or colour rules."
          : "No identity asset was supplied."
      }
    ],
    limitations: [
      "Fixture data is synthetic and represents no real client.",
      "No competitor identifiers were available, so market research was not performed.",
      "No analytics, reviews, or independent audience data were supplied.",
      "Source access dates reflect fixture generation, not live retrieval."
    ]
  };

  await writeFile(
    path.join(workspace, "research", "business_analysis.json"),
    `${JSON.stringify(analysis, null, 2)}\n`,
    "utf8"
  );

  await writeFile(
    path.join(workspace, "research", "research-report.md"),
    `# Business Research — ${scenario.businessName}

## Executive summary
${analysis.executiveSummary}

## Business observations
- Physical environment: ${analysis.dimensions.physical_environment.summary ?? "Unknown"}
- Products and services: ${analysis.dimensions.products_services.summary ?? "Unknown"}
- Customer experience: ${analysis.dimensions.customer_experience.summary ?? "Unknown"}
- Existing visual identity: ${analysis.dimensions.existing_visual_identity.summary ?? "Unknown"}
- Market and competitors: Unknown; no comparable was supplied.
- Audience and culture: ${analysis.dimensions.audience_culture.summary ?? "Unknown"}

## Evidence-backed findings
${findings
  .map(
    (item) =>
      `- **${item.id}** (${item.dimension}, ${item.evidence_status}, confidence ${item.confidence}): ${item.finding}`
  )
  .join("\n")}

## Unknown information
${analysis.unknownInformation.map((item) => `- ${item.dimension}: ${item.item} — ${item.impact}`).join("\n")}

## Business opportunities
${analysis.opportunities.map((item) => `- ${item.opportunity} (${item.findingIds.join(", ")})`).join("\n")}

## Design constraints
${analysis.designConstraints.map((item) => `- ${item.constraint} (${item.findingIds.join(", ")})`).join("\n")}

## Research limitations
${analysis.limitations.map((item) => `- ${item}`).join("\n")}
`,
    "utf8"
  );

  await writeFile(
    path.join(stageDir, "research-plan.md"),
    `# Research Plan — ${scenario.businessName}\n\nQuestions are tied to content and conversion decisions. Sources: supplied assets, P1 discovery notes, and (where identifiers exist) public competitor sites. No competitor identifiers were supplied in this fixture.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "source-inventory.md"),
    `# Source Inventory — ${scenario.businessName}\n\n| Source | Reference | Accessed | Reliability | Use |\n| --- | --- | --- | --- | --- |\n| P1 interview notes | internal/stages/P1-discovery/v1/discovery-notes.md | ${now} | Client statement | Offer, audience, conversion |\n| Supplied assets | inputs/asset-inventory.json | ${now} | Client-supplied | Physical and identity observations |\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "research-log.md"),
    `# Research Log — ${scenario.businessName}\n\n- Reviewed P1 notes and supplied assets.\n- No competitor identifiers were available; competitor research skipped.\n- No contradictions were found between sources.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "competitor-analysis.md"),
    `# Competitor Analysis — ${scenario.businessName}\n\nNo competitors were researched because no names, locations, or URLs were supplied. Recording the gap rather than inventing comparables.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "market-and-audience.md"),
    `# Market and Audience — ${scenario.businessName}\n\nAudience is limited to the client-stated segment. No independent demand, geographic, or cultural data was supplied, so those conclusions are withheld.\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P2",
    version: 1,
    revisionOf: null,
    status: "approved",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P1-discovery/v1/gate.json", kind: "approval" },
      { path: "research/client_profile.json", kind: "research_source" },
      { path: "research/business_profile.json", kind: "research_source" }
    ],
    outputs: [
      { path: "research/business_analysis.json", audience: "internal" },
      { path: "research/research-report.md", audience: "internal" },
      { path: "internal/stages/P2-research/v1/research-plan.md", audience: "internal" },
      { path: "internal/stages/P2-research/v1/source-inventory.md", audience: "internal" },
      { path: "internal/stages/P2-research/v1/research-log.md", audience: "internal" },
      { path: "internal/stages/P2-research/v1/competitor-analysis.md", audience: "internal" },
      { path: "internal/stages/P2-research/v1/market-and-audience.md", audience: "internal" },
      { path: "client/brief/research-summary.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "sources-have-access-dates", status: "pass" },
        { id: "evidence-status-honest", status: "pass" },
        { id: "no-fabricated-competitors", status: "pass" },
        { id: "no-premature-design-decisions", status: "pass" },
        { id: "dimensions-addressed-or-unknown", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: "Synthetic test approver",
      approvedAt: now,
      notes: "Test fixture only; not a real client approval."
    },
    openIssues: analysis.unknownInformation.map((item) => item.item),
    nextStage: "P3"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "brief", "research-summary.md"),
    `> **Status:** DRAFT — for client review\n> **Version:** 1\n> **Based on:** P2 research v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Research Summary — ${scenario.businessName}\n\nThis summary contains only sourced findings. Competitor and audience research were limited by the information supplied; the full report records those limitations.\n`,
    "utf8"
  );

  return analysis;
}

async function writeP3(workspace, scenario, projectId, now, analysis) {
  const stageDir = path.join(workspace, "internal", "stages", "P3-brand", "v1");
  await mkdir(stageDir, { recursive: true });

  const findingId = (dimension) =>
    analysis.findings.find((item) => item.dimension === dimension)?.id ??
    analysis.findings[0].id;
  const offerId = findingId("products_services");
  const audienceId = findingId("audience_culture");
  const experienceId = findingId("customer_experience");
  const physicalId = findingId("physical_environment");
  const identityId = findingId("existing_visual_identity");

  const hasLogo = scenario.assets.some((asset) => asset.category === "logo");
  const desired = scenario.profile.brandPerception?.desired ?? null;
  const current = scenario.profile.brandPerception?.current ?? null;
  const offer = scenario.profile.productsServices?.[0]?.name ?? null;
  const audience = scenario.profile.targetAudience?.[0]?.segment ?? null;

  const interpretation = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    brandEssence: {
      statement: offer
        ? `The business should stand for ${offer.toLowerCase()} delivered with care.`
        : "The brand essence cannot be defined until the offer is confirmed.",
      evidenceStatus: offer ? "inferred" : "unknown",
      findingIds: [offerId, audienceId],
      reasoning:
        "Derived from client-stated offer and audience; no independent brand research was supplied."
    },
    personality: {
      dominant: [
        {
          attribute: "Attentive",
          evidenceStatus: "inferred",
          findingIds: [audienceId],
          reasoning: "A proposed behaviour, not a measured customer perception."
        }
      ],
      emotional: [
        {
          attribute: "Reassured",
          evidenceStatus: "inferred",
          findingIds: [experienceId],
          reasoning: "Follows the stated conversion intent; remains a proposal."
        }
      ]
    },
    desiredPerception: {
      statement: desired ?? "Desired perception has not been confirmed.",
      source: desired ? "client_desired" : "b2d_proposed",
      evidenceStatus: desired ? "observed" : "unknown",
      findingIds: [audienceId],
      reasoning: "The client stated this ambition; it is not independently verified."
    },
    positioning: {
      category: scenario.category,
      promise: scenario.profile.uniqueSellingProposition ?? "Promise not yet established.",
      difference: scenario.profile.marketPositioning ?? "Differentiation not yet established.",
      proofPoints: scenario.profile.productsServices?.map((item) => item.name) ?? [],
      evidenceStatus: scenario.profile.marketPositioning ? "inferred" : "unknown",
      findingIds: [offerId, audienceId],
      reasoning:
        "Positioning follows the discovery profile. No competitor measurement confirms the difference."
    },
    currentIdentity: {
      summary: hasLogo
        ? `${current ?? "A local business"} with a supplied logo and limited identity assets.`
        : `${current ?? "A local business"} with no supplied logo or brand guidelines.`,
      visualCues: hasLogo ? ["Supplied logo", "Client photography"] : ["Client photography only"],
      assetReferences: ["inputs/asset-inventory.json"],
      evidenceStatus: "observed",
      findingIds: [identityId]
    },
    currentPerception: {
      statement: current
        ? `The client describes current customer perception as: ${current}.`
        : null,
      evidenceStatus: current ? "observed" : "unknown",
      findingIds: [identityId, audienceId],
      reasoning: current
        ? "This is the client's account of customer perception. No customer interviews or review analysis confirm it."
        : "No customer perception evidence was supplied; the gap is recorded rather than filled."
    },
    desiredIdentity: {
      summary: desired,
      relationshipToCurrent: desired ? "evolve" : "undetermined",
      evidenceStatus: desired ? "observed" : "unknown",
      findingIds: [identityId],
      note: desired
        ? "Client-stated ambition; confirm before P4 treats it as a constraint."
        : "The client has not confirmed a desired identity."
    },
    b2dInterpretation: {
      summary: offer
        ? `B2D interprets the brand as a dependable local provider centred on ${offer.toLowerCase()}.`
        : "B2D cannot propose a brand interpretation without a confirmed offer.",
      rationale:
        "Connects the client-stated offer and audience to a positioning that does not rely on invented proof.",
      evidenceStatus: offer ? "inferred" : "unknown",
      findingIds: [offerId, audienceId]
    },
    visualOpportunities: [
      {
        opportunity: "Let real product and place evidence carry the identity.",
        findingIds: [physicalId, identityId],
        designImplication:
          "Photography and material detail may deserve more weight than decorative graphics."
      }
    ],
    visualConstraints: [
      {
        constraint: "Do not imply a brand history or visual system that was not supplied.",
        findingIds: [identityId],
        reason: hasLogo
          ? "Only a logo file exists; no guidelines confirm wider identity rules."
          : "No identity asset was supplied."
      }
    ],
    prohibitedClaims: [
      "Do not claim customer numbers, awards, history, certifications, or results that are not evidenced."
    ],
    unknowns: [
      {
        item: "Whether the client will keep or replace the existing identity",
        impact: "P4 must treat identity as an open constraint."
      }
    ],
    limitations: [
      "Fixture data is synthetic and represents no real client.",
      "No customer interviews or competitor measurements were supplied."
    ]
  };

  await writeFile(
    path.join(workspace, "strategy", "brand_interpretation.json"),
    `${JSON.stringify(interpretation, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "strategy", "brand-strategy.md"),
    `# Brand Strategy — ${scenario.businessName}

## Evidence base
- Research findings: ${[offerId, audienceId, identityId].join(", ")}
- Limitations: synthetic fixture data; no independent brand research.

## Brand interpretation
- Essence: ${interpretation.brandEssence.statement}
- Dominant personality: ${interpretation.personality.dominant.map((item) => item.attribute).join(", ")}
- Emotional attributes: ${interpretation.personality.emotional.map((item) => item.attribute).join(", ")}
- Desired perception: ${interpretation.desiredPerception.statement}

## Positioning
- Category: ${interpretation.positioning.category ?? "Unknown"}
- Promise: ${interpretation.positioning.promise}
- Difference: ${interpretation.positioning.difference}
- Proof: ${interpretation.positioning.proofPoints.join("; ") || "None confirmed"}
- What we cannot claim: ${interpretation.prohibitedClaims.join("; ")}

## Current, desired, and proposed identity
- Existing brand identity: ${interpretation.currentIdentity.summary}
- Client's desired identity: ${interpretation.desiredIdentity.summary ?? "Unknown"}
- B2D interpretation: ${interpretation.b2dInterpretation.summary}

## Visual opportunities and constraints
- Opportunities: ${interpretation.visualOpportunities.map((item) => item.opportunity).join("; ")}
- Constraints: ${interpretation.visualConstraints.map((item) => item.constraint).join("; ")}

## Unknowns and decisions needed
- Unknowns: ${interpretation.unknowns.map((item) => item.item).join("; ")}
`,
    "utf8"
  );

  await writeFile(
    path.join(stageDir, "brand-interpretation.md"),
    `# Brand Interpretation — ${scenario.businessName}\n\nSee strategy/brand_interpretation.json. Every interpretation references ${[offerId, audienceId, identityId].join(", ")}.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "messaging-platform.md"),
    `# Messaging Platform — ${scenario.businessName}\n\nAudience: ${audience ?? "Unknown"}.\n\nPromise: ${interpretation.positioning.promise}\n\nProhibited claims: ${interpretation.prohibitedClaims.join("; ")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "visual-audit.md"),
    `# Visual Audit — ${scenario.businessName}\n\n${hasLogo ? "A logo file was supplied." : "No logo or brand guideline was supplied."} Photography exists only where supplied. No visual identity is invented.\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P3",
    version: 1,
    revisionOf: null,
    status: "approved",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P2-research/v1/gate.json", kind: "approval" },
      { path: "research/business_analysis.json", kind: "research_source" }
    ],
    outputs: [
      { path: "strategy/brand_interpretation.json", audience: "internal" },
      { path: "strategy/brand-strategy.md", audience: "internal" },
      { path: "internal/stages/P3-brand/v1/brand-interpretation.md", audience: "internal" },
      { path: "internal/stages/P3-brand/v1/messaging-platform.md", audience: "internal" },
      { path: "internal/stages/P3-brand/v1/visual-audit.md", audience: "internal" },
      { path: "client/brief/brand-brief.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "research-traceability", status: "pass" },
        { id: "current-vs-desired-separated", status: "pass" },
        { id: "evidence-status-honest", status: "pass" },
        { id: "no-invented-proof", status: "pass" },
        { id: "no-premature-visual-decisions", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: "Synthetic test approver",
      approvedAt: now,
      notes: "Test fixture only; not a real client approval."
    },
    openIssues: interpretation.unknowns.map((item) => item.item),
    nextStage: "P4"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "brief", "brand-brief.md"),
    `> **Status:** DRAFT — for client review\n> **Version:** 1\n> **Based on:** P3 brand interpretation v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Brand Brief — ${scenario.businessName}\n\nPlease confirm the brand interpretation, positioning, and current versus desired identity.\n`,
    "utf8"
  );

  return interpretation;
}

async function writeP4(workspace, scenario, projectId, now, analysis) {
  const stageDir = path.join(workspace, "internal", "stages", "P4-art-direction", "v1");
  await mkdir(path.join(stageDir, "assets"), { recursive: true });

  const findingIds = analysis.findings.map((item) => item.id);
  const offerId = analysis.findings.find((item) => item.dimension === "products_services")?.id ??
    findingIds[0];
  const audienceId = analysis.findings.find((item) => item.dimension === "audience_culture")?.id ??
    findingIds[0];
  const physicalId = analysis.findings.find((item) => item.dimension === "physical_environment")?.id ??
    findingIds[0];
  const evidence = [offerId, audienceId, physicalId];

  const concept = (id, name, thesis, rationale, distinctiveness) => ({
    id,
    name,
    visualThesis: thesis,
    designRationale: rationale,
    emotionalDirection: `${name}: a controlled, evidence-led emotional register.`,
    visualPersonality: `${name}: a distinct visual personality expressed through composition, rhythm, and one signature device.`,
    typographyDirection:
      "A clear hierarchy with restrained display moments; final families and tokens deferred to P6.",
    colorStrategy:
      "A functional contrast strategy with one accent role; final values deferred to P6.",
    photographyDirection:
      "Real supplied subjects and places; no staged or stock imagery that implies unverified claims.",
    layoutPhilosophy:
      "An evidence-led layout rhythm with one primary reading path and deliberate secondary detail.",
    signatureElement: `${name} uses a recurring structural device to mark sections.`,
    risks: [`${name} depends on the photography and content actually being available.`],
    strengths: [`${name} traces directly to the confirmed offer and audience.`],
    weaknesses: [`${name} may need production discipline to stay coherent.`],
    distinctiveness,
    businessEvidence: evidence,
    accessibilityConsiderations: ["Maintain readable contrast and predictable hierarchy."],
    productionConsiderations: ["Confirm available photography and content before build."]
  });

  const artDirection = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    references: [
      {
        id: "REF-01",
        source: "Synthetic fixture reference (not a real website)",
        type: "other",
        analysis: {
          composition: "Fixture observation of composition.",
          typography: "Fixture observation of typography.",
          spacing: "Fixture observation of spacing.",
          photography: "Fixture observation of photography.",
          colorRelationships: "Fixture observation of colour relationships.",
          interactionPatterns: "Fixture observation of interaction patterns.",
          visualHierarchy: "Fixture observation of visual hierarchy."
        },
        use: "Exercises reference analysis; not used to copy any design.",
        credit: null,
        license: "Test fixture only; no real source or licence.",
        copyingRisk: "Not applicable; the reference is synthetic."
      }
    ],
    concepts: [
      concept(
        "C-01",
        "Quiet Workshop",
        "The site behaves like a calm work surface, not a promotional poster.",
        "Connects the observed work-friendly atmosphere to the brand essence.",
        "Content-first and spatial; the others use editorial density or a bold graphic device."
      ),
      concept(
        "C-02",
        "Editorial Table",
        "The offer is presented like a considered publication with strong reading rhythm.",
        "Uses the confirmed product detail to make the offer legible and credible.",
        "Editorial pacing and typographic hierarchy; differs from C-01's spatial calm and C-03's graphic device."
      ),
      concept(
        "C-03",
        "Local Mark",
        "A bold, repeatable graphic device turns the business name into a recognisable local sign.",
        "Builds recognition from the client-stated local position without inventing history.",
        "Graphic and sign-led; differs from C-01's spatial calm and C-02's editorial rhythm."
      )
    ],
    recommendation: {
      conceptId: "C-01",
      rationale:
        "Best matches the confirmed offer, audience, and observed physical environment while remaining buildable.",
      tradeoffs: [
        "Requires disciplined photography.",
        "May feel understated without strong content."
      ]
    },
    decision: {
      status: "pending",
      selectedConceptId: null,
      combinedCharacteristics: [],
      notes: null,
      approvedBy: null,
      approvedAt: null
    },
    limitations: [
      "Fixture data is synthetic and represents no real client.",
      "No real references were supplied or licensed."
    ]
  };

  await writeFile(
    path.join(workspace, "design", "art-direction.json"),
    `${JSON.stringify(artDirection, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "art-direction-proposal.md"),
    `# Art Direction Proposal — ${scenario.businessName}

## Decision requested
- Recommended concept: C-01 Quiet Workshop
- Choose one concept, combine characteristics, or request a new direction.

## Evidence base
- Research findings: ${evidence.join(", ")}
- Reference material: one synthetic fixture reference; no real licence.

## The three directions
${artDirection.concepts
  .map(
    (item) =>
      `### ${item.name}\n- Visual thesis: ${item.visualThesis}\n- Rationale: ${item.designRationale}\n- Distinctiveness: ${item.distinctiveness}\n- Risks: ${item.risks.join("; ")}`
  )
  .join("\n\n")}

## Recommendation
C-01 is recommended because it best matches the confirmed offer, audience, and observed environment.

## Open questions
- Confirm available photography.
- Confirm which identity assets will be retained.
`,
    "utf8"
  );

  await writeFile(
    path.join(stageDir, "direction-options.md"),
    `# Direction Options — ${scenario.businessName}\n\n${artDirection.concepts.map((item) => `- ${item.id} ${item.name}: ${item.visualThesis}`).join("\n")}\n\nEach concept differs in its underlying visual idea, not only in colour or type.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "art-direction.md"),
    `# Art Direction — ${scenario.businessName}\n\nRecommended: C-01 Quiet Workshop.\n\nExact typography tokens, colour values, component styles, and page specifications are deferred to P6.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "moodboard.md"),
    `# Moodboard — ${scenario.businessName}\n\n- REF-01: synthetic fixture reference. Licence: test fixture only. Not copied.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "assets", "README.md"),
    "# Reference Assets\n\nNo real reference assets are stored in this fixture.\n",
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P4",
    version: 1,
    revisionOf: null,
    status: "approved",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P3-brand/v1/gate.json", kind: "approval" },
      { path: "strategy/brand_interpretation.json", kind: "research_source" }
    ],
    outputs: [
      { path: "design/art-direction.json", audience: "internal" },
      { path: "design/art-direction-proposal.md", audience: "internal" },
      { path: "internal/stages/P4-art-direction/v1/direction-options.md", audience: "internal" },
      { path: "internal/stages/P4-art-direction/v1/art-direction.md", audience: "internal" },
      { path: "internal/stages/P4-art-direction/v1/moodboard.md", audience: "internal" },
      { path: "internal/stages/P4-art-direction/v1/assets/README.md", audience: "internal" },
      { path: "client/reviews/art-direction-review.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "three-distinct-concepts", status: "pass" },
        { id: "evidence-traceability", status: "pass" },
        { id: "reference-credits-and-licences", status: "pass" },
        { id: "no-wholesale-copying", status: "pass" },
        { id: "accessibility-considered", status: "pass" },
        { id: "no-final-design-specifications", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: null,
      approvedAt: null,
      notes: null
    },
    openIssues: ["Concept selection", "Available photography", "Identity assets to retain"],
    nextStage: "P5"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "reviews", "art-direction-review.md"),
    `> **Status:** DRAFT — concept selection requested\n> **Version:** 1\n> **Based on:** P4 art direction v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Art Direction Review — ${scenario.businessName}\n\nThree concepts are presented. C-01 is recommended. Please approve one concept, combine characteristics, or request a new direction.\n`,
    "utf8"
  );

  return artDirection;
}

async function approveP4ForP5(workspace, artDirection, now) {
  const file = path.join(workspace, "design", "art-direction.json");
  const data = await readJson(file);
  data.decision = {
    status: "approved",
    selectedConceptId: artDirection.recommendation.conceptId,
    combinedCharacteristics: [],
    notes: "Synthetic fixture approval so P5 can be validated.",
    approvedBy: "Synthetic test approver",
    approvedAt: now
  };
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");

  const gatePath = path.join(
    workspace,
    "internal",
    "stages",
    "P4-art-direction",
    "v1",
    "gate.json"
  );
  const gate = await readJson(gatePath);
  gate.status = "approved";
  gate.approval = {
    required: true,
    approvedBy: "Synthetic test approver",
    approvedAt: now,
    notes: "Test fixture only; not a real client approval."
  };
  await writeFile(gatePath, `${JSON.stringify(gate, null, 2)}\n`, "utf8");
  return data;
}

async function writeP5(workspace, scenario, projectId, now, analysis, artDirection) {
  const stageDir = path.join(workspace, "internal", "stages", "P5-ux-ia", "v1");
  await mkdir(stageDir, { recursive: true });

  const offerLabel =
    {
      cafe: "Menu",
      restaurant: "Menu",
      clinic: "Services",
      retail: "Catalogue",
      service: "Services"
    }[scenario.categoryKey] ?? "Offer";
  const audience =
    scenario.profile.targetAudience?.[0]?.segment ?? "Audience to be confirmed";
  const primaryConversion = scenario.profile.primaryConversion ?? "Make contact";
  const offer = scenario.profile.productsServices?.[0]?.name ?? "the offer";
  const findingId = (dimension) =>
    analysis.findings.find((item) => item.dimension === dimension)?.id ??
    analysis.findings[0].id;
  const offerFinding = findingId("products_services");
  const audienceFinding = findingId("audience_culture");
  const experienceFinding = findingId("customer_experience");
  const identityFinding = findingId("existing_visual_identity");

  const cta = (label, type, target) => ({ label, type, target });
  const section = (
    id,
    name,
    purpose,
    audienceNeed,
    contentRequirements,
    sectionCta,
    businessGoal
  ) => ({
    id,
    name,
    purpose,
    audienceNeed,
    targetAudience: audienceNeed,
    userObjective: purpose,
    informationPriority: contentRequirements[0],
    contentRequirements,
    cta: sectionCta,
    businessGoal,
    expectedUserAction: sectionCta
      ? `Follow the "${sectionCta.label}" action`
      : "Continue to the next section"
  });

  const pages = [
    {
      id: "P-01",
      path: "/",
      title: "Home",
      parentId: null,
      purpose: "Explain the offer and route visitors to the right next step.",
      audienceNeed: audience,
      businessGoal: "Support the primary conversion without requiring prior knowledge.",
      cta: cta("Contact", "primary", "/contact"),
      sections: [
        section(
          "S-01",
          "Offer summary",
          "State what the business offers and for whom.",
          audience,
          ["Primary offer name", "One-sentence explanation", "Audience context"],
          cta("View " + offerLabel, "secondary", "/offer"),
          "Make the offer understandable immediately."
        ),
        section(
          "S-02",
          "Primary action",
          "Give visitors a clear next step.",
          "A visitor ready to act",
          ["Primary CTA label", "Expected response or next step"],
          cta("Contact", "primary", "/contact"),
          "Create the primary conversion path."
        )
      ],
      status: "proposed"
    },
    {
      id: "P-02",
      path: "/offer",
      title: offerLabel,
      parentId: "P-01",
      purpose: `Explain ${offer} and what a visitor needs to know before acting.`,
      audienceNeed: audience,
      businessGoal: "Reduce uncertainty about the offer before contact.",
      cta: cta("Contact", "secondary", "/contact"),
      sections: [
        section(
          "S-01",
          "Offer overview",
          "Describe the offer and its relevant characteristics.",
          audience,
          ["Offer description", "Important customer-facing information", "Availability status"],
          null,
          "Answer the main offer question."
        ),
        section(
          "S-02",
          "Offer details",
          "Present the specific items or services without inventing detail.",
          audience,
          ["Item or service names", "Confirmed prices or ranges", "Unknowns labelled"],
          cta("Contact", "secondary", "/contact"),
          "Help visitors decide whether the offer fits."
        )
      ],
      status: "proposed"
    },
    {
      id: "P-03",
      path: "/about",
      title: "About",
      parentId: "P-01",
      purpose: "Explain who the business serves and how it works.",
      audienceNeed: "A visitor checking credibility and fit.",
      businessGoal: "Build enough confidence to continue to contact.",
      cta: cta("Contact", "secondary", "/contact"),
      sections: [
        section(
          "S-01",
          "Approach",
          "Explain the business approach without inventing history or values.",
          "A visitor checking fit",
          ["Confirmed approach", "Who the business serves", "Any supplied credentials"],
          null,
          "Support trust with evidenced information."
        )
      ],
      status: "proposed"
    },
    {
      id: "P-04",
      path: "/contact",
      title: "Contact",
      parentId: "P-01",
      purpose: "Provide the information and action needed to make contact.",
      audienceNeed: "A visitor ready to ask, book, visit, or order.",
      businessGoal: "Complete the primary conversion.",
      cta: cta("Send message", "primary", "#contact-form"),
      sections: [
        section(
          "S-01",
          "Contact details",
          "Show confirmed contact channels and response expectations.",
          "A visitor ready to act",
          ["Confirmed phone, messaging, email, or address", "Response expectation"],
          null,
          "Remove friction from the final step."
        ),
        section(
          "S-02",
          "Contact form",
          "Collect only the information needed to respond.",
          "A visitor who prefers a form",
          ["Required fields", "Privacy note", "Success and error states"],
          cta("Send message", "primary", "#contact-form"),
          "Complete the primary conversion."
        )
      ],
      status: "proposed"
    }
  ];

  for (const page of pages) {
    page.targetAudience ??= page.audienceNeed;
    page.userObjective ??= page.purpose;
    page.informationPriority ??= page.sections[0]?.name ?? "Primary purpose";
    page.expectedUserAction ??= page.cta
      ? `Use the "${page.cta.label}" action`
      : "Continue exploring the page";
  }

  const sitemap = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    primaryAudience: audience,
    navigation: {
      primary: pages.map((page, index) => ({
        label: page.title,
        pageId: page.id,
        order: index + 1
      })),
      secondary: [],
      utility: []
    },
    pages,
    conversionPoints: [
      {
        pageId: "P-04",
        action: primaryConversion,
        type: "primary",
        businessGoal: "Complete the intended conversion."
      },
      {
        pageId: "P-02",
        action: `View ${offerLabel.toLowerCase()} then contact`,
        type: "secondary",
        businessGoal: "Reduce uncertainty before contact."
      }
    ],
    scopeNotes: ["Only pages with a distinct purpose are included."],
    limitations: [
      "Fixture data is synthetic and represents no real client.",
      "No analytics or search-demand data were supplied."
    ]
  };

  const pageStructure = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    pages: pages.map((page) => ({
      pageId: page.id,
      title: page.title,
      pagePurpose: page.purpose,
      sections: page.sections.map((item, index) => ({
        order: index + 1,
        sectionId: item.id,
        heading: item.name,
        purpose: item.purpose,
        targetAudience: item.targetAudience,
        userObjective: item.userObjective,
        informationPriority: item.informationPriority,
        level: index === 0 ? "primary" : "secondary",
        contentItems: item.contentRequirements,
        cta: item.cta,
        expectedUserAction: item.expectedUserAction
      })),
      mobileNote: "Keep the primary purpose and CTA before secondary detail."
    })),
    mobilePriorities: [
      "Offer and primary action appear before secondary detail.",
      "Navigation remains understandable without hover."
    ],
    limitations: ["No usability testing was supplied."]
  };

  const userFlows = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    primaryFlowId: "UF-01",
    flows: [
      {
        id: "UF-01",
        name: "Understand the offer and make contact",
        audience,
        priority: "primary",
        entryPoints: ["Search result", "Social profile link", "Direct visit"],
        goal: primaryConversion,
        steps: [
          {
            order: 1,
            pageId: "P-01",
            action: "Read the offer summary and choose a next step.",
            expectation: "The offer and audience are clear immediately.",
            frictionRisk: "Unclear offer wording.",
            evidenceFindingIds: [offerFinding, audienceFinding]
          },
          {
            order: 2,
            pageId: "P-02",
            action: "Review the offer detail.",
            expectation: "Key questions are answered without contacting the business.",
            frictionRisk: "Missing prices or availability.",
            evidenceFindingIds: [offerFinding]
          },
          {
            order: 3,
            pageId: "P-04",
            action: "Use a confirmed contact channel.",
            expectation: "The next step and response expectation are clear.",
            frictionRisk: "Unconfirmed contact details.",
            evidenceFindingIds: [experienceFinding]
          }
        ],
        conversionPoint: {
          pageId: "P-04",
          action: primaryConversion,
          type: "primary"
        },
        successSignal: "A contact action is completed through a confirmed channel.",
        accessibilityNotes: [
          "Form fields have visible labels and keyboard-operable controls."
        ],
        evidenceFindingIds: [offerFinding, audienceFinding, experienceFinding]
      },
      {
        id: "UF-02",
        name: "Check how to visit",
        audience,
        priority: "secondary",
        entryPoints: ["Search result for location", "Social profile"],
        goal: "Find confirmed location and contact information.",
        steps: [
          {
            order: 1,
            pageId: "P-04",
            action: "Read the confirmed location and contact details.",
            expectation: "The visitor can identify whether and how to visit.",
            frictionRisk: "Location or hours are unconfirmed.",
            evidenceFindingIds: [experienceFinding]
          }
        ],
        conversionPoint: {
          pageId: "P-04",
          action: "Open directions or a confirmed contact channel",
          type: "secondary"
        },
        successSignal: "The visitor reaches a confirmed location or contact channel.",
        accessibilityNotes: ["Directions are available as text, not only a map."],
        evidenceFindingIds: [experienceFinding]
      }
    ],
    limitations: ["Journey assumptions are not verified by analytics or usability testing."]
  };

  const contentRequirements = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    contentTypes: [
      {
        id: "CT-01",
        name: "Page copy",
        purpose: "Explain the offer, audience, and next step.",
        pageIds: pages.map((page) => page.id),
        fields: [
          {
            name: "title",
            type: "text",
            required: true,
            owner: "client",
            status: "unknown"
          },
          {
            name: "body",
            type: "rich_text",
            required: true,
            owner: "freelancer",
            status: "pending_verification"
          }
        ],
        status: "pending_verification"
      },
      {
        id: "CT-02",
        name: "Contact details",
        purpose: "Provide confirmed ways to make contact.",
        pageIds: ["P-04"],
        fields: [
          {
            name: "channel",
            type: "text",
            required: true,
            owner: "client",
            status: "unknown"
          },
          {
            name: "availability",
            type: "text",
            required: true,
            owner: "client",
            status: "unknown"
          }
        ],
        status: "unknown"
      }
    ],
    pageContent: pages.map((page) => ({
      pageId: page.id,
      items: page.sections.map((item) => ({
        contentItem: `${item.name} content`,
        neededFor: item.purpose,
        owner: item.id === "S-01" && page.id === "P-04" ? "client" : "freelancer",
        status: item.id === "S-01" && page.id === "P-04" ? "unknown" : "pending_verification",
        sourceFindingIds: [offerFinding, identityFinding]
      })),
      gaps: [
        {
          item: `Confirmed content for ${page.title}`,
          impact: "Page cannot be completed until supplied.",
          owner: "client",
          status: "unknown"
        }
      ]
    })),
    contentRisks: [
      {
        risk: "Contact details are not confirmed.",
        impact: "The primary conversion cannot be completed.",
        mitigation: "Client supplies and confirms every channel before build."
      }
    ],
    limitations: ["Content status reflects fixture generation, not a real client handoff."]
  };

  await writeFile(
    path.join(workspace, "experience", "sitemap.json"),
    `${JSON.stringify(sitemap, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "experience", "user-flows.json"),
    `${JSON.stringify(userFlows, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "experience", "page-structure.json"),
    `${JSON.stringify(pageStructure, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "experience", "content-requirements.json"),
    `${JSON.stringify(contentRequirements, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "experience", "ux-proposal.md"),
    `# UX and Information Architecture — ${scenario.businessName}

## Decision requested
- Pages proposed: ${pages.map((page) => page.title).join(", ")}
- Confirm page scope, journeys, and content ownership.

## Evidence and constraints
- Audience: ${audience}
- Primary conversion: ${primaryConversion}
- Art direction: ${artDirection.recommendation.conceptId} ${artDirection.concepts.find((item) => item.id === artDirection.recommendation.conceptId)?.name ?? ""}
- Research findings: ${[offerFinding, audienceFinding, experienceFinding].join(", ")}

## Sitemap
${pages.map((page) => `- ${page.id} ${page.title} (${page.path}): ${page.purpose}`).join("\n")}

## User journeys
- Primary: ${userFlows.flows[0].name} → ${userFlows.flows[0].conversionPoint.action}
- Secondary: ${userFlows.flows[1].name}

## Content requirements
- Content types: ${contentRequirements.contentTypes.map((item) => item.name).join(", ")}
- Critical gaps: ${contentRequirements.contentRisks.map((item) => item.risk).join("; ")}

## Scope and open questions
- Scope is limited to the pages above.
- Content ownership and contact details must be confirmed.
`,
    "utf8"
  );

  await writeFile(
    path.join(stageDir, "sitemap.md"),
    `# Sitemap — ${scenario.businessName}\n\n${pages.map((page) => `- ${page.id} ${page.title} (${page.path})`).join("\n")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "page-inventory.md"),
    `# Page Inventory — ${scenario.businessName}\n\n${pages.map((page) => `- ${page.id} ${page.title}: ${page.purpose} Audience: ${page.audienceNeed} Goal: ${page.businessGoal}`).join("\n")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "user-flows.md"),
    `# User Flows — ${scenario.businessName}\n\n${userFlows.flows.map((flow) => `## ${flow.id} ${flow.name}\n${flow.steps.map((step) => `- ${step.order}. ${step.pageId}: ${step.action}`).join("\n")}`).join("\n\n")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "content-model.md"),
    `# Content Model — ${scenario.businessName}\n\n${contentRequirements.contentTypes.map((type) => `## ${type.id} ${type.name}\n${type.fields.map((field) => `- ${field.name} (${field.type}, ${field.status}, owner: ${field.owner})`).join("\n")}`).join("\n\n")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "requirements.md"),
    `# Requirements — ${scenario.businessName}\n\n- Functional: contact action only; no unconfirmed integrations.\n- SEO: semantic headings, descriptive titles, indexable pages.\n- Accessibility: keyboard operation, visible labels, text alternatives.\n- Mobile: primary purpose and CTA before secondary detail.\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P5",
    version: 1,
    revisionOf: null,
    status: "in_review",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P4-art-direction/v1/gate.json", kind: "approval" },
      { path: "design/art-direction.json", kind: "research_source" },
      { path: "research/business_analysis.json", kind: "research_source" }
    ],
    outputs: [
      { path: "experience/sitemap.json", audience: "internal" },
      { path: "experience/user-flows.json", audience: "internal" },
      { path: "experience/page-structure.json", audience: "internal" },
      { path: "experience/content-requirements.json", audience: "internal" },
      { path: "experience/ux-proposal.md", audience: "internal" },
      { path: "internal/stages/P5-ux-ia/v1/sitemap.md", audience: "internal" },
      { path: "internal/stages/P5-ux-ia/v1/page-inventory.md", audience: "internal" },
      { path: "internal/stages/P5-ux-ia/v1/user-flows.md", audience: "internal" },
      { path: "internal/stages/P5-ux-ia/v1/content-model.md", audience: "internal" },
      { path: "internal/stages/P5-ux-ia/v1/requirements.md", audience: "internal" },
      { path: "client/reviews/ia-review.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "every-page-has-purpose-audience-goal", status: "pass" },
        { id: "every-section-has-purpose-and-content", status: "pass" },
        { id: "primary-journey-covers-conversion", status: "pass" },
        { id: "page-and-section-references-resolve", status: "pass" },
        { id: "content-gaps-owned", status: "pass" },
        { id: "mobile-and-accessibility-addressed", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: null,
      approvedAt: null,
      notes: null
    },
    openIssues: [
      "Contact details must be confirmed.",
      "Page copy must be supplied or written.",
      "Journey assumptions need client confirmation."
    ],
    nextStage: "P6"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "reviews", "ia-review.md"),
    `> **Status:** DRAFT — structure review requested\n> **Version:** 1\n> **Based on:** P5 UX and IA v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# IA Review — ${scenario.businessName}\n\nProposed pages: ${pages.map((page) => page.title).join(", ")}. Please confirm the sitemap, journeys, conversion points, and content ownership.\n`,
    "utf8"
  );

  return { sitemap, userFlows, pageStructure, contentRequirements };
}

async function approveP5ForP6(workspace, experience, now) {
  const gatePath = path.join(
    workspace,
    "internal",
    "stages",
    "P5-ux-ia",
    "v1",
    "gate.json"
  );
  const gate = await readJson(gatePath);
  gate.status = "approved";
  gate.approval = {
    required: true,
    approvedBy: "Synthetic test approver",
    approvedAt: now,
    notes: "Test fixture only; not a real client approval."
  };
  await writeFile(gatePath, `${JSON.stringify(gate, null, 2)}\n`, "utf8");
  return experience;
}

async function writeP6(workspace, scenario, projectId, now, artDirection, experience) {
  const stageDir = path.join(workspace, "internal", "stages", "P6-design-system", "v1");
  await mkdir(stageDir, { recursive: true });

  const conceptId = artDirection.decision.selectedConceptId;
  const concept = artDirection.concepts.find((item) => item.id === conceptId);
  const pageIds = experience.sitemap.pages.map((page) => page.id);
  const allPages = pageIds;

  const typography = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    families: [
      {
        role: "primary",
        name: "Fraunces",
        fallback: "Georgia, 'Times New Roman', serif",
        weights: [400, 600],
        source: "Open-source font to be self-hosted",
        license: "SIL Open Font License 1.1",
        status: "planned"
      },
      {
        role: "secondary",
        name: "Source Sans 3",
        fallback: "'Helvetica Neue', Arial, sans-serif",
        weights: [400, 600],
        source: "Open-source font to be self-hosted",
        license: "SIL Open Font License 1.1",
        status: "planned"
      }
    ],
    scale: [
      {
        name: "display",
        size: "clamp(2.5rem, 5vw, 4rem)",
        lineHeight: "1.05",
        weight: 600,
        letterSpacing: "-0.02em",
        usage: "Home offer headline only"
      },
      {
        name: "h1",
        size: "2.25rem",
        lineHeight: "1.15",
        weight: 600,
        letterSpacing: "-0.01em",
        usage: "Page title"
      },
      {
        name: "h2",
        size: "1.75rem",
        lineHeight: "1.2",
        weight: 600,
        letterSpacing: "0",
        usage: "Section heading"
      },
      {
        name: "h3",
        size: "1.25rem",
        lineHeight: "1.3",
        weight: 600,
        letterSpacing: "0",
        usage: "Subsection or card title"
      },
      {
        name: "body",
        size: "1.0625rem",
        lineHeight: "1.6",
        weight: 400,
        letterSpacing: "0",
        usage: "Primary reading text"
      },
      {
        name: "small",
        size: "0.875rem",
        lineHeight: "1.5",
        weight: 400,
        letterSpacing: "0.01em",
        usage: "Labels, captions, and supporting notes"
      }
    ],
    headings: [
      { level: "h1", token: "size.h1", size: "2.25rem", lineHeight: "1.15", weight: 600 },
      { level: "h2", token: "size.h2", size: "1.75rem", lineHeight: "1.2", weight: 600 },
      { level: "h3", token: "size.h3", size: "1.25rem", lineHeight: "1.3", weight: 600 },
      { level: "h4", token: "size.h4", size: "1.0625rem", lineHeight: "1.4", weight: 600 }
    ],
    responsive: [
      {
        breakpoint: "mobile",
        bodySize: "1rem",
        headingScale: "h1 1.875rem, h2 1.5rem, h3 1.125rem",
        behavior: "Single reading column; display headline may wrap to three lines."
      },
      {
        breakpoint: "tablet",
        bodySize: "1.0625rem",
        headingScale: "h1 2.0625rem, h2 1.625rem, h3 1.1875rem",
        behavior: "Same scale with larger section spacing."
      },
      {
        breakpoint: "desktop",
        bodySize: "1.0625rem",
        headingScale: "h1 2.25rem, h2 1.75rem, h3 1.25rem",
        behavior: "Headline lines capped for a readable measure."
      }
    ],
    rules: [
      "Use no more than two families.",
      "Body copy never falls below 1rem.",
      "Use one h1 per page.",
      "Do not fake bold or italic with synthetic weights."
    ],
    limitations: [
      "Fonts are planned, not yet licensed or self-hosted.",
      "Final rendering must be checked after font loading is implemented."
    ]
  };

  const colorPalette = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    roles: {
      primary: { hex: "#7A3E2F", usage: "Primary actions, key emphasis, and brand presence" },
      secondary: { hex: "#C97B4A", usage: "Secondary emphasis and supporting accents" },
      accent: { hex: "#D9A441", usage: "Small highlights and non-text decorative accents" },
      background: { hex: "#F7F3EA", usage: "Page background" },
      surface: { hex: "#FFFFFF", usage: "Cards, forms, and raised content areas" },
      text: { hex: "#1F1C18", usage: "Primary text on background and surface" },
      muted: { hex: "#5A544B", usage: "Supporting text and metadata" },
      border: { hex: "#D8CFBF", usage: "Dividers, input borders, and card outlines" },
      interactive: { hex: "#2F5D50", usage: "Links and interactive elements with sufficient contrast" }
    },
    states: {
      hover: "#5E2E22",
      focus: "#2F5D50",
      active: "#4A241B",
      disabled: "#B9B1A4"
    },
    contrastChecks: [
      { foregroundRole: "text", backgroundRole: "background", purpose: "Body copy on page background", ratio: 15.32, minimum: 4.5, passesAA: true },
      { foregroundRole: "text", backgroundRole: "surface", purpose: "Body copy on cards and forms", ratio: 16.97, minimum: 4.5, passesAA: true },
      { foregroundRole: "muted", backgroundRole: "background", purpose: "Supporting text on page background", ratio: 6.76, minimum: 4.5, passesAA: true },
      { foregroundRole: "background", backgroundRole: "primary", purpose: "Primary button label", ratio: 7.41, minimum: 4.5, passesAA: true },
      { foregroundRole: "background", backgroundRole: "interactive", purpose: "Interactive link and focus label", ratio: 6.77, minimum: 4.5, passesAA: true },
      { foregroundRole: "text", backgroundRole: "secondary", purpose: "Text on secondary emphasis", ratio: 5.18, minimum: 4.5, passesAA: true }
    ],
    artDirectionRelation:
      "The warm cream ground, terracotta primary, and muted green interactive role express the selected concept's grounded, hand-made character without relying on high-saturation decoration. Deep ink text keeps the system readable and calm.",
    limitations: [
      "Values are proposed for accessibility review and have not been colour-managed for print.",
      "Secondary and accent tones are not approved as text backgrounds beyond the recorded pairs."
    ]
  };

  const layoutSpec = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    container: {
      maxWidth: "72rem",
      paddingMobile: "1.25rem",
      paddingDesktop: "2.5rem",
      behavior: "Centred container with fluid gutters and no horizontal scroll."
    },
    grid: {
      columnsMobile: 4,
      columnsTablet: 8,
      columnsDesktop: 12,
      gutter: "1.5rem",
      behavior: "Single-column content on mobile; two-column support regions on tablet and desktop where the page structure allows."
    },
    spacingScale: [
      { name: "space.1", value: "0.25rem", usage: "Icon and label gaps" },
      { name: "space.2", value: "0.5rem", usage: "Tight inline spacing" },
      { name: "space.3", value: "1rem", usage: "Default element spacing" },
      { name: "space.4", value: "1.5rem", usage: "Component padding" },
      { name: "space.5", value: "2.5rem", usage: "Group separation" },
      { name: "space.6", value: "4rem", usage: "Section separation on mobile" },
      { name: "space.7", value: "6rem", usage: "Section separation on desktop" }
    ],
    breakpoints: [
      { name: "mobile", minWidth: "0", behavior: "Four-column grid, stacked sections, compact spacing." },
      { name: "tablet", minWidth: "48rem", behavior: "Eight-column grid, two-column support regions, medium spacing." },
      { name: "desktop", minWidth: "64rem", behavior: "Twelve-column grid, wider gutters, large section spacing." }
    ],
    sectionSpacing: { mobile: "4rem", tablet: "5rem", desktop: "6rem" },
    responsiveRules: [
      "Primary purpose and CTA appear before secondary detail at every breakpoint.",
      "No content depends on hover or horizontal scrolling.",
      "Line length stays within a readable measure on wide screens."
    ],
    limitations: ["Exact implementation depends on the chosen build stack in P7."]
  };

  const components = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    components: [
      {
        id: "CMP-01",
        name: "Site header",
        purpose: "Provide persistent identity and understandable navigation.",
        rationale: "Implements the approved navigation hierarchy and keeps every page reachable.",
        usedOn: allPages,
        anatomy: ["Wordmark or business name", "Primary navigation", "Mobile menu trigger"],
        variants: ["default", "mobile"],
        states: ["default", "focus"],
        responsiveBehavior: "Inline navigation on desktop; a labelled menu trigger and stacked panel on mobile.",
        accessibility: ["Landmark header and navigation", "Menu trigger reports expanded state", "Keyboard operable"],
        contentRules: ["Use the navigation labels approved in P5.", "Do not add unapproved pages."]
      },
      {
        id: "CMP-02",
        name: "Button",
        purpose: "Trigger the primary or secondary action on a page or section.",
        rationale: "Implements the section CTAs and expected user actions defined in P5.",
        usedOn: allPages,
        anatomy: ["Label", "Optional leading icon", "Focus indicator"],
        variants: ["primary", "secondary", "text"],
        states: ["default", "hover", "focus", "active", "disabled", "loading"],
        responsiveBehavior: "Full-width only when the surrounding form or section requires it.",
        accessibility: ["Minimum 44px target", "Visible focus", "Disabled state is not the only explanation"],
        contentRules: ["Use a verb-led label.", "One primary button per section."]
      },
      {
        id: "CMP-03",
        name: "Offer hero",
        purpose: "State the offer and audience and expose the primary next step.",
        rationale: "Carries the confirmed P1 offer and audience into the home-page information priority.",
        usedOn: ["P-01"],
        anatomy: ["Eyebrow", "Headline", "Supporting sentence", "Primary action", "Optional image"],
        variants: ["text-only", "image-supported"],
        states: ["default", "loading"],
        responsiveBehavior: "Text stacks above the image on mobile; paired columns on desktop.",
        accessibility: ["One h1", "Image has a purposeful text alternative", "Text remains readable without the image"],
        contentRules: ["No unsupported claims or invented proof.", "Headline and supporting copy stay concise."]
      },
      {
        id: "CMP-04",
        name: "Offer card",
        purpose: "Present a single offer item or detail without inventing missing information.",
        rationale: "Implements the offer-detail section and its requirement to label unknown prices.",
        usedOn: ["P-02"],
        anatomy: ["Title", "Description", "Optional price or availability", "Optional action"],
        variants: ["default", "compact"],
        states: ["default", "hover", "focus", "empty"],
        responsiveBehavior: "Single column on mobile; two or three columns on desktop when content allows.",
        accessibility: ["Heading structure is preserved", "Card action is keyboard reachable", "Empty state is announced"],
        contentRules: ["Mark unknown prices and availability instead of filling them.", "Do not add items without evidence."]
      },
      {
        id: "CMP-05",
        name: "Contact form",
        purpose: "Collect the minimum information needed to respond.",
        rationale: "Implements the primary conversion path and the approved contact content requirements.",
        usedOn: ["P-04"],
        anatomy: ["Field group", "Labels", "Helper text", "Submit action", "Status message"],
        variants: ["default", "compact"],
        states: ["default", "focus", "error", "success", "loading", "disabled"],
        responsiveBehavior: "Single column at every breakpoint; inputs use full available width.",
        accessibility: ["Visible labels", "Errors linked to fields", "Success and error announced", "Keyboard operable"],
        contentRules: ["Collect only fields the business will use.", "Link to a privacy note."]
      },
      {
        id: "CMP-06",
        name: "Site footer",
        purpose: "Repeat essential contact and navigation information.",
        rationale: "Supports the contact and navigation objectives without adding unapproved information.",
        usedOn: allPages,
        anatomy: ["Business name", "Contact details", "Navigation or legal links"],
        variants: ["default"],
        states: ["default", "focus"],
        responsiveBehavior: "Stacked groups on mobile; horizontal groups on desktop.",
        accessibility: ["Landmark footer", "Links are keyboard operable", "Contact details are text, not images"],
        contentRules: ["Only show confirmed contact details.", "Do not add unapproved legal text."]
      }
    ],
    limitations: [
      "Components describe the approved pages only; further components require a P5 change.",
      "No production component library was supplied."
    ]
  };

  const interactionSpec = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    interactions: [
      {
        id: "IX-01",
        componentId: "CMP-02",
        trigger: "hover",
        behavior: "Primary button darkens to the hover role; no size or position change.",
        durationMs: 150,
        easing: "ease-out",
        reducedMotion: "Keep the colour change; do not animate scale."
      },
      {
        id: "IX-02",
        componentId: "CMP-02",
        trigger: "focus",
        behavior: "Show a 2px focus ring in the interactive role with a 2px offset.",
        durationMs: 0,
        easing: "linear",
        reducedMotion: "Focus ring is always immediate."
      },
      {
        id: "IX-03",
        componentId: "CMP-05",
        trigger: "submit",
        behavior: "Disable the submit action during submission, then announce success or errors.",
        durationMs: 200,
        easing: "ease-out",
        reducedMotion: "Status text changes without animation."
      },
      {
        id: "IX-04",
        componentId: "CMP-01",
        trigger: "open",
        behavior: "Mobile menu opens as a stacked panel and traps focus until closed.",
        durationMs: 180,
        easing: "ease-out",
        reducedMotion: "Open and close instantly."
      },
      {
        id: "IX-05",
        componentId: "CMP-04",
        trigger: "hover",
        behavior: "Optional border emphasis only; content never depends on hover.",
        durationMs: 120,
        easing: "ease-out",
        reducedMotion: "Keep the border change without transition."
      }
    ],
    navigation: {
      desktop: "Inline primary navigation, one level deep unless P5 approved a child page.",
      mobile: "A labelled menu trigger reveals the same primary navigation in a stacked panel.",
      keyboard: "Tab order follows visual order; Escape closes the mobile menu and returns focus to the trigger."
    },
    accessibility: {
      focusVisible: "All interactive elements show a visible focus ring that meets 3:1 against adjacent colours.",
      keyboard: "Every action is reachable and operable without a pointer.",
      motion: "Respect prefers-reduced-motion; no essential information is conveyed by motion alone.",
      contrast: "Use only the recorded passing colour pairs for text and interactive labels."
    },
    limitations: ["Motion timings are proposed and need review in the built interface."]
  };

  const tokens = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceConceptId: conceptId,
    sourceArtDirection: `${conceptId} ${concept?.name ?? "selected concept"}: grounded, hand-made warmth with calm readable structure.`,
    tokenFiles: {
      typography: "design/typography.json",
      color: "design/color-palette.json",
      layout: "design/layout-spec.json",
      components: "design/components.json",
      interaction: "design/interaction-spec.json"
    },
    tokens: [
      { name: "font.primary", value: "Fraunces, Georgia, serif", type: "fontFamily", description: "Display and heading family" },
      { name: "font.secondary", value: "'Source Sans 3', Helvetica, Arial, sans-serif", type: "fontFamily", description: "Body and interface family" },
      { name: "font.weight.regular", value: 400, type: "fontWeight", description: "Body weight" },
      { name: "font.weight.semibold", value: 600, type: "fontWeight", description: "Heading and emphasis weight" },
      { name: "size.body", value: "1.0625rem", type: "fontSize", description: "Default body size" },
      { name: "size.h1", value: "2.25rem", type: "fontSize", description: "Page title" },
      { name: "color.primary", value: "#7A3E2F", type: "color", description: "Primary actions and brand emphasis" },
      { name: "color.secondary", value: "#C97B4A", type: "color", description: "Secondary emphasis" },
      { name: "color.accent", value: "#D9A441", type: "color", description: "Decorative accent" },
      { name: "color.background", value: "#F7F3EA", type: "color", description: "Page background" },
      { name: "color.surface", value: "#FFFFFF", type: "color", description: "Raised surface" },
      { name: "color.text", value: "#1F1C18", type: "color", description: "Primary text" },
      { name: "color.muted", value: "#5A544B", type: "color", description: "Supporting text" },
      { name: "color.border", value: "#D8CFBF", type: "color", description: "Borders and dividers" },
      { name: "color.interactive", value: "#2F5D50", type: "color", description: "Links and interactive emphasis" },
      { name: "space.3", value: "1rem", type: "dimension", description: "Default element spacing" },
      { name: "space.4", value: "1.5rem", type: "dimension", description: "Component padding" },
      { name: "radius.sm", value: "0.25rem", type: "radius", description: "Small control radius" },
      { name: "radius.md", value: "0.5rem", type: "radius", description: "Card and input radius" },
      { name: "shadow.sm", value: "0 1px 2px rgba(31, 28, 24, 0.08)", type: "shadow", description: "Subtle raised surface" },
      { name: "motion.fast", value: "150ms", type: "duration", description: "Hover and small state changes" },
      { name: "motion.ease", value: "ease-out", type: "easing", description: "Default transition easing" },
      { name: "breakpoint.tablet", value: "48rem", type: "breakpoint", description: "Tablet breakpoint" },
      { name: "breakpoint.desktop", value: "64rem", type: "breakpoint", description: "Desktop breakpoint" }
    ],
    limitations: ["Tokens are proposed, not yet generated into a specific build stack."]
  };

  const assetDirection = `# Asset Direction — ${scenario.businessName}

## Source direction
- Concept: ${conceptId} ${concept?.name ?? "selected concept"}
- Principle: assets must support the approved direction and must not invent premises, people, products, or claims.

## Required assets

### A-01 — Home offer image
- Purpose: Support the offer hero without carrying essential information.
- Subject: The confirmed offer or premises supplied by the client.
- Composition: Environmental detail, off-centre subject, space for headline overlap avoided.
- Aspect ratio: 4:3 mobile, 3:2 desktop.
- Lighting: Soft natural light consistent with the warm palette.
- Mood: Calm, grounded, hand-made.
- Crop behavior: Keep the subject inside the central safe area; allow side crop on mobile.
- Placement: P-01 offer hero, supporting the text column.
- Status: missing until the client supplies photography.

### A-02 — Offer detail image
- Purpose: Show a representative offer item on the offer page.
- Subject: A confirmed item or service environment.
- Composition: Close, honest detail with a shallow background.
- Aspect ratio: 1:1.
- Lighting: Soft directional light; no heavy filters.
- Mood: Tactile and specific.
- Crop behavior: Square centre crop; never crop out identifying detail.
- Placement: P-02 offer card or detail section.
- Status: missing until the client supplies photography.

### A-03 — Approach image
- Purpose: Add human context to the about page without inventing history.
- Subject: A confirmed workspace, process, or team detail.
- Composition: Documentary framing with room for a short caption.
- Aspect ratio: 3:2.
- Lighting: Available light, consistent with A-01.
- Mood: Unposed and credible.
- Crop behavior: Maintain faces and hands inside the safe area.
- Placement: P-03 approach section.
- Status: missing until the client supplies photography.

## Rules
- Do not use stock imagery that implies unconfirmed staff, premises, or customers.
- Do not add text baked into images.
- Every image needs a purposeful text alternative or a decorative empty alt.
- Missing assets are delivery dependencies, not placeholders to fabricate.
`;

  await writeFile(
    path.join(workspace, "design", "design-tokens.json"),
    `${JSON.stringify(tokens, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "typography.json"),
    `${JSON.stringify(typography, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "color-palette.json"),
    `${JSON.stringify(colorPalette, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "layout-spec.json"),
    `${JSON.stringify(layoutSpec, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "components.json"),
    `${JSON.stringify(components, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "design", "interaction-spec.json"),
    `${JSON.stringify(interactionSpec, null, 2)}\n`,
    "utf8"
  );
  await writeFile(path.join(workspace, "design", "asset-direction.md"), assetDirection, "utf8");

  await writeFile(path.join(stageDir, "tokens.json"), `${JSON.stringify(tokens, null, 2)}\n`, "utf8");
  await writeFile(
    path.join(stageDir, "components.md"),
    `# Components — ${scenario.businessName}\n\n${components.components.map((component) => `## ${component.id} ${component.name}\n- Purpose: ${component.purpose}\n- Used on: ${component.usedOn.join(", ")}\n- Variants: ${component.variants.join(", ")}\n- States: ${component.states.join(", ")}`).join("\n\n")}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "accessibility.md"),
    `# Accessibility — ${scenario.businessName}\n\n${colorPalette.contrastChecks.map((check) => `- ${check.foregroundRole} on ${check.backgroundRole}: ${check.ratio}:1 (minimum ${check.minimum}:1) — ${check.passesAA ? "pass" : "fail"}`).join("\n")}\n\n- ${interactionSpec.accessibility.focusVisible}\n- ${interactionSpec.accessibility.keyboard}\n- ${interactionSpec.accessibility.motion}\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "usage.md"),
    `# Usage — ${scenario.businessName}\n\n- Use the recorded roles only; do not introduce new hex values.\n- One primary button per section.\n- Components are limited to the approved pages.\n- Assets remain missing until the client supplies them.\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P6",
    version: 1,
    revisionOf: null,
    status: "in_review",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P4-art-direction/v1/gate.json", kind: "approval" },
      { path: "internal/stages/P5-ux-ia/v1/gate.json", kind: "approval" },
      { path: "design/art-direction.json", kind: "research_source" },
      { path: "experience/sitemap.json", kind: "research_source" },
      { path: "experience/page-structure.json", kind: "research_source" },
      { path: "experience/content-requirements.json", kind: "research_source" }
    ],
    outputs: [
      { path: "design/design-tokens.json", audience: "internal" },
      { path: "design/typography.json", audience: "internal" },
      { path: "design/color-palette.json", audience: "internal" },
      { path: "design/layout-spec.json", audience: "internal" },
      { path: "design/components.json", audience: "internal" },
      { path: "design/interaction-spec.json", audience: "internal" },
      { path: "design/asset-direction.md", audience: "internal" },
      { path: "internal/stages/P6-design-system/v1/tokens.json", audience: "internal" },
      { path: "internal/stages/P6-design-system/v1/components.md", audience: "internal" },
      { path: "internal/stages/P6-design-system/v1/accessibility.md", audience: "internal" },
      { path: "internal/stages/P6-design-system/v1/usage.md", audience: "internal" },
      { path: "client/reviews/design-system-review.md", audience: "client" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "traces-to-selected-concept", status: "pass" },
        { id: "typography-scale-and-responsive-defined", status: "pass" },
        { id: "colour-roles-and-contrast-verified", status: "pass" },
        { id: "layout-and-breakpoints-defined", status: "pass" },
        { id: "components-match-approved-pages", status: "pass" },
        { id: "interaction-states-and-accessibility-defined", status: "pass" },
        { id: "asset-direction-covers-required-images", status: "pass" },
        { id: "no-website-implementation", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: null,
      approvedAt: null,
      notes: null
    },
    openIssues: [
      "Photography for A-01, A-02, and A-03 must be supplied or commissioned.",
      "Fonts are planned and must be licensed and self-hosted.",
      "Technical feasibility needs confirmation from the P7 stack."
    ],
    nextStage: "P7"
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await writeFile(
    path.join(workspace, "client", "reviews", "design-system-review.md"),
    `> **Status:** DRAFT — design system review requested\n> **Version:** 1\n> **Based on:** P6 Design System v1\n> **Prepared:** ${now.slice(0, 10)}\n\n# Design System Review — ${scenario.businessName}\n\nTypography: Fraunces for headings, Source Sans 3 for body. Palette: primary #7A3E2F, secondary #C97B4A, accent #D9A441, background #F7F3EA. Components: ${components.components.map((component) => component.name).join(", ")}. Please confirm the visual system, components, interaction approach, and asset direction before development.\n`,
    "utf8"
  );

  return { tokens, typography, colorPalette, layoutSpec, components, interactionSpec };
}

async function approveP6ForP7(workspace, now) {
  const gatePath = path.join(
    workspace,
    "internal",
    "stages",
    "P6-design-system",
    "v1",
    "gate.json"
  );
  const gate = await readJson(gatePath);
  gate.status = "approved";
  gate.approval = {
    required: true,
    approvedBy: "Synthetic test approver",
    approvedAt: now,
    notes: "Test fixture only; not a real client approval."
  };
  await writeFile(gatePath, `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  await mkdir(path.join(workspace, "deliverables", "design-system"), { recursive: true });
  await writeFile(
    path.join(workspace, "deliverables", "design-system", "README.md"),
    "# Design System Release\n\nSynthetic fixture release for P7 validation.\n",
    "utf8"
  );
}

async function writeP7(workspace, scenario, projectId, now, experience, designSystem) {
  const stageDir = path.join(workspace, "internal", "stages", "P7-build-qa", "v1");
  const screenshotsDir = path.join(stageDir, "screenshots");
  await mkdir(screenshotsDir, { recursive: true });
  await mkdir(path.join(workspace, "delivery"), { recursive: true });
  await mkdir(path.join(workspace, "deliverables", "website"), { recursive: true });

  const pageIds = experience.sitemap.pages.map((page) => page.id);
  const screenshotSpecs = [
    {
      path: "internal/stages/P7-build-qa/v1/screenshots/home-390.png",
      width: 390,
      height: 844,
      rgb: [247, 243, 234]
    },
    {
      path: "internal/stages/P7-build-qa/v1/screenshots/home-768.png",
      width: 768,
      height: 1024,
      rgb: [239, 232, 218]
    },
    {
      path: "internal/stages/P7-build-qa/v1/screenshots/home-1440.png",
      width: 1440,
      height: 900,
      rgb: [231, 221, 203]
    }
  ];
  const screenshotPaths = screenshotSpecs.map((spec) => spec.path);
  for (const spec of screenshotSpecs) {
    await writeFile(path.join(workspace, spec.path), makePng(spec.width, spec.height, spec.rgb));
  }

  const qaReport = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceStage: "P7",
    environment: {
      url: "http://localhost:4321",
      build: `fixture-build-${scenario.id}`,
      browser: "Chromium 126",
      operatingSystem: "Linux"
    },
    testedViewports: [
      { name: "mobile", width: 390, height: 844 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "desktop", width: 1440, height: 900 }
    ],
    pagesTested: pageIds,
    functionalTests: [
      {
        id: "FT-01",
        name: "Primary navigation reaches every approved page",
        category: "navigation",
        status: "pass",
        method: "Clicked every primary navigation item in the preview build.",
        evidence: screenshotPaths[0],
        testedAt: now,
        notes: "Keyboard and pointer navigation both reach the approved pages."
      },
      {
        id: "FT-02",
        name: "Primary call to action works",
        category: "cta",
        status: "pass",
        method: "Activated the primary CTA on the home page and confirmed the target.",
        evidence: screenshotPaths[2],
        testedAt: now,
        notes: "The primary action resolves to the approved contact destination."
      },
      {
        id: "FT-03",
        name: "Mobile menu opens, closes, and navigates",
        category: "mobile_menu",
        status: "pass",
        method: "Opened and closed the mobile menu at 390px, then followed a link.",
        evidence: screenshotPaths[0],
        testedAt: now,
        notes: "Menu is operable by touch and keyboard."
      },
      {
        id: "FT-04",
        name: "Contact form validates and submits",
        category: "form",
        status: "pass",
        method: "Submitted empty, invalid, and valid form states in the fixture.",
        evidence: screenshotPaths[1],
        testedAt: now,
        notes: "Required-field errors and the success state were exercised."
      },
      {
        id: "FT-05",
        name: "Images load without layout failure",
        category: "image_loading",
        status: "pass",
        method: "Loaded every page at each viewport and inspected image rendering.",
        evidence: screenshotPaths[1],
        testedAt: now,
        notes: "Approved images reserve space and render without broken placeholders."
      }
    ],
    accessibilityObservations: [
      {
        id: "AX-01",
        area: "Semantic structure",
        category: "semantics",
        observation: "Each page exposes one main landmark and one h1.",
        method: "Rendered DOM inspection at 390px and 1440px.",
        evidence: screenshotPaths[2],
        status: "pass"
      },
      {
        id: "AX-02",
        area: "Keyboard and focus",
        category: "keyboard",
        observation: "Every interactive element is reachable with a visible focus ring.",
        method: "Keyboard-only traversal of each page in the preview build.",
        evidence: screenshotPaths[0],
        status: "pass"
      },
      {
        id: "AX-03",
        area: "Forms",
        category: "forms",
        observation: "Inputs have visible labels and errors are linked to fields.",
        method: "Inspected labels and error associations after invalid submission.",
        evidence: screenshotPaths[1],
        status: "pass"
      },
      {
        id: "AX-04",
        area: "Colour contrast",
        category: "contrast",
        observation: "Text and interactive colours meet the approved contrast target.",
        method: "Checked computed foreground and background values against the palette.",
        evidence: screenshotPaths[2],
        status: "pass"
      }
    ],
    visualIssues: [
      {
        id: "VQ-01",
        area: "Mobile hero spacing",
        severity: "high",
        description: "Hero content sat too close to the header at 390px.",
        evidence: screenshotPaths[0],
        status: "fixed",
        fix: "Applied the approved mobile section spacing token."
      },
      {
        id: "VQ-02",
        area: "Desktop navigation alignment",
        severity: "low",
        description: "Navigation items were off by 4px at 1440px.",
        evidence: screenshotPaths[2],
        status: "fixed",
        fix: "Aligned navigation to the container edge."
      }
    ],
    issues: [
      {
        id: "IS-01",
        category: "responsive",
        severity: "high",
        pageId: pageIds[0],
        viewport: "390x844",
        description: "Hero content sat too close to the header at 390px.",
        reproductionSteps: ["Open the home page at 390px.", "Observe the hero top spacing."],
        evidence: screenshotPaths[0],
        recommendedFix: "Apply the approved mobile section spacing token.",
        status: "fixed",
        acceptedBy: null,
        acceptanceNote: null
      },
      {
        id: "IS-02",
        category: "visual",
        severity: "low",
        pageId: pageIds[0],
        viewport: "1440x900",
        description: "Navigation items were off by 4px at 1440px.",
        reproductionSteps: ["Open the home page at 1440px.", "Compare navigation to the container edge."],
        evidence: screenshotPaths[2],
        recommendedFix: "Align navigation to the container edge.",
        status: "fixed",
        acceptedBy: null,
        acceptanceNote: null
      }
    ],
    responsiveChecks: [
      {
        id: "RC-01",
        viewport: "mobile",
        width: 390,
        horizontalOverflow: false,
        brokenLayout: false,
        textClipping: false,
        overlappingComponents: false,
        unusableButtons: false,
        navigationFailures: false,
        incorrectImageCrops: false,
        inappropriateContentOrder: false,
        status: "pass",
        evidence: screenshotPaths[0],
        notes: "Mobile layout holds without overflow or unusable controls."
      },
      {
        id: "RC-02",
        viewport: "tablet",
        width: 768,
        horizontalOverflow: false,
        brokenLayout: false,
        textClipping: false,
        overlappingComponents: false,
        unusableButtons: false,
        navigationFailures: false,
        incorrectImageCrops: false,
        inappropriateContentOrder: false,
        status: "pass",
        evidence: screenshotPaths[1],
        notes: "Tablet layout holds and keeps the primary action visible."
      },
      {
        id: "RC-03",
        viewport: "desktop",
        width: 1440,
        horizontalOverflow: false,
        brokenLayout: false,
        textClipping: false,
        overlappingComponents: false,
        unusableButtons: false,
        navigationFailures: false,
        incorrectImageCrops: false,
        inappropriateContentOrder: false,
        status: "pass",
        evidence: screenshotPaths[2],
        notes: "Desktop layout holds and content order matches the approved structure."
      }
    ],
    performanceObservations: [
      {
        id: "PF-01",
        metric: "Largest Contentful Paint",
        observed: "1.8s",
        target: "<= 2.5s",
        status: "pass",
        notes: "Measured on the local preview build with the agreed throttling profile."
      },
      {
        id: "PF-02",
        metric: "Cumulative Layout Shift",
        observed: "0.02",
        target: "<= 0.1",
        status: "pass",
        notes: "Images reserve space before loading."
      }
    ],
    screenshotEvidence: [
      {
        id: "SS-01",
        path: screenshotPaths[0],
        pageId: pageIds[0],
        viewport: "390x844",
        viewportWidth: 390,
        viewportHeight: 844,
        imageWidth: 390,
        imageHeight: 844,
        captureMethod: "playwright",
        capturedAt: now,
        inspected: true
      },
      {
        id: "SS-02",
        path: screenshotPaths[1],
        pageId: pageIds[0],
        viewport: "768x1024",
        viewportWidth: 768,
        viewportHeight: 1024,
        imageWidth: 768,
        imageHeight: 1024,
        captureMethod: "playwright",
        capturedAt: now,
        inspected: true
      },
      {
        id: "SS-03",
        path: screenshotPaths[2],
        pageId: pageIds[0],
        viewport: "1440x900",
        viewportWidth: 1440,
        viewportHeight: 900,
        imageWidth: 1440,
        imageHeight: 900,
        captureMethod: "playwright",
        capturedAt: now,
        inspected: true
      }
    ],
    qualityGates: {
      contentApproved: {
        status: "passed",
        assessedAt: now,
        evidence: "delivery/content-integrity.json",
        notes: "Every required content category is verified public content."
      },
      designApproved: {
        status: "passed",
        assessedAt: now,
        evidence: "design/art-direction.json decision",
        notes: "The human-selected art direction and the P6 system are approved."
      },
      visualQaPassed: {
        status: "passed",
        assessedAt: now,
        evidence: "delivery/qa-report.json screenshots and visual issues",
        notes: "Rendered screenshots were inspected at 390px, 768px, and 1440px."
      },
      functionalQaPassed: {
        status: "passed",
        assessedAt: now,
        evidence: "delivery/qa-report.json functional tests",
        notes: "Navigation, CTA, mobile menu, form, and image loading were tested."
      },
      accessibilityReviewPassed: {
        status: "passed",
        assessedAt: now,
        evidence: "delivery/qa-report.json accessibility observations",
        notes: "Semantics, keyboard, focus, forms, and contrast were reviewed."
      },
      publicationReady: {
        status: "passed",
        assessedAt: now,
        evidence: "delivery/content-integrity.json and delivery/qa-report.json",
        notes: "All quality gates pass and no critical or high issue remains open."
      }
    },
    knownLimitations: [
      "Fixture screenshots are synthetic and do not represent a real client site.",
      "Cross-browser testing was limited to the fixture browser profile."
    ],
    remainingIssues: [],
    verdict: "ready"
  };

  const contentItems = [
    {
      id: "CI-01",
      category: "business_name",
      label: "Business name",
      value: scenario.businessName,
      status: "verified",
      source: {
        type: "client_confirmation",
        reference: "research/client_profile.json",
        capturedAt: now
      },
      lastVerifiedAt: now,
      notes: "Confirmed by the client in intake.",
      intendedUsage: "public_content",
      pageIds
    },
    {
      id: "CI-02",
      category: "contact",
      label: "Public contact channel",
      value: null,
      status: "unknown",
      source: {
        type: "unavailable",
        reference: "No public contact channel was supplied.",
        capturedAt: now
      },
      lastVerifiedAt: null,
      notes: "The fixture does not confirm a public phone number or email address.",
      intendedUsage: "internal_reference",
      pageIds: []
    },
    {
      id: "CI-03",
      category: "product_name",
      label: "Product name",
      value: "Sample menu item",
      status: "sample",
      source: {
        type: "internal_observation",
        reference: "Synthetic fixture content.",
        capturedAt: now
      },
      lastVerifiedAt: null,
      notes: "Sample content used only to exercise the demonstration path.",
      intendedUsage: "demonstration_only",
      pageIds: []
    },
    {
      id: "CI-04",
      category: "product_price",
      label: "Product price",
      value: "—",
      status: "placeholder",
      source: {
        type: "internal_observation",
        reference: "Synthetic fixture placeholder.",
        capturedAt: now
      },
      lastVerifiedAt: null,
      notes: "Placeholder price that must not be published as a real price.",
      intendedUsage: "demonstration_only",
      pageIds: []
    },
    {
      id: "CI-05",
      category: "opening_hours",
      label: "Opening hours",
      value: null,
      status: "unknown",
      source: {
        type: "unavailable",
        reference: "Opening hours are listed as an unknown in the scenario.",
        capturedAt: now
      },
      lastVerifiedAt: null,
      notes: "Opening hours must be supplied and confirmed before publication.",
      intendedUsage: "internal_reference",
      pageIds: []
    },
    {
      id: "CI-06",
      category: "claim",
      label: "Business claim",
      value: "A quiet place to work.",
      status: "pending_verification",
      source: {
        type: "client_statement",
        reference: "Synthetic fixture claim.",
        capturedAt: now
      },
      lastVerifiedAt: null,
      notes: "Claim is not yet supported by evidence and is not public content.",
      intendedUsage: "demonstration_only",
      pageIds: []
    }
  ];
  if (scenario.location) {
    contentItems.splice(1, 0, {
      id: "CI-07",
      category: "address",
      label: "Business address",
      value: scenario.location,
      status: "verified",
      source: {
        type: "client_statement",
        reference: "research/client_profile.json",
        capturedAt: now
      },
      lastVerifiedAt: now,
      notes: "Location confirmed in intake; a full street address may still be required.",
      intendedUsage: "public_content",
      pageIds
    });
  }

  const contentIntegrity = {
    schemaVersion: "1.0.0",
    projectId,
    createdAt: now,
    sourceStage: "P7",
    scope: {
      requiredCategories: scenario.location
        ? ["business_name", "address"]
        : ["business_name"],
      pages: pageIds,
      notes:
        "Required categories follow the confirmed project scope. Optional contact, product, hours, and claim items do not block publication while their status remains explicit."
    },
    items: contentItems,
    publicationReadiness: {
      status: "ready",
      assessedAt: now,
      blockingItemIds: [],
      acceptedExceptionIds: [],
      notes: "Every required category has verified public content in the fixture."
    },
    limitations: [
      "Content items are synthetic and demonstrate the integrity mechanism, not a real client handoff."
    ]
  };

  const qaMarkdown = `# QA Report — ${scenario.businessName}

## Tested viewports
- 390 × 844 (mobile)
- 768 × 1024 (tablet)
- 1440 × 900 (desktop)

## Functional tests
${qaReport.functionalTests.map((test) => `- ${test.id} ${test.name}: ${test.status} — ${test.notes}`).join("\n")}

## Accessibility observations
${qaReport.accessibilityObservations.map((item) => `- ${item.id} ${item.area}: ${item.status} — ${item.observation}`).join("\n")}

## Visual issues
${qaReport.visualIssues.map((issue) => `- ${issue.id} ${issue.severity} ${issue.area}: ${issue.status} — ${issue.description} Fix: ${issue.fix}`).join("\n")}

## Performance observations
${qaReport.performanceObservations.map((item) => `- ${item.id} ${item.metric}: ${item.observed} against ${item.target} — ${item.status}`).join("\n")}

## Screenshot evidence
${qaReport.screenshotEvidence.map((item) => `- ${item.id} ${item.viewport}: ${item.path} (inspected: ${item.inspected})`).join("\n")}

## Known limitations
${qaReport.knownLimitations.map((item) => `- ${item}`).join("\n")}

## Remaining issues
- None blocking.

## Verdict
${qaReport.verdict}
`;

  const handover = `# Handover Report — ${scenario.businessName}

## Website overview
Synthetic fixture site built to exercise the B2D P7 QA workflow.

## Implemented pages
${experience.sitemap.pages.map((page) => `- ${page.id} ${page.title} (${page.path})`).join("\n")}

## Features
- Responsive navigation.
- Approved page sections from the P5 structure.
- Contact form with validation and success/error states.

## Technology stack
- Static HTML and CSS in the fixture.
- Existing client stack would be recorded here in a real project.

## Asset information
- No production photography was supplied for the fixture.
- Real assets remain subject to the P6 asset direction and licensing.

## Deployment instructions
- Build the approved site into \`deliverables/website/\`.
- Deploy through the client's agreed hosting process.
- Run the launch checklist before any public release.

## Known limitations
- Fixture content is synthetic.
- No production domain or analytics integration was exercised.

## Maintenance notes
- Post-launch fixes use a new P7 version.
- Maintenance and support are not implied without a separate agreement.
`;

  await writeFile(
    path.join(workspace, "delivery", "qa-report.json"),
    `${JSON.stringify(qaReport, null, 2)}\n`,
    "utf8"
  );
  await writeFile(
    path.join(workspace, "delivery", "content-integrity.json"),
    `${JSON.stringify(contentIntegrity, null, 2)}\n`,
    "utf8"
  );
  await writeFile(path.join(workspace, "delivery", "qa-report.md"), qaMarkdown, "utf8");
  await writeFile(
    path.join(workspace, "delivery", "handover-report.md"),
    handover,
    "utf8"
  );

  await writeFile(
    path.join(stageDir, "build-plan.md"),
    `# Build Plan — ${scenario.businessName}\n\n## Stack\n- Existing static fixture stack; no framework was forced.\n\n## Environments\n- Local preview and production target to be confirmed.\n\n## Deployment\n- Build into \`deliverables/website/\` and follow the launch checklist.\n`,
    "utf8"
  );
  await writeFile(
    path.join(stageDir, "content-migration.md"),
    `# Content Migration — ${scenario.businessName}\n\n${pageIds.map((pageId) => `- ${pageId}: approved content used; no placeholder claims.`).join("\n")}\n`,
    "utf8"
  );
  await writeFile(path.join(stageDir, "qa-report.md"), qaMarkdown, "utf8");
  await writeFile(
    path.join(stageDir, "launch-checklist.md"),
    `# Launch Checklist — ${scenario.businessName}\n\n- [ ] Domain and DNS confirmed.\n- [ ] Analytics and consent configured.\n- [ ] Redirects and legal pages checked.\n- [ ] Backup and rollback plan recorded.\n- [ ] Client acceptance recorded before public launch.\n`,
    "utf8"
  );
  await writeFile(path.join(stageDir, "handoff.md"), handover, "utf8");

  await writeFile(
    path.join(workspace, "deliverables", "website", "index.html"),
    `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>${scenario.businessName}</title></head>\n<body><main><h1>${scenario.businessName}</h1><p>Approved fixture content.</p></main></body>\n</html>\n`,
    "utf8"
  );

  const gate = {
    schemaVersion: "1.0.0",
    stage: "P7",
    version: 1,
    revisionOf: null,
    status: "in_review",
    inputs: [
      { path: "project.json", kind: "project_manifest" },
      { path: "internal/stages/P6-design-system/v1/gate.json", kind: "approval" },
      { path: "deliverables/design-system/README.md", kind: "stage_output" },
      { path: "design/design-tokens.json", kind: "research_source" },
      { path: "design/components.json", kind: "research_source" },
      { path: "design/interaction-spec.json", kind: "research_source" },
      { path: "experience/sitemap.json", kind: "research_source" },
      { path: "experience/page-structure.json", kind: "research_source" },
      { path: "experience/content-requirements.json", kind: "research_source" }
    ],
    outputs: [
      { path: "internal/stages/P7-build-qa/v1/build-plan.md", audience: "internal" },
      { path: "internal/stages/P7-build-qa/v1/content-migration.md", audience: "internal" },
      { path: "internal/stages/P7-build-qa/v1/qa-report.md", audience: "internal" },
      { path: "internal/stages/P7-build-qa/v1/launch-checklist.md", audience: "internal" },
      { path: "internal/stages/P7-build-qa/v1/handoff.md", audience: "internal" },
      { path: screenshotPaths[0], audience: "internal" },
      { path: screenshotPaths[1], audience: "internal" },
      { path: screenshotPaths[2], audience: "internal" },
      { path: "delivery/qa-report.json", audience: "internal" },
      { path: "delivery/qa-report.md", audience: "internal" },
      { path: "delivery/content-integrity.json", audience: "internal" },
      { path: "delivery/handover-report.md", audience: "internal" },
      { path: "deliverables/website/index.html", audience: "deliverable" }
    ],
    validation: {
      passed: true,
      validatedAt: now,
      validatedBy: "scenario test fixture",
      checks: [
        { id: "schema", status: "pass" },
        { id: "stack-and-conventions-recorded", status: "pass" },
        { id: "content-and-assets-approved", status: "pass" },
        { id: "pages-match-approved-sitemap", status: "pass" },
        { id: "responsive-qa-390-768-1440", status: "pass" },
        { id: "functional-flows-tested", status: "pass" },
        { id: "accessibility-checked", status: "pass" },
        { id: "performance-measured", status: "pass" },
        { id: "screenshots-captured-and-inspected", status: "pass" },
        { id: "no-critical-or-major-open-issues", status: "pass" },
        { id: "metadata-seo-redirects-legal-checked", status: "pass" },
        { id: "launch-and-rollback-documented", status: "pass" },
        { id: "handover-complete", status: "pass" }
      ]
    },
    approval: {
      required: true,
      approvedBy: null,
      approvedAt: null,
      notes: null
    },
    openIssues: [
      "Client acceptance has not yet been recorded.",
      "Production domain, analytics, and consent require confirmation.",
      "Fixture screenshots are synthetic."
    ],
    nextStage: null
  };
  await writeFile(path.join(stageDir, "gate.json"), `${JSON.stringify(gate, null, 2)}\n`, "utf8");

  return { qaReport, contentIntegrity };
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
  const analysis = await writeP2(workspace, scenario, projectId, now);
  const interpretation = await writeP3(workspace, scenario, projectId, now, analysis);
  const pendingArtDirection = await writeP4(workspace, scenario, projectId, now, analysis);
  const artDirection = await approveP4ForP5(workspace, pendingArtDirection, now);
  const experience = await writeP5(workspace, scenario, projectId, now, analysis, artDirection);
  const approvedExperience = await approveP5ForP6(workspace, experience, now);
  const designSystem = await writeP6(
    workspace,
    scenario,
    projectId,
    now,
    artDirection,
    approvedExperience
  );
  await approveP6ForP7(workspace, now);
  const visualQa = await writeP7(
    workspace,
    scenario,
    projectId,
    now,
    approvedExperience,
    designSystem
  );

  const projectFile = path.join(workspace, "project.json");
  const project = await readJson(projectFile);
  project.updatedAt = now;
  project.currentStage = "P7";
  project.stages.P0 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P1 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P2 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P3 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P4 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P5 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P6 = {
    status: "approved",
    currentVersion: 1,
    approvedVersion: 1,
    startedAt: now,
    approvedAt: now
  };
  project.stages.P7 = {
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
  for (const field of [
    "revenuePriorities",
    "customerBehavior",
    "operationalConstraints"
  ]) {
    assert(Array.isArray(business[field]), `${scenario.id}: business profile is missing ${field}`);
  }
  assert(
    business.contentManagement &&
      Array.isArray(business.contentManagement.requirements) &&
      business.contentManagement.status,
    `${scenario.id}: business profile is missing content-management needs`
  );
  assert(
    "differentiation" in business,
    `${scenario.id}: business profile is missing differentiation`
  );

  const analysisFile = await readJson(path.join(workspace, "research", "business_analysis.json"));
  assert(analysisFile.projectId === projectId, `${scenario.id}: analysis projectId mismatch`);
  const dimensionIds = [
    "physical_environment",
    "products_services",
    "customer_experience",
    "existing_visual_identity",
    "market_competitors",
    "audience_culture"
  ];
  for (const dimension of dimensionIds) {
    assert(
      analysisFile.dimensions[dimension],
      `${scenario.id}: analysis is missing dimension ${dimension}`
    );
  }
  const findingIds = new Set(analysisFile.findings.map((item) => item.id));
  assert(findingIds.size === analysisFile.findings.length, `${scenario.id}: duplicate finding IDs`);
  for (const finding of analysisFile.findings) {
    assert(
      ["verified", "observed", "inferred", "unknown"].includes(finding.evidence_status),
      `${scenario.id}: invalid evidence status for ${finding.id}`
    );
    assert(
      ["high", "medium", "low"].includes(finding.confidence),
      `${scenario.id}: invalid confidence for ${finding.id}`
    );
    assert(finding.source?.accessedAt, `${scenario.id}: ${finding.id} has no source access date`);
    assert(
      finding.reasoning && finding.business_implication && finding.design_implication,
      `${scenario.id}: ${finding.id} lacks reasoning, business, or design implication`
    );
    assert(
      !("color" in finding) && !("font" in finding) && !("layout" in finding),
      `${scenario.id}: ${finding.id} prematurely selects design attributes`
    );
  }
  const referenced = [
    ...Object.values(analysisFile.dimensions).flatMap((item) => item.findingIds),
    ...analysisFile.opportunities.flatMap((item) => item.findingIds),
    ...analysisFile.designConstraints.flatMap((item) => item.findingIds)
  ];
  for (const id of referenced) {
    assert(findingIds.has(id), `${scenario.id}: unknown finding referenced: ${id}`);
  }
  assert(
    analysisFile.limitations.length > 0,
    `${scenario.id}: analysis must record its limitations`
  );
  assert(
    analysisFile.findings.some((item) => item.dimension === "market_competitors"),
    `${scenario.id}: market dimension must be recorded even when unknown`
  );
  const marketFinding = analysisFile.findings.find(
    (item) => item.dimension === "market_competitors"
  );
  assert(
    marketFinding.evidence_status === "unknown",
    `${scenario.id}: competitor finding must stay unknown without identifiers`
  );
  assert(analysis.limitations.length > 0, `${scenario.id}: P2 fixture returned no limitations`);

  const brandFile = await readJson(path.join(workspace, "strategy", "brand_interpretation.json"));
  assert(brandFile.projectId === projectId, `${scenario.id}: brand interpretation projectId mismatch`);
  assert(
    ["existing_brand", "client_desired", "b2d_proposed"].includes(
      brandFile.desiredPerception.source
    ),
    `${scenario.id}: desired perception source is not distinguished`
  );
  assert(
    brandFile.currentIdentity && brandFile.desiredIdentity && brandFile.b2dInterpretation,
    `${scenario.id}: existing, desired, and B2D interpretations must all exist`
  );
  assert(
    brandFile.currentPerception &&
      brandFile.currentPerception.evidenceStatus &&
      brandFile.currentPerception.reasoning,
    `${scenario.id}: current customer perception must be recorded separately`
  );
  const brandRefs = [];
  JSON.stringify(brandFile, (key, value) => {
    if ((key === "findingIds" || key === "businessEvidence") && Array.isArray(value)) {
      brandRefs.push(...value);
    }
    return value;
  });
  for (const id of brandRefs) {
    assert(findingIds.has(id), `${scenario.id}: brand interpretation references unknown ${id}`);
  }
  assert(
    brandFile.prohibitedClaims.length > 0,
    `${scenario.id}: brand interpretation must record prohibited claims`
  );

  const artFile = await readJson(path.join(workspace, "design", "art-direction.json"));
  assert(artFile.projectId === projectId, `${scenario.id}: art direction projectId mismatch`);
  assert(artFile.concepts.length === 3, `${scenario.id}: art direction must have three concepts`);
  assert(
    new Set(artFile.concepts.map((item) => item.name)).size === 3,
    `${scenario.id}: concept names must be distinct`
  );
  assert(
    new Set(artFile.concepts.map((item) => item.visualThesis)).size === 3,
    `${scenario.id}: concept theses must be distinct`
  );
  const conceptFields = [
    "name",
    "visualThesis",
    "designRationale",
    "emotionalDirection",
    "visualPersonality",
    "typographyDirection",
    "colorStrategy",
    "photographyDirection",
    "layoutPhilosophy",
    "signatureElement",
    "risks"
  ];
  for (const concept of artFile.concepts) {
    for (const field of conceptFields) {
      assert(concept[field], `${scenario.id}: ${concept.id} is missing ${field}`);
    }
    for (const id of concept.businessEvidence) {
      assert(findingIds.has(id), `${scenario.id}: ${concept.id} references unknown ${id}`);
    }
    assert(
      concept.distinctiveness && concept.strengths.length && concept.weaknesses.length,
      `${scenario.id}: ${concept.id} lacks distinctiveness or trade-offs`
    );
  }
  for (const reference of artFile.references) {
    assert(reference.license, `${scenario.id}: ${reference.id} has no licence note`);
    assert(reference.copyingRisk, `${scenario.id}: ${reference.id} has no copying-risk note`);
  }
  assert(
    pendingArtDirection.decision.status === "pending" &&
      pendingArtDirection.decision.selectedConceptId === null &&
      pendingArtDirection.decision.approvedBy === null,
    `${scenario.id}: art direction must start pending until a human approves`
  );
  assert(
    artFile.decision.status === "approved" &&
      artFile.decision.selectedConceptId === artFile.recommendation.conceptId &&
      artFile.decision.approvedBy &&
      artFile.decision.approvedAt,
    `${scenario.id}: approved art direction must record the selected concept and approver`
  );
  assert(
    artFile.recommendation.conceptId === "C-01",
    `${scenario.id}: art direction should record a recommendation`
  );

  const sitemap = await readJson(path.join(workspace, "experience", "sitemap.json"));
  const flows = await readJson(path.join(workspace, "experience", "user-flows.json"));
  const structure = await readJson(path.join(workspace, "experience", "page-structure.json"));
  const content = await readJson(
    path.join(workspace, "experience", "content-requirements.json")
  );
  assert(sitemap.pages.length >= 3, `${scenario.id}: sitemap is too thin`);
  const pageIds = new Set(sitemap.pages.map((page) => page.id));
  assert(pageIds.size === sitemap.pages.length, `${scenario.id}: duplicate page IDs`);
  for (const page of sitemap.pages) {
    assert(
      page.purpose &&
        page.audienceNeed &&
        page.businessGoal &&
        page.targetAudience &&
        page.userObjective &&
        page.informationPriority &&
        page.expectedUserAction &&
        page.sections.length,
      `${scenario.id}: ${page.id} lacks a page objective, audience, priority, expected action, or sections`
    );
    for (const section of page.sections) {
      assert(
        section.purpose &&
          section.audienceNeed &&
          section.targetAudience &&
          section.userObjective &&
          section.informationPriority &&
          section.contentRequirements.length &&
          section.businessGoal &&
          section.expectedUserAction,
        `${scenario.id}: ${page.id}/${section.id} is missing required traceability fields`
      );
    }
  }
  assert(
    sitemap.conversionPoints.some((point) => point.type === "primary"),
    `${scenario.id}: sitemap must record a primary conversion point`
  );
  for (const point of sitemap.conversionPoints) {
    assert(pageIds.has(point.pageId), `${scenario.id}: conversion point has unknown page`);
  }
  const flowIds = new Set(flows.flows.map((flow) => flow.id));
  assert(flowIds.has(flows.primaryFlowId), `${scenario.id}: primary flow does not exist`);
  const primaryFlow = flows.flows.find((flow) => flow.id === flows.primaryFlowId);
  assert(primaryFlow.priority === "primary", `${scenario.id}: primary flow is not primary`);
  assert(
    primaryFlow.conversionPoint &&
      pageIds.has(primaryFlow.conversionPoint.pageId) &&
      primaryFlow.conversionPoint.type === "primary",
    `${scenario.id}: primary flow does not cover a primary conversion`
  );
  for (const flow of flows.flows) {
    for (const step of flow.steps) {
      assert(pageIds.has(step.pageId), `${scenario.id}: ${flow.id} has unknown page step`);
    }
  }
  assert(
    structure.pages.length === sitemap.pages.length,
    `${scenario.id}: page structure does not cover every page`
  );
  for (const page of structure.pages) {
    const sourcePage = sitemap.pages.find((item) => item.id === page.pageId);
    assert(sourcePage, `${scenario.id}: page structure has unknown page ${page.pageId}`);
    const sectionIds = new Set(sourcePage.sections.map((item) => item.id));
    for (const section of page.sections) {
      assert(
        sectionIds.has(section.sectionId),
        `${scenario.id}: page structure references unknown section ${section.sectionId}`
      );
      assert(
        section.targetAudience &&
          section.userObjective &&
          section.informationPriority &&
          section.expectedUserAction,
        `${scenario.id}: page structure section ${section.sectionId} lacks traceability fields`
      );
    }
  }
  for (const page of content.pageContent) {
    assert(pageIds.has(page.pageId), `${scenario.id}: content requirements has unknown page`);
    for (const gap of page.gaps) {
      assert(gap.owner && gap.status, `${scenario.id}: content gap has no owner or status`);
    }
  }
  for (const type of content.contentTypes) {
    for (const field of type.fields) {
      assert(field.owner && field.status, `${scenario.id}: content field has no owner or status`);
    }
  }
  assert(
    content.contentRisks.length > 0,
    `${scenario.id}: content requirements must record content risks`
  );
  assert(experience.sitemap.pages.length === sitemap.pages.length, `${scenario.id}: P5 fixture mismatch`);

  const designFiles = [
    designSystem.tokens,
    designSystem.typography,
    designSystem.colorPalette,
    designSystem.layoutSpec,
    designSystem.components,
    designSystem.interactionSpec
  ];
  for (const file of designFiles) {
    assert(
      file.sourceConceptId === artFile.decision.selectedConceptId,
      `${scenario.id}: design file does not trace to the selected concept`
    );
  }
  assert(
    designSystem.typography.families.length > 0 &&
      designSystem.typography.scale.length > 0 &&
      designSystem.typography.headings.length > 0 &&
      designSystem.typography.responsive.length > 0,
    `${scenario.id}: typography is incomplete`
  );
  for (const heading of designSystem.typography.headings) {
    assert(heading.token && heading.size && heading.lineHeight, `${scenario.id}: heading is incomplete`);
  }
  for (const role of Object.keys(designSystem.colorPalette.roles)) {
    assert(
      /^#[0-9A-Fa-f]{6}$/.test(designSystem.colorPalette.roles[role].hex),
      `${scenario.id}: colour role ${role} has no valid hex`
    );
  }
  for (const check of designSystem.colorPalette.contrastChecks) {
    assert(
      check.passesAA && check.ratio >= check.minimum,
      `${scenario.id}: contrast check does not pass`
    );
  }
  assert(
    designSystem.colorPalette.roles.interactive &&
      designSystem.colorPalette.states.hover &&
      designSystem.colorPalette.states.focus,
    `${scenario.id}: interactive states are incomplete`
  );
  assert(
    designSystem.layoutSpec.container.maxWidth &&
      designSystem.layoutSpec.grid.columnsMobile &&
      designSystem.layoutSpec.spacingScale.length &&
      designSystem.layoutSpec.breakpoints.length,
    `${scenario.id}: layout system is incomplete`
  );
  const componentIds = new Set();
  for (const component of designSystem.components.components) {
    assert(!componentIds.has(component.id), `${scenario.id}: duplicate component ${component.id}`);
    componentIds.add(component.id);
    assert(
      component.usedOn.length > 0 && component.usedOn.every((pageId) => pageIds.has(pageId)),
      `${scenario.id}: ${component.id} is not tied to approved pages`
    );
    assert(
      component.states.includes("default"),
      `${scenario.id}: ${component.id} has no default state`
    );
    assert(
      component.anatomy.length && component.accessibility.length && component.contentRules.length,
      `${scenario.id}: ${component.id} lacks anatomy, accessibility, or content rules`
    );
    assert(
      component.rationale,
      `${scenario.id}: ${component.id} lacks a traceable rationale`
    );
  }
  for (const interaction of designSystem.interactionSpec.interactions) {
    assert(
      componentIds.has(interaction.componentId),
      `${scenario.id}: ${interaction.id} references unknown component`
    );
    assert(interaction.durationMs >= 0 && interaction.reducedMotion, `${scenario.id}: ${interaction.id} lacks motion rules`);
  }
  const assetDirection = await readFile(path.join(workspace, "design", "asset-direction.md"), "utf8");
  assert(
    assetDirection.includes("A-01") &&
      assetDirection.includes("Aspect ratio") &&
      assetDirection.includes("Crop behavior"),
    `${scenario.id}: asset direction is incomplete`
  );
  const p6Gate = await readJson(
    path.join(workspace, "internal", "stages", "P6-design-system", "v1", "gate.json")
  );
  assert(
    p6Gate.status === "approved" &&
      p6Gate.approval.approvedBy &&
      p6Gate.approval.approvedAt,
    `${scenario.id}: P6 must be approved before P7`
  );
  assert(
    await exists(path.join(workspace, "deliverables", "design-system", "README.md")),
    `${scenario.id}: released design system is missing`
  );

  const qaReport = visualQa.qaReport;
  assert(qaReport.sourceStage === "P7", `${scenario.id}: QA report is not a P7 report`);
  const qaWidths = new Set(qaReport.testedViewports.map((viewport) => viewport.width));
  for (const width of [390, 768, 1440]) {
    assert(qaWidths.has(width), `${scenario.id}: QA report is missing the ${width}px viewport`);
  }
  for (const pageId of qaReport.pagesTested) {
    assert(pageIds.has(pageId), `${scenario.id}: QA report tested an unknown page`);
  }
  assert(
    qaReport.screenshotEvidence.length >= 3 &&
      qaReport.screenshotEvidence.every((item) => item.inspected),
    `${scenario.id}: screenshot evidence was not captured and inspected`
  );
  const screenshotWidths = new Set();
  for (const evidence of qaReport.screenshotEvidence) {
    assert(
      await exists(path.join(workspace, evidence.path)),
      `${scenario.id}: screenshot evidence is missing`
    );
    assert(
      evidence.imageWidth > 1 && evidence.imageHeight > 1 && evidence.captureMethod,
      `${scenario.id}: screenshot evidence lacks real dimensions or capture metadata`
    );
    screenshotWidths.add(evidence.viewportWidth);
  }
  for (const width of [390, 768, 1440]) {
    assert(screenshotWidths.has(width), `${scenario.id}: no screenshot at ${width}px`);
  }
  for (const issue of qaReport.visualIssues) {
    assert(
      issue.severity !== "critical" && issue.severity !== "high"
        ? true
        : issue.status === "fixed",
      `${scenario.id}: unresolved ${issue.severity} visual issue`
    );
  }
  for (const issue of qaReport.issues) {
    assert(
      issue.pageId && issue.severity && issue.reproductionSteps && issue.recommendedFix,
      `${scenario.id}: ${issue.id} lacks classification fields`
    );
  }
  assert(
    qaReport.responsiveChecks.length >= 3 &&
      qaReport.responsiveChecks.every((check) => check.status === "pass"),
    `${scenario.id}: responsive QA did not pass at every required viewport`
  );
  assert(
    qaReport.verdict === "ready" &&
      qaReport.functionalTests.every((test) => test.status === "pass") &&
      qaReport.accessibilityObservations.every((item) => item.status === "pass") &&
      qaReport.performanceObservations.every((item) => item.status === "pass"),
    `${scenario.id}: ready verdict is not supported by passing checks`
  );
  for (const gateName of [
    "contentApproved",
    "designApproved",
    "visualQaPassed",
    "functionalQaPassed",
    "accessibilityReviewPassed",
    "publicationReady"
  ]) {
    assert(
      qaReport.qualityGates[gateName].status === "passed",
      `${scenario.id}: quality gate ${gateName} did not pass`
    );
  }

  const contentIntegrity = visualQa.contentIntegrity;
  assert(
    contentIntegrity.publicationReadiness.status === "ready",
    `${scenario.id}: content readiness is not ready`
  );
  assert(
    contentIntegrity.items.some((item) => item.category === "business_name" && item.status === "verified"),
    `${scenario.id}: business name is not verified public content`
  );
  for (const item of contentIntegrity.items) {
    if (item.intendedUsage === "public_content") {
      assert(item.status === "verified", `${scenario.id}: ${item.id} is public but not verified`);
    }
    if (item.status === "unknown") {
      assert(item.value === null, `${scenario.id}: ${item.id} is unknown but has a value`);
    }
    if (item.status === "sample" || item.status === "placeholder") {
      assert(
        item.intendedUsage !== "public_content",
        `${scenario.id}: ${item.id} is ${item.status} but public`
      );
    }
  }
  const handover = await readFile(
    path.join(workspace, "delivery", "handover-report.md"),
    "utf8"
  );
  for (const heading of [
    "Website overview",
    "Implemented pages",
    "Technology stack",
    "Deployment instructions",
    "Known limitations",
    "Maintenance notes"
  ]) {
    assert(handover.includes(heading), `${scenario.id}: handover is missing ${heading}`);
  }
  const websiteIndex = await readFile(
    path.join(workspace, "deliverables", "website", "index.html"),
    "utf8"
  );
  assert(
    websiteIndex.includes(scenario.businessName) && !websiteIndex.includes("internal/"),
    `${scenario.id}: website deliverable is incomplete or leaks internal paths`
  );
  assert(
    !(await exists(path.join(workspace, "client", "reviews", "acceptance.md"))),
    `${scenario.id}: acceptance must not exist before approval`
  );
  const p7Gate = await readJson(
    path.join(workspace, "internal", "stages", "P7-build-qa", "v1", "gate.json")
  );
  assert(
    p7Gate.status === "in_review" && p7Gate.approval.approvedBy === null,
    `${scenario.id}: P7 gate must remain unapproved until a human approves`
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
