import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

test("regeneration retires deleted and renamed guidance but preserves local files", (t) => {
  const root = mkdtempSync(join(tmpdir(), "pstack-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, "third_party/pstack");
  const target = join(root, ".agents/skills/pstack");
  const script = join(root, "scripts/pstack.mjs");
  mkdirSync(dirname(script));
  copyFileSync(new URL("./pstack.mjs", import.meta.url), script);
  const generate = () => execFileSync(process.execPath, [script], { cwd: root });
  function put(base, path, text) {
    const file = join(base, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  put(source, "LICENSE", "license");
  put(source, "agents/old.md", "old profile");
  put(source, "skills/old/SKILL.md", "retired");
  put(source, "skills/poteto-mode/playbooks/old.md", "renamed");
  const local = ["adapter.md", "skills/pstack-entry/SKILL.md", "skills/poteto-mode/playbooks/local.md"];
  for (const path of local) put(target, path, "local");
  generate();
  const retired = ["skills/old/SKILL.md", "skills/poteto-mode/agents/old.md", "skills/poteto-mode/playbooks/old.md"];
  for (const path of retired) assert.ok(existsSync(join(target, path)), path);
  rmSync(join(source, "skills/old/SKILL.md"));
  rmSync(join(source, "agents/old.md"));
  renameSync(join(source, retired[2]), join(source, "skills/poteto-mode/playbooks/new.md"));
  for (let round = 0; round < 2; round++) {
    generate();
    for (const path of retired) assert.ok(!existsSync(join(target, path)), "still installed: " + path);
    for (const path of local) assert.equal(readFileSync(join(target, path), "utf8"), "local");
    assert.equal(readFileSync(join(target, "skills/poteto-mode/playbooks/new.md"), "utf8"), "renamed");
  }
});

test("regeneration refuses to remove an edited copy when upstream retires it", (t) => {
  const root = mkdtempSync(join(tmpdir(), "pstack-edited-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, "third_party/pstack");
  const script = join(root, "scripts/pstack.mjs");
  mkdirSync(dirname(script));
  copyFileSync(new URL("./pstack.mjs", import.meta.url), script);
  mkdirSync(join(source, "skills/example"), { recursive: true });
  mkdirSync(join(source, "agents"));
  writeFileSync(join(source, "LICENSE"), "license");
  const original = join(source, "skills/example/SKILL.md");
  const installed = join(root, ".agents/skills/pstack/skills/example/SKILL.md");
  writeFileSync(original, "upstream");
  const generate = () => execFileSync(process.execPath, [script], { cwd: root, stdio: "pipe" });
  generate();
  writeFileSync(installed, "local edit");
  rmSync(original);
  assert.throws(generate, /skills[\\/]example[\\/]SKILL.md/);
  assert.equal(readFileSync(installed, "utf8"), "local edit");
});
