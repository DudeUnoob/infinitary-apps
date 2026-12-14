# Try pstack on one change

Start with a question in a fresh coding session in this checkout.

> Use pstack. Trace how a runbook switch affects an already running task and a new task. Cite the code that decides each case. Stop before editing.

Then try a small change on a scratch branch.

> Use pstack. Extend this example so a project retrieval assignment gets the investigation guidance too. First show a failing routing test. Keep personal tasks unaffected. Show the final diff and test results, then stop before pushing.

For a second opinion, give a fresh reviewer the original request and the branch.

> Use pstack to review this branch. Try to get the new guidance in a personal task. Show what you tried and flag missing evidence. Leave the files alone.

## Choose where it runs

- **This checkout.** Codex and Infinitary crew sessions with project skills enabled discover [SKILL.md](SKILL.md). Ask for pstack by name. In a client without project skill discovery, point it at that file.
- **Infinitary across projects.** Run `git rev-parse --show-toplevel` on the home computer and append `/.agents/skills/pstack` to the result. Ask the first mate to add a runbook from that absolute folder. Review the source and reach, then choose **Add it**. Start a new task with “Use pstack”. Adding the runbook copies the folder. Add the updated version again after changing it.

While enabled, the runbook lists a [first-mate guide](guide.md) and supplies [work instructions](workflow.md) or [review instructions](review.md) to matching project assignments across projects.
The instructions ask the agent to apply them only on request. Task type and place control delivery of the text. The app does not parse prompts for a keyword.
Switch it off under Settings → Runbooks to withdraw the installed guidance from new sessions. The checkout's project skill remains independently available.

## Make it yours

After a task, compare the original finish check with the evidence. If the same correction comes up twice, try a test or type that prevents the mistake. Change the playbook only when the decision needs judgment.
Replay the same request in fresh sessions before and after an edit. Compare the actual diff, observed behavior and unnecessary work. Run `pnpm exec vitest run src/core/runbooks/pstack.test.ts` for discovery and routing.

This is a compact adaptation of [Lauren Tan's pstack guide](https://github.com/cursor/plugins/tree/ff7fef59d8ac8536d08708e1478b23a7877165bb/pstack/docs/guide).
The [Claude Code harness](https://github.com/cursor/plugins/tree/ff7fef59d8ac8536d08708e1478b23a7877165bb/harness/pstack) is generated from the same source.
This example uses Infinitary's own assignment, review and delivery mechanisms. It does not install Cursor plugins, select models, start background work or grant merge authority.
