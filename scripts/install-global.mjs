#!/usr/bin/env node
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const FRAMEWORK_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMMAND_SOURCE = path.join(FRAMEWORK_ROOT, ".opencode", "commands", "b2d.md");
const SKILLS_DIR = path.join(FRAMEWORK_ROOT, "skills");
const CONFIG_DIR = path.join(os.homedir(), ".config", "opencode");
const COMMAND_TARGET = path.join(CONFIG_DIR, "commands", "b2d.md");
const CONFIG_FILE = path.join(CONFIG_DIR, "opencode.json");
const SKILLS_REGISTRATION =
  process.env.B2D_SKILLS_PATH ?? "~/Developer/business-to-design/skills";

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!(await pathExists(COMMAND_SOURCE))) {
    throw new Error(`Missing command source: ${COMMAND_SOURCE}`);
  }
  if (!(await pathExists(SKILLS_DIR))) {
    throw new Error(`Missing skills directory: ${SKILLS_DIR}`);
  }

  await mkdir(path.join(CONFIG_DIR, "commands"), { recursive: true });
  await copyFile(COMMAND_SOURCE, COMMAND_TARGET);

  let config = {};
  if (await pathExists(CONFIG_FILE)) {
    config = JSON.parse(await readFile(CONFIG_FILE, "utf8"));
  }

  if (config.skills !== undefined && !Array.isArray(config.skills)) {
    throw new Error("Global config has a non-array 'skills' value; refusing to overwrite it.");
  }

  config.$schema ??= "https://opencode.ai/config.json";
  config.skills = config.skills ?? [];
  if (!config.skills.includes(SKILLS_REGISTRATION)) {
    config.skills.push(SKILLS_REGISTRATION);
  }

  await writeFile(CONFIG_FILE, `${JSON.stringify(config, null, 2)}\n`, "utf8");

  console.log(`Installed command: ${COMMAND_TARGET}`);
  console.log(`Registered skills: ${SKILLS_REGISTRATION}`);
  console.log(`Config updated in place: ${CONFIG_FILE}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
