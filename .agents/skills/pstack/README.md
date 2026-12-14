# pstack for Infinitary

This fork includes [Lauren Tan's complete Cursor plugin](../../../third_party/pstack/README.md) and an Infinitary runbook.
The [original guide](../../../third_party/pstack/docs/guide/README.md) walks through setup, a first change, verification and overnight work.

## Start here

In a fresh coding session in this checkout, ask for the pstack project skill by name.
To use it through the first mate, run `git rev-parse --show-toplevel` on the computer hosting Infinitary.
Append `/.agents/skills/pstack` to that path and ask the first mate to add a runbook from the resulting absolute folder.
Review the source and choose **Add it**. Start a new project task. If you installed the earlier version, add this version again.

> Use pstack /setup-pstack. Show the available models and let me pick a budget.

> Use pstack /poteto-mode. Trace what happens to an installed skill when the project already has one with the same name. Cite the code. Read only.

> Use pstack /poteto-mode. Check PR 1 in DudeUnoob/infinitary-apps in check mode only. Leave the branch and review threads alone.

Setup saves local choices in the ignored .infinitary/pstack-models.mdc file in this fork. The slash names go in the message. Infinitary does not register Cursor's command menu.
For a code change, give a concrete finish check and the point to stop. The lead follows [the original router](skills/poteto-mode/SKILL.md) and its [22 playbooks](skills/poteto-mode/playbooks).
The [first mate](guide.md) coordinates assignments and the [adapter](adapter.md) maps Cursor operations to the host.
The project remains responsible for its checks and delivery. In this checkout follow [AGENTS.md](../../../AGENTS.md).

## What travels

The installed runbook carries the original 60 skill instructions, playbooks, references, worker instructions and both agent profiles.
Infinitary also lists pstack-entry so a worker can locate instructions hidden from automatic invocation.
While enabled, the adapter reaches project tasks and the runbook skill catalog is available across sessions, including personal sessions. Activation by request is an instruction. Switch off under Settings → Runbooks to withdraw the installed copy from new sessions. The checkout skill is independent.

The installer accepts guidance files only. Keep the full checkout on each computer running scripts and give the lead its absolute third_party/pstack path when working elsewhere.
The GitHub watcher needs Bun and a recent GitHub CLI with `gh pr checks --json`. A PR with no reported checks can yield a status-query blocker. Verify the check count separately and leave the result unresolved.
Cursor services, other plugins, model availability and background workers depend on the host. Copying the source does not provision them.

## Verify the port

The [source revision](https://github.com/cursor/plugins/tree/ff7fef59d8ac8536d08708e1478b23a7877165bb/pstack) has Git tree ID `defc4895e1ba72b7192d051a9560ee9d0c6ad363`. Compare with `git rev-parse HEAD:third_party/pstack`.
The [Claude Code tree](https://github.com/cursor/plugins/tree/ff7fef59d8ac8536d08708e1478b23a7877165bb/harness/pstack) is a generated adapter to the same source.
The original [MIT license](LICENSE.txt) applies to pstack.

After updating the source, run `node scripts/pstack.mjs` and commit the resulting guidance and `.generated.json` together.
The manifest records the last generated content of each file by SHA-256 digest. Regeneration removes retired copies and leaves independently authored files in place.
If a local edit conflicts with an update or removal, move your changes to a separate file, restore the generated copy and run the command again.
Review the diff and re-add the updated runbook in Infinitary.

Run `node --test scripts/pstack.test.mjs` for the regeneration cases and `pnpm exec vitest run src/core/runbooks/pstack.test.ts` for the loader.
The test opens the staged files through the Pi loader in a fresh directory and compares them with the original.
