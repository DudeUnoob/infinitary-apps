# Work a pstack assignment

Apply this only when the assignment requests pstack or poteto-mode.
State the finish check and one invariant before editing. Choose the shortest matching path.
Plan-only and read-only requests stop before implementation.

- **Investigate.** Trace one concrete input from entry point to result. Cite the owning code and separate observations from guesses. Name the next check that would disprove the leading explanation.
- **Fix.** Reproduce on the starting revision. Capture a failing behavior test and confirm why it fails. Fix the cause at its owner, rerun the same test and check the nearest case that should remain unchanged. If reproduction fails, report the missing condition before claiming a fix.
- **Build.** Walk the user's path first. When choices matter, compare at least two designs, including reuse, against the finish check and cost of reversal. Implement one end-to-end slice at a time, each with a behavioral check.
- **Refactor.** Capture observable outputs before moving code. Migrate callers, remove the abandoned path and compare the same inputs afterward. Keep behavior changes separate.
- **Improve performance.** Pin the workload, environment, metric and regression limit. Repeat baseline and candidate under the same conditions. Report sample count and spread, verify equivalent output and call overlapping noise inconclusive.
- **Prepare for review.** Inspect the entire change against its base, including new files. Remove incidental churn and speculative abstractions. Run the project's required checks on the final version and exercise the changed boundary directly with safe fixtures.

For every edit, finish with the review preparation step within the task's permissions.
Give the revision or working tree tested, commands, observed versus expected result, remaining risk and any skipped check with its reason. Refresh affected evidence after edits.
Respect the requested handoff. A passing test grants no permission to publish or merge.

For a long run, agree on a budget, stop conditions and reversible checkpoints. At a pause, leave the last verified result, unresolved decision and next check in the task.
If the same correction recurs, propose the smallest structural prevention, such as a type or regression test, for approval.
