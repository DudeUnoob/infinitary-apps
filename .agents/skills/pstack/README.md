# Use pstack in this fork

## Start the desktop app

Install Git, Node.js 24 and pnpm 11.1.2. Quit any installed copy of Infinitary first.
A source build uses the same saved data by default. For an isolated trial set `INFINITARY_USER_DATA_DIR` to a new empty directory before launch.
On macOS, [local signing](../../../docs/local-code-signing.md) can ask for keychain access.

```sh
git clone --branch feat/native-pstack https://github.com/DudeUnoob/infinitary-apps.git infinitary-pstack
cd infinitary-pstack
pnpm install --frozen-lockfile
pnpm dev
```

If you already checked out this fork, fetch and switch to `feat/native-pstack` in a clean checkout instead of cloning again.
After the stacked changes land on the default branch, use that branch for both the checkout and new tasks.

## Connect once

1. Choose **This computer** on first launch and sign in to a provider that can run the first mate.
2. In **Settings → Intelligence**, select an economical first mate and make the low-cost models you want available to the crew. For independent multi-model review, enable two eligible models. Check the actual allowance and prices on your account. Leave **Keep going on credits** off. Set a spending budget where supported. The runbook guides choices but cannot enforce a billing cap.
3. Under **Settings → Runbooks → Built in**, turn on **pstack**. Start a new task. No separate plugin install, relay, Cursor account or background service is needed. The built-in copy takes precedence over an older personal copy with the same ID.
4. Add **DudeUnoob/infinitary-apps** as a GitHub project using an account that can push branches and open pull requests there. Verify the destination is your fork. Choose **pull requests** for delivery, **feat/native-pstack** as the working branch and **Careful** for independent review. Leave automatic merging off. The first mate can do the work through opening the pull request while you retain the merge decision.

## First task

Paste the following into a new project conversation. The slash name is part of the prompt.

> Use pstack /poteto-mode with Careful review on DudeUnoob/infinitary-apps. Base the fix on feat/native-pstack. The runbook generator copies non-guidance files from third_party/pstack/agents into the runbook. Reproduce it with an inert helper.mjs alongside an agent Markdown file in the temporary fixture in scripts/pstack.test.mjs. Commit the failing test first. Fix scripts/pstack.mjs so only Markdown agent profiles ship, keep the existing profiles byte-identical, and leave third_party unchanged. Rerun the same test, regenerate twice and verify no drift. Use one low-cost builder and a different low-cost reviewer. Stop if that requires premium models or paid overage. Run the project checks and open one pull request on my fork. Return its URL and the evidence. Do not merge.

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
