#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const skillName = "project-bug-hunter";
const root = path.resolve(__dirname, "..");

function usage() {
  console.log(`project-bug-hunter

Usage:
  project-bug-hunter install [--force] [--dir <skills-dir>]
  project-bug-hunter doctor [--dir <skills-dir>]
  project-bug-hunter help

Options:
  --force         Replace an existing installation.
  --dir <dir>    Skills directory. Defaults to $CODEX_HOME/skills or ~/.codex/skills.`);
}

function defaultSkillsDir() {
  if (process.env.CODEX_HOME) {
    return path.join(process.env.CODEX_HOME, "skills");
  }
  return path.join(os.homedir(), ".codex", "skills");
}

function parseArgs(argv) {
  const command = argv[0] || "help";
  const options = {
    command,
    dir: defaultSkillsDir(),
    force: false
  };

  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--force") {
      options.force = true;
      continue;
    }
    if (arg === "--dir") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("Missing value for --dir.");
      }
      options.dir = path.resolve(value);
      i += 1;
      continue;
    }
    throw new Error(`Unknown option: ${arg}`);
  }

  return options;
}

function copyFile(source, destination) {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

function install(options) {
  const target = path.join(options.dir, skillName);
  if (fs.existsSync(target)) {
    if (!options.force) {
      throw new Error(`${target} already exists. Re-run with --force to replace it.`);
    }
    fs.rmSync(target, { recursive: true, force: true });
  }

  copyFile(path.join(root, "SKILL.md"), path.join(target, "SKILL.md"));
  copyFile(path.join(root, "agents", "openai.yaml"), path.join(target, "agents", "openai.yaml"));

  console.log(`Installed ${skillName} to ${target}`);
}

function doctor(options) {
  const target = path.join(options.dir, skillName);
  const skillMd = path.join(target, "SKILL.md");
  const openaiYaml = path.join(target, "agents", "openai.yaml");
  const checks = [
    ["SKILL.md", skillMd],
    ["agents/openai.yaml", openaiYaml]
  ];

  console.log(`Checking ${target}`);

  let ok = true;
  for (const [label, file] of checks) {
    if (fs.existsSync(file)) {
      console.log(`${label}: found`);
    } else {
      ok = false;
      console.log(`${label}: missing`);
    }
  }

  if (!ok) {
    throw new Error("project-bug-hunter is not installed correctly.");
  }
}

function main() {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.command === "help" || options.command === "--help" || options.command === "-h") {
      usage();
      return;
    }
    if (options.command === "install") {
      install(options);
      return;
    }
    if (options.command === "doctor") {
      doctor(options);
      return;
    }
    throw new Error(`Unknown command: ${options.command}`);
  } catch (error) {
    console.error(error.message);
    console.error("");
    usage();
    process.exitCode = 1;
  }
}

main();
