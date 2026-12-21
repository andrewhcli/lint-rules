# lint-rules

[![CI](https://github.com/andrewhcli/lint-rules/actions/workflows/ci.yml/badge.svg)](https://github.com/andrewhcli/lint-rules/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Oxlint rules that keep TypeScript readable and precisely typed, especially when a coding agent writes most of it.

The rules catch what agents tend to produce: casts like `as unknown as T`, `unknown` leaking through function signatures, boolean flag parameters, copy-pasted functions, vague names like `handleData`, and comments that narrate the code. Every message says what is wrong and how to fix it, so an agent can fix the code instead of silencing the rule.

You copy the rules into your repository. There is no npm package to depend on, and you own your copy.

## Quick start

You need Node 24 and a TypeScript project.

### With a coding agent

Add the install skill to your agent:

```bash
npx skills add andrewhcli/lint-rules --skill install-lint-rules
```

Then ask the agent: "Install lint-rules in this repository." The skill asks which preset you want, copies the rules in, pins the Oxlint version, writes or merges `oxlint.config.ts`, and adds a short block to `CLAUDE.md` and `AGENTS.md` that tells agents to fix lint errors rather than disable rules.

### Without an agent

From the root of your repository:

```bash
git clone --depth 1 https://github.com/andrewhcli/lint-rules /tmp/lint-rules
node /tmp/lint-rules/skills/install-lint-rules/scripts/install.mjs --tier=recommended
npx oxlint
```

The script copies the rules to `tools/oxlint/lint-rules/`, adds `oxlint` and `@oxlint/plugins` as exact-pinned dev dependencies with your package manager, and writes `oxlint.config.ts` if you don't have an Oxlint config yet. It never overwrites an existing config. See [Add to an existing config](#add-to-an-existing-config) for that case.

| Flag | Effect |
| --- | --- |
| `--tier=recommended` or `--tier=strict` | Which preset to enable. Defaults to `recommended`. |
| `--type-aware` | Also enable rules that need type information. Use it only if you run `oxlint --type-aware` with `oxlint-tsgolint` installed. |
| `--force` | Replace an existing `tools/oxlint/lint-rules/` copy. |
| `--skip-install` | Print the dependency install command instead of running it. |

## What it catches

A few lines from [`examples/before.ts`](examples/before.ts):

```ts
export function parseOrder(raw: unknown): OrderShape {
	if (typeof raw === "string") {
		return JSON.parse(raw) as unknown as OrderShape;
	}
	return raw as OrderShape;
}
```

```text
error lint-rules(no-unknown-parameters): Parameter `raw` leaves input unparsed. Accept a named domain type; run the expected schema or parser at the I/O boundary before calling this function.
error lint-rules(no-runtime-typeof): A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
error lint-rules(no-chained-type-assertions): This assertion chain discards type evidence. Keep the original precise type, or parse untrusted input at its boundary before narrowing it.
error lint-rules(require-safety-comment-for-type-assertion): This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
```

The full file trips 28 rules under the strict preset. [`examples/after.ts`](examples/after.ts) is the same program with every finding fixed, and it passes.

## Presets

Pick one. Both set every enabled rule to `error`.

| Preset | Use it when | What it adds |
| --- | --- | --- |
| `recommended()` | You want few false alarms. Start here. | Type-safety rules (casts, `unknown`, `any`, loose dictionaries), readability rules (boolean flags, vague names, near-duplicate functions, complexity), and size limits (3 parameters, 3 levels of nesting, 500 lines per file). |
| `strict()` | Agents write most of the code and you want the strictest rules. | Everything in `recommended()`, plus bans on comments, functions used only once, module mocking in tests, runtime `typeof` checks, `unknown` parameters, and default exports. |

Tests, scripts, config files and generated files get looser limits automatically.

The [rule reference](docs/rules.md) lists every rule with what it catches, why, and its options.

## Configuration

### Change a preset

`recommended()` and `strict()` return a normal Oxlint config. Override rules after the preset's own:

```ts
import { defineConfig } from "oxlint";

import { recommended } from "./tools/oxlint/lint-rules/preset.ts";

const preset = recommended();

export default defineConfig({
	...preset,
	rules: {
		...preset.rules,
		"lint-rules/cognitive-complexity": ["error", { ceiling: 30 }],
		"eslint/max-params": ["error", 4],
	},
});
```

Both presets accept `{ root, typeAware }`. Set `root` if you copied the rules somewhere other than `./tools/oxlint/lint-rules`.

### Add to an existing config

If you already have `oxlint.config.ts`, import the pieces and merge them: `jsPlugins(root)`, `ignorePatterns(root)`, `recommendedPluginRules`, `recommendedCoreRules`, `strictPluginRules`, `strictCoreRules`, `typeAwareRules` and `overrides()`. The [install skill](skills/install-lint-rules/SKILL.md) has a full merge example.

A JSON config such as `.oxlintrc.json` can't import TypeScript. Convert it to `oxlint.config.ts`, or copy the rules into the JSON by hand.

### Update

Re-run the install script with `--force` from a newer copy of this repository. Don't edit `tools/oxlint/lint-rules/` by hand, because the next update replaces it. Put your changes in `oxlint.config.ts` instead.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Oxlint fails to load `oxlint.config.ts` or the plugin | Use Node 22.18 or newer. Node 24 is recommended. Oxlint loads `.ts` files through Node's built-in type stripping. |
| Plugin errors after upgrading Oxlint | `oxlint` and `@oxlint/plugins` must be the same exact version. Upgrade them together. |
| The type-aware rules report nothing | They only run with `oxlint --type-aware` and `oxlint-tsgolint` installed. |
| Lint reports files in `.claude/`, `.cursor/` or the copied plugin | Use the preset's `ignorePatterns`. Both presets already ignore these. |

## Security baseline

A second skill, `install-security-baseline`, sets up a public repository's security defaults. It adds a CI workflow that runs gitleaks, zizmor and OSV-Scanner, Dependabot with a 7-day cooldown, a pre-commit secret scan, and a 7-day delay on new package versions for pnpm, npm or uv. A separate script turns on GitHub's secret scanning, push protection, CodeQL, private vulnerability reporting and a ruleset on the default branch, after it prints every call for you to approve.

```bash
npx skills add andrewhcli/lint-rules --skill install-security-baseline
```

Then ask the agent: "Add the security baseline to this repository." [skills/install-security-baseline/README.md](skills/install-security-baseline/README.md) also has the one-time GitHub account checklist and optional Claude Code settings for your machine.

## Contributing

Issues and pull requests are welcome.

```bash
git clone https://github.com/andrewhcli/lint-rules
cd lint-rules
pnpm install
pnpm check
```

`pnpm check` runs self-lint, typecheck, the rule tests, and checks that the skill's copy of the rules matches `src/`. After changing anything in `src/`, run `pnpm sync:skill-assets`.

Each rule in `src/rules/` needs a sibling `.test.ts` file and an entry in `src/index.ts`. [`AGENTS.md`](AGENTS.md) has the full repository conventions, and `src/upstream/` records how to sync with the source projects.

## Credits

The rules come from two MIT-licensed projects:

- [anti-slop](https://github.com/dmmulroy/anti-slop) by Dillon Mulroy provides the type-safety rules.
- [guardrails](https://github.com/JGalbss/guardrails) by Josh Galbreath provides the readability rules.

This repository picks a subset of each, combines them into one plugin, and adds the two presets. [`NOTICE.md`](NOTICE.md) and `src/upstream/` record the licenses and the exact upstream commits.

## License

[MIT](LICENSE)
