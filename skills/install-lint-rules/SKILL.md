---
name: install-lint-rules
description: Vendor the lint-rules Oxlint plugin and its recommended or strict preset into a TypeScript repository, pin oxlint, and tell the repository's agents never to silence a rule. Use when a user asks to add lint-rules, anti-slop or guardrails style Oxlint rules, or to set up lint that keeps agent-written code clean.
license: MIT
---

# Install lint-rules

One plugin, `lint-rules`, with 21 rules taken from anti-slop and guardrails, and `preset.ts` with two tiers as code: `recommended()` and `strict()`. The install copies the plugin into the repository, pins `oxlint` and `@oxlint/plugins` to the same exact version, writes or merges the Oxlint config, and adds the lint rules for agents to `CLAUDE.md` / `AGENTS.md`. Keep unrelated work intact.

## Procedure

1. Inspect the repository before you change it.
   - Read its agent instructions (`AGENTS.md`, `CLAUDE.md`).
   - Run `git status`. Leave unrelated changes alone.
   - Find the Oxlint config: `oxlint.config.ts`, `.oxlintrc.json`, or none.
   - Check for an existing `tools/oxlint/lint-rules/`. When it exists, diff it against `<skill-directory>/assets/lint-rules/` before you replace it.
   - Check the Node version. Oxlint loads `.ts` configs and plugins through Node's type stripping, so Node 22.18 or newer is required; Node 24 is recommended.

2. Ask the user which tier to install, unless they already said.
   - `recommended`: casts, untyped values, flag arguments, complexity, size and a few readability rules. Few false hits. The default.
   - `strict`: recommended plus `no-comments`, `single-use-function`, `call-chain`, `no-module-mocking`, `no-runtime-typeof`, `no-unknown-parameters`, `no-known-value-widening` and `import/no-default-export`. Suits a codebase agents write most of.
   - Also ask whether the repository runs `oxlint --type-aware` with `oxlint-tsgolint`. Pass `--type-aware` only when it does.

3. Run the install script from the repository root:

   ```bash
   node <skill-directory>/scripts/install.mjs --tier=recommended
   ```

   - Pass a relative path as the first argument to vendor somewhere other than `tools/oxlint/lint-rules`.
   - It exits with code 1 when the destination exists. Re-run with `--force` only after the diff in step 1.
   - It detects the package manager from `packageManager`, then the lockfile, and adds `oxlint` and `@oxlint/plugins` as exact-pinned devDependencies. It keeps the repository's existing exact `oxlint` version, otherwise it uses the latest release. Pass `--skip-install` to print the command instead.
   - It writes `oxlint.config.ts` only when no Oxlint config exists. It never overwrites one.
   - It adds a marked `## Lint` block to `CLAUDE.md` and `AGENTS.md` (whichever exist; `AGENTS.md` when neither does) and replaces that block on a re-run.

4. When the repository already had an Oxlint config, merge the preset into it. Keep everything the config already has.

   ```ts
   import { defineConfig } from "oxlint";
   import { recommended } from "./tools/oxlint/lint-rules/preset.ts";

   const preset = recommended();

   export default defineConfig({
     ...existing,
     plugins: [...new Set([...(existing.plugins ?? []), ...(preset.plugins ?? [])])],
     options: { ...existing.options, ...preset.options },
     ignorePatterns: [...(preset.ignorePatterns ?? []), ...(existing.ignorePatterns ?? [])],
     jsPlugins: [...(existing.jsPlugins ?? []), ...(preset.jsPlugins ?? [])],
     rules: { ...preset.rules, ...existing.rules },
     overrides: [...(preset.overrides ?? []), ...(existing.overrides ?? [])],
   });
   ```

   - The rule groups are exported on their own too: `recommendedPluginRules`, `recommendedCoreRules`, `strictPluginRules`, `strictCoreRules`, `typeAwareRules`, plus `jsPlugins(root)`, `ignorePatterns(root)` and `overrides()`.
   - When an existing rule conflicts with a preset rule, keep the repository's value and report the difference.
   - When the repository uses `.oxlintrc.json`, JSON cannot import the preset. Offer to convert it to `oxlint.config.ts`. When the user declines, copy the values by hand.

5. Add a `lint` script (`oxlint`) to `package.json` when there is none, then run the repository's lint and typecheck scripts. Report findings in owned source. Fix them only when the user asked for a cleanup, and then follow these rules:
   - Never disable a rule, lower a severity, add a cast, add a non-null assertion, or add a disable comment to make lint pass. Change the code.
   - `cognitive-complexity`, `max-depth`, `max-lines`, `max-params`: split along a boundary the code already has, or replace a run of boolean checks with one classification.
   - `flag-argument`: split the function in two, or take a named union value.
   - `banned-vocabulary`: rename the identifier for what it is.
   - `similar-functions`: merge the two functions, or make the difference a parameter.
   - `single-use-function` and `call-chain` (strict): inline the function into its one caller.
   - `no-comments` (strict): rename, split, or model the state so the code carries the note.
   - Type rules (`no-unknown-*`, `no-unsafe-dictionary-type`, `no-chained-type-assertions`, `no-widen-then-assert`): parse the value at its boundary or keep the precise type.

6. Review the final diff and report: the vendor path, the pinned version, the tier and flags, the files changed, the checks run, and every remaining finding with its file and rule.

## Options

Every threshold is a rule option with a default. Change one only when the user asks, by adding the rule after the preset's rules, for example `{ ...recommended().rules, "lint-rules/cognitive-complexity": ["error", { ceiling: 30 }] }`.

| Rule | Option | Default |
| --- | --- | --- |
| `banned-vocabulary` | `words` | the list in `rules/banned-vocabulary.ts` |
| `call-chain` | `maxDepth` | `1` |
| `cognitive-complexity` | `ceiling` | `22` |
| `no-comments` | `allow` | the directive prefixes in `rules/no-comments.ts` |
| `similar-functions` | `similarity`, `minTokens` | `0.85`, `30` |
| `single-use-function` | `maxLength` | `900` |
| `no-runtime-typeof` | `allowInTypeGuards` | see `rules/no-runtime-typeof.ts` |
| `require-safety-comment-for-type-assertion` | `markers` | see the rule file |

## Updating

Re-run the install with `--force` from a newer copy of this skill. Do not edit the vendored directory by hand.
