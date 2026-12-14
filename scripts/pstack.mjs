// Regenerate only the guidance admitted by Infinitary. Executables stay in the checkout.
import { copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const repo = dirname(import.meta.dirname);
const source = join(repo, "third_party/pstack");
const target = join(repo, ".agents/skills/pstack");
const generated = new Set();

function destination(name) {
  let path = repo;
  for (const part of [...relative(repo, target).split(sep), ...name.split("/")]) {
    if (!part || part === "." || part === ".." || /[\\:]/.test(part)) {
      throw new Error(`Invalid generated path: ${name}`);
    }
    path = join(path, part);
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink: ${path}`);
    }
  }
  return path;
}

const manifest = destination(".generated.json");
const previous = lstatSync(manifest, { throwIfNoEntry: false })
  ? JSON.parse(readFileSync(manifest, "utf8"))
  : [];

function copy(from, to = from) {
  const name = to.split(sep).join("/");
  if (name.startsWith("skills/pstack-entry/")) return;
  const path = destination(name);
  generated.add(name);
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(join(source, from), path);
}

copy("LICENSE", "LICENSE.txt");
for (const file of readdirSync(join(source, "skills"), { recursive: true })) {
  if (!file.split(/[\\/]/).includes("scripts") && /\.(md|json)$/.test(file)) {
    copy(join("skills", file));
  }
}
for (const agent of readdirSync(join(source, "agents"))) {
  copy(join("agents", agent), join("skills/poteto-mode/agents", agent));
}

for (const name of previous) {
  if (generated.has(name) || name.startsWith("skills/pstack-entry/")) continue;
  if (!name.startsWith("skills/") || name.split("/").includes("scripts")) {
    throw new Error(`Unexpected generated file: ${name}`);
  }
  const path = destination(name);
  if (lstatSync(path, { throwIfNoEntry: false })?.isFile()) unlinkSync(path);
}
writeFileSync(manifest, JSON.stringify([...generated].sort(), null, 2) + "\n");
