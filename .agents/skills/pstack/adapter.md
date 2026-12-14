# pstack on Infinitary

Use only for a pstack request or assignment. The captain's scope, host permissions, project instructions, rigor and delivery rules govern every step.

1. Find pstack-entry on the runbook skill list and open its sibling poteto-mode. Its parent directory holds the other skills. In this fork the complete source also lives in third_party/pstack. Prefer the complete source when present at the pinned revision.
2. For /poteto-mode or plain pstack, read poteto-mode/SKILL.md in full. For another command, open the matching skill directly. Resolve every nested /name by reading its sibling SKILL.md even when automatic invocation is disabled. Resolve playbooks, worker.md and references relative to their skill. Read each applicable principle leaf before citing it.
3. The lead owns routing. Copy the selected playbook's steps in order to the task checklist or a progress message and update it as each step completes. Keep its checkpoints, retries, evidence and stop conditions. Workers follow their kickoff without restarting the lead's playbook.
4. Translate Cursor operations below. When a required operation has no equivalent, identify the step, missing capability and remaining work. Never claim it ran. Continue independent steps.

| Cursor operation | Infinitary operation |
| --- | --- |
| Task | Use native delegation if offered, otherwise return a delegation request to the first mate with the original brief and dependency order. Give each fresh worker its own context and working copy. Preserve read-only assignments. |
| poteto-agent or comment-sicko | Read the matching agents/<name>.md in the source root or under staged poteto-mode. Start the kickoff with the original absolute worker.md instruction and include the receiving copy's absolute poteto-mode/SKILL.md path. |
| AskQuestion, todos, resume | Use captain decisions, task progress and the existing conversation respectively. Include prior evidence on a fresh handoff. |
| Model rules and /setup-pstack | Use available provider models and effort settings. Apply the original role and fallback ordering. Map ~/.cursor/rules/pstack-models.mdc to .infinitary/pstack-models.mdc in the project root. Read that file at the start of every pstack assignment if present. On setup write the confirmed upstream rule shape there. Carry role lines in handoffs to other working copies. Report missing diversity or effort levels. |
| Grep, Glob, Read, shell | Use the working copy's search, file and command tools. For script paths use the full source checkout, never the installed guidance directory. |
| Cloud worker, Projects, automation | Use a configured computer, dependent tasks and a supported scheduled task only within the requested scope. Report unavailable Cursor services, external plugins and hooks. |
| PR, checks, review and delivery | Follow the project's forge and review rules. Run the original watch-pr on GitHub with explicit owner and repository. Respect the requested draft state and stopping point. |

Installed guidance includes the text skills. A step needing scripts, assets or automation files needs the full source on that worker. If it is elsewhere, use the absolute source folder supplied in the brief.
