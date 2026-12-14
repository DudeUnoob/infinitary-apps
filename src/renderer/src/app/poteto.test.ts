import { expect, it, vi } from "vitest";
import {
  commands,
  completion,
  emptyMode,
  modeKey,
  notesKey,
  potetoTurn,
  route,
  runbookReady,
  skills,
} from "./poteto";

it("offers every upstream skill and completes the current token only", () => {
  expect(skills).toHaveLength(60);
  expect(completion("/", 1)?.options[0]).toBe("poteto-mode");
  expect(completion("run /td here", 7)?.insert("tdd")).toEqual({ text: "run /tdd here", caret: 9 });
  expect(completion("https://site", 8)).toBeNull();
  expect(completion("/tmp/path", 4)).toBeNull();
  expect(commands("use /tdd /tdd /unknown /architect")).toEqual(["/tdd", "/architect"]);
});
it("keeps drafts intact when off and honors specific commands", () => {
  expect(route("fix", emptyMode, "secret")).toBe("fix");
  expect(route("/tdd fix", { ...emptyMode, on: true }, "")).not.toContain("/poteto-mode");
  expect(route(" ", { ...emptyMode, on: true }, "")).toBe(" ");
});
it("scopes preferences by project, shares lessons and respects a disabled runbook", () => {
  const store = new Map([
    [modeKey("a"), JSON.stringify({ on: true, build: "cheap/a", review: "cheap/b" })],
    [notesKey, "Prefer tests"],
  ]);
  vi.stubGlobal("localStorage", { getItem: (key: string) => store.get(key) });
  try {
    expect(potetoTurn("fix", "a")).toBe("fix");
    runbookReady(true);
    expect(potetoTurn("fix", "b")).toBe("fix");
    expect(potetoTurn("fix", "a")).toMatch(
      /poteto-mode.*Careful.*cheap\/a.*cheap\/b.*Prefer tests/,
    );
  } finally {
    runbookReady(false);
    vi.unstubAllGlobals();
  }
});
