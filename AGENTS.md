# Repository guidance

- `src/` is the canonical plugin. `skills/install-lint-rules/assets/lint-rules/` is a generated copy of `src/` without tests. Never edit the copy. Run `pnpm sync:skill-assets` after every change under `src/`.
- Files ported from anti-slop and guardrails are listed in `src/upstream/*.md` with the commit they came from. Keep them close to upstream. Record every local change in that file.
- Every rule in `src/rules/` has a sibling `<rule>.test.ts` and is registered in `src/index.ts`. `src/preset.test.ts` fails when the preset's rule groups stop matching the registered rules.
- `src/preset.ts` is imported by consumers through Node type stripping, so it uses erasable TypeScript only, with `.ts` extensions on relative imports.
- `oxlint` and `@oxlint/plugins` stay pinned to the same exact version. Bump them together.
- Use Node 24. Run `pnpm check` before committing.
- Never disable a rule, lower a severity, add a cast or add a disable comment to make lint pass. Change the code.
- Files written here use tabs.
- Skill scripts are tested from `test/*.test.mjs`. `scripts/check-security-baseline.mjs` runs zizmor over the files `install-security-baseline` writes, through `uvx` or `pipx`.
