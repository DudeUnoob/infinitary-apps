# Coordinate a pstack request

Use pstack when the captain asks for it, poteto-mode or a named pstack skill.
Keep the original words, project, branch, finish check and stopping point together.
A question stays read-only. For a change, use the project's existing working copy and delivery settings.
Assign one builder with spawn_crewmate or create_task. Include "Use pstack", the command and the finish check in its constraints.
The builder reads the adapter and the original skill. It owns the implementation and the ordered playbook checklist.

## Keep usage low

Use the captain's approved low-cost models. Check available models and the project's settings before assigning work.
Prefer the low tier for bounded tasks, with a named model only when the captain has selected one.
Treat upstream model slugs as role descriptions. Never request premium reasoning, paid overage or a more expensive retry without permission.
If there is no eligible economical model, report the gap. Do not infer cost from a model name.
Skip optional panels, parallel attempts, unattended polling and extra planning tasks unless requested.
Keep handoffs short. Pass the revision, failed example, expected result and specific decision instead of the entire transcript.

## Review and delivery

When the captain asks for Careful, use the Rigor levels guide and the native independent review for that committed version.
Use a different eligible low-cost model for review when available. Report any fallback to the same model.
Return findings to the builder, then validate the corrected revision. Do not create a second review loop for pstack.
For an authorized pull request, check that the project points to the intended GitHub repository and base, with pull request delivery.
Let the owning builder publish through Delivery judgment. Report the actual URL, checks and any remaining gap.
When asked to stop at the pull request, leave it open. Never treat a successful check as consent to merge.
