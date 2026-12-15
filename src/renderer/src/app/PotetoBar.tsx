import { type TaskCostView, taskCostWords } from "@shared/costLimit";
import * as m from "@shared/i18n/messages.generated";
import type { ProjectView, TaskView } from "@shared/tasks";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import {
  commands,
  completion,
  type Mode,
  modeKey,
  notesKey,
  runbookReady,
  savedMode,
} from "./poteto";
import { useProjectFocus } from "./projectFocus";
import { useShellStore } from "./store";
import "./poteto.css";

function Budget({ id, name }: { id: string; name: string }) {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    let alive = true;
    void window.infinitary.repos
      .list()
      .then((repos) => {
        const value = repos.find((repo) => repo.id === id)?.costLimit;
        if (alive && value && "usd" in value) setAmount(String(value.usd));
      })
      .catch(() => setStatus(m.recordTryAgain()));
    return () => {
      alive = false;
    };
  }, [id]);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const usd = Number(amount);
        if (!Number.isFinite(usd) || usd <= 0) return;
        try {
          await window.infinitary.repos.configure(id, { costLimit: { usd } });
          setStatus("✓");
        } catch {
          setStatus(m.recordTryAgain());
        }
      }}
    >
      <label>
        {name} · {m.settingsProjectsCostTitle()} ($)
        <input
          type="number"
          min="0.01"
          step="0.01"
          required
          value={amount}
          // i18n-exempt: ISO currency code
          placeholder="USD"
          onChange={(e) => {
            setAmount(e.target.value);
            setStatus("");
          }}
        />
      </label>
      <button type="submit">
        {m.projectsPickerSave()} {status}
      </button>
    </form>
  );
}

function Panel({
  project,
  mode,
  save,
}: {
  project: string | null;
  mode: Mode;
  save: (mode: Mode) => void;
}) {
  const [models, setModels] = useState<string[]>([]);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [repos, setRepos] = useState<NonNullable<ProjectView["repo"]>[]>([]);
  const [costs, setCosts] = useState<Record<string, TaskCostView>>({});
  const [notes, setNotes] = useState(() => localStorage.getItem(notesKey) ?? "");
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    const failed = () => {
      if (live) setError(true);
    };
    void window.infinitary.models
      .slots()
      .then((view) => {
        if (live)
          setModels(
            view.models
              .filter((row) => row.slots.includes("low"))
              .map((row) => row.provider + "/" + row.id),
          );
      })
      .catch(failed);
    async function refresh() {
      try {
        const board = await window.infinitary.tasks.board();
        if (!live) return;
        setRepos(
          board.projects
            .filter((p) => !p.archived && (!project || p.id === project))
            .flatMap((p) => p.repos ?? (p.repo ? [p.repo] : [])),
        );
        const rows = board.tasks
          .filter((t) => !project || t.projectId === project)
          .sort((a, b) => (b.startedAt ?? 0) - (a.startedAt ?? 0))
          .slice(0, 5);
        setTasks(rows);
        const entries = await Promise.all(
          rows.map(async (task) => [task.id, (await window.infinitary.tasks.detail(task.id)).cost]),
        );
        if (live) setCosts(Object.fromEntries(entries));
      } catch {
        failed();
      }
    }
    void refresh();
    const timer = setInterval(refresh, 15000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [project]);
  return (
    <div className="poteto-panel">
      {(["build", "review"] as const).map((role) => (
        <label key={role}>
          {role === "build" ? m.modelWhyKindBuild() : m.modelWhyKindReview()}
          <select value={mode[role]} onChange={(e) => save({ ...mode, [role]: e.target.value })}>
            <option value="">
              {m.settingsSummaryPointAutomatic()} · {m.settingsReasoningLow()}
            </option>
            {[...new Set([...models, mode[role]].filter(Boolean))].map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label>
        {m.settingsRunbookLessonsName()} · {m.projectsPickerAll()}
        <textarea
          rows={2}
          maxLength={1000}
          value={notes}
          onChange={(e) => {
            const value = e.target.value;
            localStorage.setItem(notesKey, value);
            setNotes(value);
          }}
        />
      </label>
      {repos
        .filter((r) => r.kind !== "personal" && r.id)
        .map((r) => (
          <Budget key={r.id} id={r.id ?? ""} name={r.name} />
        ))}
      {repos.some((r) => r.kind !== "personal" && r.id) && (
        <small>{m.settingsProjectsCostDescription()}</small>
      )}
      <strong>
        {m.settingsProjectsTasksLabel()} · {m.panelSettingsUsage()}
      </strong>
      {tasks.length === 0 && <span>—</span>}
      {tasks.map((task) => {
        const delivery = task.delivery;
        const cost = costs[task.id];
        const url = delivery?.prUrl;
        return (
          <div key={task.id} className="poteto-task">
            <progress
              aria-label={task.title}
              max={5}
              value={
                task.status === "done" || delivery?.prUrl
                  ? 5
                  : delivery?.ci
                    ? 4
                    : delivery?.reviewVerdict || task.reviewOf
                      ? 3
                      : task.status === "active"
                        ? 2
                        : 1
              }
            />
            <div>{task.title}</div>
            <small>
              {[task.status, task.model, delivery?.reviewVerdict, delivery?.ci]
                .filter(Boolean)
                .join(" → ")}
            </small>
            {cost && (
              <span title={taskCostWords(cost).detail}>
                {taskCostWords(cost).amount}
                {cost.unpriced ? " + ?" : ""}
              </span>
            )}
            {url && (
              <button type="button" onClick={() => void window.infinitary.app.openExternal(url)}>
                {/* i18n-exempt: pull request identifier */}
                PR #{delivery.prNumber}
              </button>
            )}
          </div>
        );
      })}
      {error && <span role="alert">{m.recordTryAgain()}</span>}
    </div>
  );
}

export function PotetoBar({
  input,
  focused,
}: {
  input: RefObject<HTMLTextAreaElement | null>;
  focused: boolean;
}) {
  const focus = useProjectFocus();
  const project = focus.focus;
  const [mode, setMode] = useState(() => savedMode(project));
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  // Plain typing should not subscribe a second renderer to every keystroke.
  const chips = useShellStore((s) =>
    s.inputText.includes("/") ? commands(s.inputText).join(" ") : "",
  );
  const text = useShellStore((s) =>
    s.inputText.includes("/") && completion(s.inputText, s.inputCaret ?? s.inputText.length)
      ? s.inputText
      : "",
  );
  const caret = useShellStore((s) => (text ? s.inputCaret : null));
  const bar = useRef<HTMLDivElement>(null);
  const menu = focused && !dismissed ? completion(text, caret ?? text.length) : null;
  const options = menu?.options ?? [];
  const active = index % Math.max(options.length, 1);
  const mark = useCallback((on: boolean) => {
    runbookReady(on);
    setReady(on);
  }, []);
  useEffect(() => {
    setMode(savedMode(project));
    setOpen(false);
  }, [project]);
  useEffect(() => {
    let live = true;
    const refresh = () => {
      void window.infinitary.settings
        .getRunbooks()
        .then((books) => {
          if (live) mark(books.some((b) => b.id === "pstack" && b.enabled));
        })
        .catch(() => {
          if (live) mark(false);
        });
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      live = false;
      runbookReady(false);
      window.removeEventListener("focus", refresh);
    };
  }, [mark]);
  useEffect(() => {
    // Reset the selection when the typed token or insertion point changes.
    if (caret !== null && caret > text.length) return;
    setIndex(0);
    setDismissed(false);
  }, [text, caret]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function save(next: Mode) {
    localStorage.setItem(modeKey(project), JSON.stringify(next));
    setMode(next);
  }
  async function toggle() {
    setError(false);
    setBusy(true);
    try {
      if (!ready) {
        const books = await window.infinitary.settings.setRunbook("pstack", true);
        if (!books.some((b) => b.id === "pstack" && b.enabled)) {
          setError(true);
          return;
        }
        mark(true);
      }
      save({ ...mode, on: !(ready && mode.on) });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  function choose(name: string) {
    if (!menu) return;
    const next = menu.insert(name);
    useShellStore.getState().setInputText(next.text);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(next.caret, next.caret);
    });
  }
  useEffect(() => {
    const field = input.current;
    const selected = options[active];
    if (open || !field || !selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
        return;
      if (event.key === "Escape") setDismissed(true);
      else if (event.key === "ArrowDown" || event.key === "ArrowUp")
        setIndex((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      else if (
        event.key === "Tab" ||
        (event.key === "Enter" && !commands(text).includes("/" + selected))
      )
        choose(selected);
      else return;
      event.preventDefault();
      event.stopPropagation();
    };
    field.addEventListener("keydown", onKey, true);
    return () => field.removeEventListener("keydown", onKey, true);
  });
  const label = project ? focus.projectNames.get(project) : m.projectsPickerAll();
  return (
    <div ref={bar} className="poteto-bar">
      <button
        type="button"
        disabled={busy}
        aria-pressed={ready && mode.on}
        onClick={() => void toggle()}
      >
        {/* i18n-exempt: upstream skill name */}
        Poteto Mode · {ready && mode.on ? m.settingsHooksStateOn() : m.settingsHooksStateOff()}
      </button>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label} ⚙
      </button>
      {chips
        .split(" ")
        .filter(Boolean)
        .map((name) => (
          <mark key={name}>{name}</mark>
        ))}
      {error && <span role="alert">{m.recordTryAgain()}</span>}
      {open && <Panel key={project} project={project} mode={mode} save={save} />}
      {!open && options.length > 0 && (
        <div className="poteto-panel" aria-live="polite">
          {options.slice(Math.max(0, active - 3), Math.max(0, active - 3) + 6).map((name) => (
            <button
              key={name}
              type="button"
              data-active={name === options[active]}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(name)}
            >
              /{name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
