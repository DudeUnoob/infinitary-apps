// Regenerate only the guidance admitted by Infinitary. Executables stay in the checkout.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const repo = dirname(import.meta.dirname);
const source = join(repo, "third_party/pstack");
const target = join(repo, ".agents/skills/pstack");
function copy(from, to = from) {
  const path = join(target, to);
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
