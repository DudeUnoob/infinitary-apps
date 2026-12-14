import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { RunbookFacts } from "../../shared/runbooks";
import { projectSkillFolders } from "../session/projectResources";
import { checkRunbookFiles } from "./runbookFiles";
import { Runbooks } from "./runbooks";

const cwd = join(__dirname, "../../..");
const folder = join(cwd, ".agents/skills/pstack");
const section = (file: string) => readFileSync(join(folder, file), "utf8").trim();

it("discovers pstack as a project skill and admits the same folder as an added runbook", () => {
  expect(projectSkillFolders({ cwd })).toContainEqual({ name: "pstack", dir: folder });
  expect(checkRunbookFiles(folder).id).toBe("pstack");
});

it("routes the installed guides by assignment and withdraws them when switched off", () => {
  let states: Record<string, boolean> = {};
  const books = new Runbooks(
    join(cwd, "resources/runbooks"),
    {
      getRunbookStates: () => states,
      setRunbookStates: (next) => {
        states = next;
      },
    },
    () => [folder],
  );
  const task: RunbookFacts = {
    kind: "fix",
    place: "project",
    delivery: "direct-pr",
    care: "standard",
    backend: "pi",
    project: "sample",
  };
  const crew = (kind: string) => books.crew({ ...task, kind }).text;
  expect(books.firstmateGuide("pstack").text).toContain(section("guide.md"));
  for (const kind of ["research", "plan", "fix", "implement", "chore"]) {
    expect(crew(kind)).toContain(section("workflow.md"));
    expect(crew(kind)).not.toContain(section("review.md"));
  }
  expect(crew("review")).toContain(section("review.md"));
  expect(crew("review")).not.toContain(section("workflow.md"));
  expect(books.crew({ ...task, place: "personal" }).text).not.toContain(section("workflow.md"));
  books.set("pstack", false);
  expect(() => books.firstmateGuide("pstack")).toThrow();
  expect(crew("fix")).not.toContain(section("workflow.md"));
  expect(crew("review")).not.toContain(section("review.md"));
});
