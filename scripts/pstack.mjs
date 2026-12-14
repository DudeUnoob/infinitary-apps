// Regenerate only the guidance admitted by Infinitary. Executables stay in the checkout.
import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const repo = dirname(import.meta.dirname);
const source = join(repo, "third_party/pstack");
const target = join(repo, "resources/runbooks/pstack");
const generated = new Map();
const digest = (data) => createHash("sha256").update(data).digest("hex");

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
  : {};

function collect(from, to = from) {
  const name = to.split(sep).join("/");
  if (name.startsWith("skills/pstack-entry/")) return;
  generated.set(name, readFileSync(join(source, from)));
}

collect("LICENSE", "LICENSE.txt");
for (const file of readdirSync(join(source, "skills"), { recursive: true })) {
  if (!file.split(/[\\/]/).includes("scripts") && /\.(md|json)$/.test(file)) {
    collect(join("skills", file));
  }
}
for (const agent of readdirSync(join(source, "agents"))) {
  collect(join("agents", agent), join("skills/poteto-mode/agents", agent));
}

const next = Object.fromEntries(
  [...generated.keys()].sort().map((name) => [name, digest(generated.get(name))]),
);
const removals = [];
const writes = [];
for (const name of new Set([...Object.keys(previous), ...generated.keys()])) {
  if (name.startsWith("skills/pstack-entry/")) continue;
  if (
    !generated.has(name) &&
    (!name.startsWith("skills/") || name.split("/").includes("scripts"))
  ) {
    throw new Error(`Unexpected generated file: ${name}`);
  }
  const path = destination(name);
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (stat) {
    if (!stat.isFile()) throw new Error(`Expected a file: ${name}`);
    const current = digest(readFileSync(path));
    if (current === next[name]) continue;
    if (current !== previous[name]) throw new Error(`Local changes in ${name}`);
    if (!generated.has(name)) removals.push(path);
  }
  if (generated.has(name)) writes.push([path, generated.get(name)]);
}

for (const path of removals) unlinkSync(path);
for (const [path, data] of writes) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}
writeFileSync(manifest, JSON.stringify(next, null, 2) + "\n");
