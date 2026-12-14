# Review a pstack assignment

Apply this only when the assignment requests pstack or poteto-mode.
Derive the acceptance check from the original request before reading the builder's conclusion.
Compare the current change with its base. Trace the affected callers and choose a counterexample that would pass the builder's happy path, such as a retry after partial success.

Run the counterexample safely and independently verify the most consequential claim on the current version.
Distinguish observed failures from untested concerns. For each actionable finding give the location, triggering input, expected and actual behavior, impact and smallest regression check.
If there are no findings, say which paths you checked and where uncertainty remains.
Follow the project's review format and authority limits. Return findings to the owner without silently taking over the implementation.
