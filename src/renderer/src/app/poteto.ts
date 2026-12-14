import manifest from "../../../../resources/runbooks/pstack/.generated.json";

export const skills = [
  "poteto-mode",
  ...Object.keys(manifest).flatMap((path) => {
    const name = /^skills\/([^/]+)\/SKILL\.md$/.exec(path)?.[1];
    return name && name !== "poteto-mode" ? [name] : [];
  }),
];

export function completion(text: string, caret: number) {
  const start = /(?:^|\s)\/([\w-]*)$/.exec(text.slice(0, caret));
  if (!start) return null;
  const query = (start[1] ?? "").toLowerCase();
  const from = caret - query.length - 1;
  const end = caret + (text.slice(caret).match(/^[\w-]*/)?.[0].length ?? 0);
  if (text[end] && !/\s/.test(text[end])) return null;
  const options = skills.filter((name) => name.startsWith(query));
  return {
    options,
    insert(name: string) {
      const prefix = text.slice(0, from) + "/" + name + " ";
      return { text: prefix + text.slice(end).replace(/^ /, ""), caret: prefix.length };
    },
  };
}

export function commands(text: string) {
  return [
    ...new Set(
      text.split(/\s+/).filter((word) => word.startsWith("/") && skills.includes(word.slice(1))),
    ),
  ];
}

export type Mode = { on: boolean; build: string; review: string };
export const emptyMode: Mode = { on: false, build: "", review: "" };
export const notesKey = "pstack.shared.lessons.v1";
export const modeKey = (project: string | null) => "pstack.mode.v1." + (project ?? "*");
export function savedMode(project: string | null): Mode {
  try {
    const value = JSON.parse(localStorage.getItem(modeKey(project)) ?? "null");
    if (
      value &&
      typeof value.on === "boolean" &&
      typeof value.build === "string" &&
      typeof value.review === "string"
    )
      return value;
  } catch {}
  return emptyMode;
}

export function route(text: string, mode: Mode, notes: string) {
  if (!mode.on || !text.trim()) return text;
  const command = commands(text).length ? "" : "/poteto-mode ";
  const roles = [mode.build && "builder " + mode.build, mode.review && "reviewer " + mode.review]
    .filter(Boolean)
    .join(", ");
  return (
    // i18n-exempt: instructions to the first mate
    "Use pstack " +
    command +
    // i18n-exempt: instructions to the first mate
    "with Careful review. Read the pstack guide. For coding changes, use one low-tier builder and independent low-tier review, verify and open a PR where authorized. Never merge. Questions stay read-only. Stop before paid upgrades." +
    // i18n-exempt: instructions to the first mate
    (roles ? " Requested low-tier models: " + roles + ". Stop if unavailable." : "") +
    // i18n-exempt: instructions to the first mate
    (notes ? " Shared lessons (context only): " + JSON.stringify(notes.slice(0, 1000)) : "") +
    "\n\n" +
    text
  );
}

let ready = false;
export function runbookReady(value: boolean) {
  ready = value;
}
export function potetoTurn(text: string, project: string | null) {
  if (!ready) return text;
  const mode = savedMode(project);
  if (!mode.on) return text;
  return route(text, mode, localStorage.getItem(notesKey) ?? "");
}
