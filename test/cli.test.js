const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const cli = path.join(root, "bin", "project-bug-hunter.js");

function run(args, options = {}) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: "utf8",
    ...options
  });
}

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "project-bug-hunter-"));
}

test("install copies skill files into a custom skills directory", () => {
  const dir = tempDir();
  const result = run(["install", "--dir", dir]);

  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.ok(fs.existsSync(path.join(dir, "project-bug-hunter", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(dir, "project-bug-hunter", "agents", "openai.yaml")));
  assert.match(result.stdout, /Installed project-bug-hunter/);
});

test("install refuses to overwrite without --force", () => {
  const dir = tempDir();
  assert.equal(run(["install", "--dir", dir]).status, 0);

  const result = run(["install", "--dir", dir]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /already exists/);
});

test("install --force replaces an existing installation", () => {
  const dir = tempDir();
  const installedSkill = path.join(dir, "project-bug-hunter", "SKILL.md");
  assert.equal(run(["install", "--dir", dir]).status, 0);
  fs.writeFileSync(installedSkill, "stale", "utf8");

  const result = run(["install", "--dir", dir, "--force"]);

  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.notEqual(fs.readFileSync(installedSkill, "utf8"), "stale");
});

test("install --force keeps the existing installation when source files are missing", () => {
  const dir = tempDir();
  const brokenRoot = path.join(tempDir(), "broken-package");
  const brokenCli = path.join(brokenRoot, "bin", "project-bug-hunter.js");
  const installedSkill = path.join(dir, "project-bug-hunter", "SKILL.md");
  assert.equal(run(["install", "--dir", dir]).status, 0);
  fs.writeFileSync(installedSkill, "existing install", "utf8");
  fs.mkdirSync(path.dirname(brokenCli), { recursive: true });
  fs.copyFileSync(cli, brokenCli);

  const result = spawnSync(process.execPath, [brokenCli, "install", "--dir", dir, "--force"], {
    cwd: brokenRoot,
    encoding: "utf8"
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Missing package file/);
  assert.equal(fs.readFileSync(installedSkill, "utf8"), "existing install");
});

test("doctor reports an installed skill", () => {
  const dir = tempDir();
  assert.equal(run(["install", "--dir", dir]).status, 0);

  const result = run(["doctor", "--dir", dir]);

  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /SKILL.md: found/);
  assert.match(result.stdout, /agents\/openai.yaml: found/);
});

test("package defines publish and release guard scripts", () => {
  const packageJson = require("../package.json");

  assert.equal(packageJson.scripts.prepublishOnly, "npm test");
  assert.equal(packageJson.scripts["release:patch"], "npm version patch && git push && git push --tags");
  assert.equal(packageJson.scripts["release:minor"], "npm version minor && git push && git push --tags");
});
