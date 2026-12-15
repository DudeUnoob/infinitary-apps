# Use pstack in this fork
## Poteto Mode on desktop

On your home computer, focus a project and turn on **Poteto Mode** above the message box. This also enables the built-in pstack runbook. Switching the mode off stops the automatic instructions for that focus. The runbook remains available for manual use. All projects has a separate preference.

Type **/** in a new word. Use the arrows and Tab to insert a skill, or select it with the pointer. Escape dismisses the list. Recognized skills appear above the draft. With the mode on, send a normal request such as “Fix the broken search filter, reproduce it first, open a PR and leave it unmerged.” Questions stay read-only by instruction. Explicit skills take priority over the automatic router.

The gear opens the five most recently started tasks in scope and their estimated costs, model, review and PR state when known. The bar summarizes reported milestones. The build and review menus request models assigned to Low in Intelligence. These requests guide the first mate. The host controls final dispatch. Leave credit overage off and check provider pricing. Saving a dollar limit here changes that repository’s native task-family limit even outside Poteto Mode. It pauses at a safe point after crossing the estimate. Unpriced calls and an in-flight response can exceed it.

Lessons are local notes shared across projects. Text here goes to the model on every mode-enabled message. Keep secrets and project-specific information out. Clear the field to forget a note for future messages. Preferences and notes stay in this desktop profile. The mode adds instructions to the outgoing message, so you can inspect them in history. Keep automatic merge disabled and set the repository to pull request delivery.


## Start the desktop app

Install Git, Node.js 24 and pnpm 11.1.2. Quit any installed copy of Infinitary first.
A source build uses the same saved data by default. For an isolated trial set `INFINITARY_USER_DATA_DIR` to a new empty directory before launch.
On macOS, [local signing](../../../docs/local-code-signing.md) can ask for keychain access.

```sh
git clone --branch feat/poteto-mode https://github.com/DudeUnoob/infinitary-apps.git infinitary-pstack
cd infinitary-pstack
pnpm install --frozen-lockfile
pnpm dev
```

If you already checked out this fork, fetch and switch to `feat/poteto-mode` in a clean checkout instead of cloning again.
After the stacked changes land on the default branch, use that branch for both the checkout and new tasks.

## Connect once

1. Choose **This computer** on first launch and sign in to a provider that can run the first mate.
2. In **Settings → Intelligence**, select an economical first mate and make the low-cost models you want available to the crew. For independent multi-model review, enable two eligible models. Check the actual allowance and prices on your account. Leave **Keep going on credits** off. Set a spending budget where supported. The runbook guides choices but cannot enforce a billing cap.
3. Under **Settings → Runbooks → Built in**, turn on **pstack**. Start a new task. No separate plugin install, relay, Cursor account or background service is needed. The built-in copy takes precedence over an older personal copy with the same ID.
4. Add **DudeUnoob/infinitary-apps** as a GitHub project using an account that can push branches and open pull requests there. Verify the destination is your fork. Choose **pull requests** for delivery, **feat/poteto-mode** as the working branch and **Careful** for independent review. Leave automatic merging off. The first mate can do the work through opening the pull request while you retain the merge decision.

## First task

Paste the following into a new project conversation. The slash name is part of the prompt.

> Use pstack /poteto-mode with Careful review on DudeUnoob/infinitary-apps. Base the fix on feat/poteto-mode. The runbook generator copies non-guidance files from third_party/pstack/agents into the runbook. Reproduce it with an inert helper.mjs alongside an agent Markdown file in the temporary fixture in scripts/pstack.test.mjs. Commit the failing test first. Fix scripts/pstack.mjs so only Markdown agent profiles ship, keep the existing profiles byte-identical, and leave third_party unchanged. Rerun the same test, regenerate twice and verify no drift. Use one low-cost builder and a different low-cost reviewer. Stop if that requires premium models or paid overage. Run the project checks and open one pull request on my fork. Return its URL and the evidence. Do not merge.

A dry run of the generator on a fixture with `agents/helper.mjs` currently produces `skills/poteto-mode/agents/helper.mjs`. The runbook file checker refuses that extension.
The test should prove the helper disappears while the profile remains. If the project requires hosted checks but GitHub reports none, treat that as unresolved.

## How the workflow fits together

The [first mate](../../../resources/runbooks/pstack/guide.md) delegates to the project crew. The [adapter](../../../resources/runbooks/pstack/adapter.md) maps the [original router](../../../resources/runbooks/pstack/skills/poteto-mode/SKILL.md) and [22 playbooks](../../../resources/runbooks/pstack/skills/poteto-mode/playbooks) to native review, validation and delivery.
The host controls available models, credentials, permissions, review and publication. For an economical run keep the scope narrow and skip optional panels.
The runbook switch controls the bundled guidance. The project skill in this folder is independently available to coding clients in this checkout.
[Lauren Tan's full plugin](../../../third_party/pstack/README.md) includes additional tools. Cursor-only services and external plugins need separate access. The native PR flow uses Infinitary's forge tools.

## Maintain the bundle

The [source revision](https://github.com/cursor/plugins/tree/ff7fef59d8ac8536d08708e1478b23a7877165bb/pstack) has Git tree ID `defc4895e1ba72b7192d051a9560ee9d0c6ad363`. Compare with `git rev-parse HEAD:third_party/pstack`.
The [MIT license](../../../resources/runbooks/pstack/LICENSE.txt) accompanies the bundled guidance.

After updating the source, run `node scripts/pstack.mjs` and commit the resulting guidance and `resources/runbooks/pstack/.generated.json` together.
The manifest records each generated file's SHA-256 digest. Regeneration removes retired copies and leaves independently authored files in place.
If an update conflicts with a local edit, move your edits to a separate file and restore the generated copy before retrying.
Run `node --test scripts/pstack.test.mjs` for regeneration and `pnpm exec vitest run src/core/runbooks/pstack.test.ts` for the loader.

## Updates and Windows recovery

Versioned builds have a version ending in `-pstack.N`. Install one of these once to switch from the old preview to fork updates. Infinitary checks this fork's public releases periodically and from **Check for updates**. Windows offers a one-click installer after verifying the SHA-256 published by GitHub. Review the update and save work first. Mac users follow the version link to the verified release and replace the app manually because these local builds lack a shared Developer ID. Do not use the official upstream updater for an older pstack preview.

On Windows, a recorded update (exit 75) or failed background launch now takes the existing **Start it here** path when the previous run has fully stopped. A live or unknown lock is never overridden. This keeps the development profile in place. Quit earlier copies before installing. If the problem continues, inspect the error lines in `%APPDATA%\infinitary-dev\run-last-stop.json`. Do not delete or reset your data.

At 09:17 UTC daily, the fork checks the original project's main branch. If it is ahead, the sync workflow opens one cross-fork pull request or links to the existing one. GitHub must allow Actions to create pull requests. If blocked, the workflow summary provides the comparison link. Use a merge commit to retain ancestry. Pushes to the fork's main branch build and publish a new version after packaging checks. Conflicts, failed builds and failed uploads require attention before an update can be offered.
