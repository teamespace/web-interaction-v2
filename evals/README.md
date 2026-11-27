# Evals

Each folder is one scenario: `prompt.md` is what the user says, `checks.md` lists what a passing build must show.
Run a scenario by giving the prompt to an agent with the skill installed, then grade the build against `checks.md`
and `node skills/web-interaction-v2/scripts/check.mjs <build>` (must exit 0).
