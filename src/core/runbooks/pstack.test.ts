import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { scratchDir } from "../../../tests/helpers/scratchDirs";
import type { RunbookFacts } from "../../shared/runbooks";
import { renderAppToolMentions } from "../axi/appToolWords";
import { createCrewmateResourceLoader } from "../pi/piResourceLoader";
import { projectSkillFolders } from "../session/projectResources";
import { checkRunbookFiles } from "./runbookFiles";
import { Runbooks, stageRunbookSkills } from "./runbooks";

const cwd = join(__dirname, "../../..");
const folder = join(cwd, "resources/runbooks/pstack");
const source = join(cwd, "third_party/pstack");
const section = (file: string) =>
  renderAppToolMentions(readFileSync(join(folder, file), "utf8").trim());
const task: RunbookFacts = {
  kind: "fix",
  place: "project",
  delivery: "direct-pr",
  care: "standard",
  backend: "pi",
  project: "sample",
};

function bundled() {
  let states: Record<string, boolean> = {};
  return new Runbooks(join(cwd, "resources/runbooks"), {
    getRunbookStates: () => states,
    setRunbookStates: (next) => {
      states = next;
    },
  });
}

it("keeps the project skill separate from the built-in runbook", () => {
  expect(projectSkillFolders({ cwd })).toContainEqual({
    name: "pstack",
    dir: join(cwd, ".agents/skills/pstack"),
  });
  expect(checkRunbookFiles(folder).id).toBe("pstack");
});

it("serves the adapter to project assignments and withdraws the bundled skills when off", () => {
  const books = bundled();
  expect(books.list().find((book) => book.id === "pstack")).toMatchObject({
    source: "builtin",
    enabled: false,
  });
  expect(books.crew(task).skills.map((skill) => skill.name)).not.toContain("poteto-mode");
  books.set("pstack", true);
  expect(books.firstmateGuide("pstack").text).toContain(section("guide.md"));
  for (const kind of ["research", "plan", "fix", "implement", "chore", "review"]) {
    expect(books.crew({ ...task, kind }).text).toContain(section("adapter.md"));
  }
  expect(books.crew({ ...task, place: "personal" }).text).not.toContain(section("adapter.md"));
  books.set("pstack", false);
  expect(() => books.firstmateGuide("pstack")).toThrow();
  expect(books.crew(task).text).not.toContain(section("adapter.md"));
  expect(books.crew(task).skills.map((skill) => skill.name)).not.toContain("poteto-mode");
});

it("opens every original skill, playbook and agent from a fresh Pi crew session's files", async () => {
  const work = scratchDir("inf-pstack-");
  const books = bundled();
  books.set("pstack", true);
  const runbookSkills = await stageRunbookSkills(books.crew(task).skills, join(work, "skills"));
  const loader = createCrewmateResourceLoader("base", undefined, { cwd: work, runbookSkills });
  await loader.reload();
  const loaded = new Map(loader.getSkills().skills.map((skill) => [skill.name, skill]));
  const entry = loaded.get("pstack-entry");
  expect(entry).toBeDefined();
  expect(entry?.disableModelInvocation).toBeFalsy();
  const root = dirname(dirname(entry?.filePath ?? ""));
  const skills = readdirSync(join(source, "skills"));
  expect(skills).toHaveLength(60);
  for (const name of skills) {
    expect(loaded.get(name)?.filePath).toBe(join(root, name, "SKILL.md"));
  }
  const mode = join(root, "poteto-mode");
  expect(readdirSync(join(mode, "playbooks"))).toHaveLength(22);
  for (const file of readdirSync(source, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".md") || file.split(/[\\/]/).includes("scripts")) continue;
    const [group, ...parts] = file.split(/[\\/]/);
    if (group !== "skills" && group !== "agents") continue;
    const staged = group === "agents" ? join(mode, file) : join(root, ...parts);
    expect(readFileSync(staged, "utf8"), file).toBe(readFileSync(join(source, file), "utf8"));
  }
});
