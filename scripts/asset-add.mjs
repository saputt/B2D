#!/usr/bin/env node
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";

const MEDIA_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".csv": "text/csv",
  ".json": "application/json",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".zip": "application/zip",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime"
};

const CATEGORIES = new Set([
  "logo",
  "brand_guidelines",
  "business_photo",
  "product_photo",
  "menu",
  "service_list",
  "document",
  "social_media",
  "competitor_example",
  "reference",
  "other",
  "unknown"
]);

const METHODS = new Set(["text", "image", "pdf", "metadata_only", "not_accessible", "none"]);

function usage() {
  console.error(`Usage:
  node scripts/asset-add.mjs <workspace> <source-file> [options]

Options:
  --category <category>        logo | brand_guidelines | business_photo | product_photo |
                               menu | service_list | document | social_media |
                               competitor_example | reference | other | unknown
  --description "<text>"       What the file shows or contains
  --inspected                  The contents were actually opened and read/viewed
  --method <method>            text | image | pdf | metadata_only | not_accessible | none
  --notes "<text>"             Inspection limitation or detail
  --source-type <type>         client_upload | client_link | supplied_material | other
  --source-reference "<ref>"   Where the file came from, if not the local path

Copies the file byte-for-byte into inputs/assets/ and updates
inputs/asset-inventory.json. The original source file is never modified.`);
}

function parseArgs(argv) {
  const options = {
    positionals: [],
    category: "unknown",
    description: null,
    inspected: false,
    method: null,
    notes: null,
    sourceType: "client_upload",
    sourceReference: null
  };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === "--help" || value === "-h") {
      usage();
      process.exit(0);
    }
    if (value.startsWith("--")) {
      const key = value.slice(2);
      if (key === "inspected") {
        options.inspected = true;
        continue;
      }
      const next = argv[i + 1];
      if (next === undefined) throw new Error(`${value} requires a value`);
      if (key === "category") options.category = next;
      else if (key === "description") options.description = next;
      else if (key === "method") options.method = next;
      else if (key === "notes") options.notes = next;
      else if (key === "source-type") options.sourceType = next;
      else if (key === "source-reference") options.sourceReference = next;
      else throw new Error(`Unknown option: ${value}`);
      i += 1;
      continue;
    }
    options.positionals.push(value);
  }
  return options;
}

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

function safeName(filename) {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "asset";
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const [workspaceArg, sourceArg] = options.positionals;
  if (!workspaceArg || !sourceArg) {
    usage();
    process.exit(1);
  }

  const workspace = path.resolve(workspaceArg);
  const source = path.resolve(sourceArg);
  const projectFile = path.join(workspace, "project.json");
  if (!(await pathExists(projectFile))) {
    throw new Error(`Not a B2D workspace (missing project.json): ${workspace}`);
  }
  if (!(await pathExists(source))) {
    throw new Error(`Source file does not exist: ${source}`);
  }
  if (!CATEGORIES.has(options.category)) {
    throw new Error(`Invalid --category: ${options.category}`);
  }
  if (options.method && !METHODS.has(options.method)) {
    throw new Error(`Invalid --method: ${options.method}`);
  }
  if (options.inspected && (!options.method || options.method === "none" || options.method === "not_accessible")) {
    throw new Error("--inspected requires --method text|image|pdf|metadata_only");
  }
  if (!options.inspected && options.method && options.method !== "none" && options.method !== "not_accessible") {
    throw new Error("--method text|image|pdf|metadata_only is only valid together with --inspected");
  }

  const project = JSON.parse(await readFile(projectFile, "utf8"));
  const inventoryFile = path.join(workspace, "inputs", "asset-inventory.json");
  const assetsDir = path.join(workspace, "inputs", "assets");
  await mkdir(assetsDir, { recursive: true });

  let inventory = {
    schemaVersion: "1.0.0",
    projectId: project.projectId,
    updatedAt: new Date().toISOString(),
    assets: []
  };
  if (await pathExists(inventoryFile)) {
    inventory = JSON.parse(await readFile(inventoryFile, "utf8"));
  }
  if (inventory.projectId !== project.projectId) {
    throw new Error("asset-inventory.json projectId does not match project.json");
  }

  const originalFilename = path.basename(source);
  const buffer = await readFile(source);
  const sha256 = createHash("sha256").update(buffer).digest("hex");
  const duplicate = inventory.assets.find((asset) => asset.sha256 === sha256);
  if (duplicate) {
    console.log(`Already recorded as ${duplicate.id}: ${duplicate.storedPath}`);
    return;
  }

  const nextNumber =
    inventory.assets.reduce((max, asset) => {
      const match = /^A-(\d{3})$/.exec(asset.id);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0) + 1;
  const id = `A-${String(nextNumber).padStart(3, "0")}`;
  const extension = path.extname(originalFilename);
  const storedFilename = `${id}-${safeName(path.basename(originalFilename, extension))}${extension.toLowerCase()}`;
  const storedPath = path.join("inputs", "assets", storedFilename);
  await copyFile(source, path.join(workspace, storedPath));

  const mediaType =
    MEDIA_TYPES[extension.toLowerCase()] ?? "application/octet-stream";
  const capturedAt = new Date().toISOString();
  const asset = {
    id,
    originalFilename,
    storedPath: storedPath.split(path.sep).join("/"),
    mediaType,
    category: options.category,
    description: options.description,
    inspected: options.inspected,
    inspectionMethod: options.inspected ? options.method : options.method ?? "none",
    inspectionNotes: options.notes,
    byteSize: buffer.length,
    sha256,
    source: {
      type: options.sourceType,
      reference: options.sourceReference ?? source,
      capturedAt
    },
    recordedAt: capturedAt
  };
  inventory.assets.push(asset);
  inventory.updatedAt = capturedAt;
  await writeFile(inventoryFile, `${JSON.stringify(inventory, null, 2)}\n`, "utf8");

  console.log(`Added ${id}: ${asset.originalFilename} -> ${asset.storedPath}`);
  console.log(`Category: ${asset.category}; inspected: ${asset.inspected} (${asset.inspectionMethod})`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
