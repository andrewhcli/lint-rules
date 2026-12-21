# lint-rules

Oxlint rules for TypeScript that I vendor into my own projects. The main job is keeping agent-written code clean. When lint fails, the agent changes the code. It never disables a rule, adds a cast, or adds a disable comment.

The plugin is one directory of TypeScript. You copy it into a repository at `tools/oxlint/lint-rules/`, register it through `jsPlugins` in `oxlint.config.ts`, and pick one of two presets. Nothing is published to npm.

The rules come from two MIT-licensed projects:

- [anti-slop](https://github.com/dmmulroy/anti-slop) by Dillon Mulroy. Its rules reject casts, `unknown` that leaks past a boundary, and other low-evidence TypeScript.
- [guardrails](https://github.com/JGalbss/guardrails) by Josh Galbreath. Its rules measure readability: flag arguments, cognitive complexity, near-duplicate functions, comments, and one-use functions.

This repository takes a subset of each, puts them in a single `lint-rules` plugin, and adds a two-tier preset. `NOTICE.md` and `src/upstream/` record the licenses and the exact upstream commits.

## Requirements

- Node 24. Oxlint loads `.ts` configs and plugins through Node's type stripping, which Node 22.17 cannot do.
- `oxlint` and `@oxlint/plugins` pinned to the same exact version. This repository tests against 1.98.0.

## Install

### With the skill

Copy `skills/install-lint-rules/` into the agent's skills directory, for example `~/.claude/skills/`, and ask the agent to install lint-rules in the repository. The skill asks for a tier and then runs `scripts/install.mjs`, which does four things:

1. It copies the plugin to `tools/oxlint/lint-rules/`.
2. It detects the package manager and adds `oxlint` and `@oxlint/plugins` as devDependencies at one exact version.
3. It writes `oxlint.config.ts` when the repository has none. When the repository has a config, the script leaves it alone and the agent merges the preset into it.
4. It adds a `## Lint` block to `CLAUDE.md` and `AGENTS.md`. The block tells agents to run lint before finishing and never to silence a rule.

You can also run the script yourself from the target repository's root:

```bash
node ~/repos/personal/lint-rules/skills/install-lint-rules/scripts/install.mjs --tier=recommended
```

The flags are `--tier=recommended|strict`, `--type-aware`, `--force` to replace an existing copy, and `--skip-install` to print the install command instead of running it.

### By hand

1. Copy `src/` without the `*.test.ts` files to `tools/oxlint/lint-rules/`. The skill's `assets/lint-rules/` directory is that copy.
2. Install the pinned dependencies:

   ```bash
   pnpm add -D -E oxlint@1.98.0 @oxlint/plugins@1.98.0
   ```

3. Write `oxlint.config.ts`:

   ```ts
   import { defineConfig } from "oxlint";

   import { recommended } from "./tools/oxlint/lint-rules/preset.ts";

   export default defineConfig(recommended());
   ```

`recommended()` and `strict()` take `{ root, typeAware }`. Set `root` when the plugin lives somewhere other than `./tools/oxlint/lint-rules`. Set `typeAware: true` only when the repository runs `oxlint --type-aware` with `oxlint-tsgolint` installed.

Both presets turn on the `correctness` category and set `reportUnusedDisableDirectives` to `error`. They ignore `node_modules`, agent directories such as `.claude/` and `.cursor/`, and the vendored plugin. To merge into an existing config, use the exported pieces: `jsPlugins(root)`, `ignorePatterns(root)`, `recommendedPluginRules`, `recommendedCoreRules`, `strictPluginRules`, `strictCoreRules`, `typeAwareRules` and `overrides()`.

## Rules

Every rule is at `error`. Plugin rules are named `lint-rules/<rule>`.

### Recommended

| Rule | Source | What it catches | Why |
| --- | --- | --- | --- |
| `flag-argument` | guardrails | A `boolean` parameter. | A caller reading `send(order, true)` has to look up what `true` means. Split the function or pass a named value. |
| `banned-vocabulary` | guardrails | Names with words such as `handler`, `manager`, `helper` and `process`. | These words name a role, not the thing. Agents reach for them often. |
| `similar-functions` | guardrails | Two functions whose token streams are at least 85% the same. | Copy-paste with one changed string. Merge them or pass the difference in. |
| `cognitive-complexity` | guardrails | A function with cognitive complexity above 22. | Nested branching is hard to read. Split the function along a boundary it already has. |
| `no-chained-type-assertions` | anti-slop | `x as unknown as T`. | The double cast throws away the type checker's evidence. |
| `no-widen-then-assert` | anti-slop | A value widened to `unknown` and later cast back. | It is the same double cast, spread across two statements. |
| `require-safety-comment-for-type-assertion` | anti-slop | An `as` cast without a `SAFETY:` comment. | A cast needs a stated invariant. Agents must not add casts at all. |
| `no-unsafe-dictionary-type` | anti-slop | `Record<string, unknown>` and similar dictionaries with no value contract. | Callers get no type for the values. |
| `no-unknown-returns` | anti-slop | A function that returns `unknown`. | It pushes parsing onto every caller. |
| `no-unknown-type-aliases` | anti-slop | `type Payload = unknown`. | The alias hides `unknown` behind a name that looks typed. |
| `no-object-parameters` | anti-slop | A parameter typed `object`, directly or through an alias. | `object` accepts almost anything. |
| `no-reduce-accumulator-copy` | anti-slop | `reduce` that copies the accumulator with `Object.assign({}, acc, ...)`. | It copies the whole object on every step, which is quadratic. |
| `no-reflect-apply` | anti-slop | `Reflect.apply`. | A direct call keeps the types. |
| `no-reflect-get` | anti-slop | `Reflect.get`. | Property access keeps the types. |
| `oxc/no-accumulating-spread` | built-in | `{ ...acc }` or `[...acc]` inside `reduce`. | It is the same quadratic copy in spread syntax. |
| `eslint/max-params` | built-in | More than 3 parameters. | Long parameter lists hide a missing type. |
| `eslint/max-depth` | built-in | Blocks nested more than 3 deep. | Deep nesting is hard to follow. |
| `eslint/max-lines` | built-in | Files over 500 lines. | It keeps modules small enough to read in one sitting. |
| `eslint/no-else-return` | built-in | An `else` after a `return`. | An early return reads flatter. |
| `eslint/no-lonely-if` | built-in | An `if` as the only statement in an `else`. | `else if` says the same thing with one less level. |
| `typescript/no-explicit-any` | built-in | `any`. | `any` turns the type checker off. |
| `typescript/no-non-null-assertion` | built-in | `value!`. | It is a cast that skips the null check. |
| `typescript/consistent-type-imports` | built-in | A value import used only as a type. | `import type` is erased at runtime and states the intent. |

With `typeAware: true`, both tiers add `typescript/no-floating-promises`, `typescript/no-misused-promises` and `typescript/switch-exhaustiveness-check`.

### Strict

Strict is recommended plus these rules:

| Rule | Source | What it catches | Why |
| --- | --- | --- | --- |
| `no-comments` | guardrails | Any comment, except tool directives and `SAFETY:`. | Agents narrate code in comments. The name or structure should carry the meaning. |
| `single-use-function` | guardrails | A private function with one call site. | The reader has to jump to read one line. Inline it. |
| `call-chain` | guardrails | Private functions that call private functions more than 1 level deep. | Inline the inner function into its caller. |
| `no-module-mocking` | anti-slop | `vi.mock`, `jest.mock` and similar. | Module mocks test the wiring, not the behavior. Pass the dependency in. |
| `no-runtime-typeof` | anti-slop | `typeof x === "string"` checks. | They narrow a value without parsing it. Parse at the boundary. |
| `no-unknown-parameters` | anti-slop | A parameter typed `unknown`. | It leaves input unparsed. Accept a domain type. |
| `no-known-value-widening` | anti-slop | `const x: unknown = {}`. | The annotation throws away a type the compiler already knew. |
| `import/no-default-export` | built-in | `export default`. | Named exports keep one name per thing across files. |

### Overrides

Tests, `scripts/` and similar paths turn off `cognitive-complexity`, `similar-functions`, `single-use-function`, `max-depth` and `max-lines`. Config files and generated files turn off `no-comments` and `import/no-default-export`.

### Left out

These upstream rules are not included:

- guardrails: `abc-size`, `halstead-difficulty`, `maintainability-index`, `nested-match`, `participle-function`, `suspect-of-suffix`, and the Effect rules.
- anti-slop: `no-shape-in-symbol-names`, `require-readable-spacing`, `no-array-filter-map`, `no-conditional-empty-object-spread`, and the Effect rules.

## Example

[`examples/before.ts`](examples/before.ts) trips 28 rules under the strict preset. [`examples/after.ts`](examples/after.ts) is the same code written cleanly and reports nothing. `pnpm check:examples` fails when either one changes.

## Development

```bash
pnpm install
pnpm check
```

`pnpm check` runs self-lint, typecheck, the rule tests, the skill asset drift check, the sibling-test check and the example check. After any change under `src/`, run `pnpm sync:skill-assets` to regenerate `skills/install-lint-rules/assets/`.

The repository lints itself with `recommended()`. The files copied verbatim from anti-slop are left out of self-lint, because upstream's own code exceeds this preset's `max-params` and complexity limits and a local fork would make syncs harder. Ported files keep upstream's formatting, which is two spaces in guardrails and mixed in anti-slop. Files written here use tabs.

To sync with upstream, follow the steps in `src/upstream/anti-slop.md` and `src/upstream/guardrails.md`.

## License

MIT. See `LICENSE` and `NOTICE.md`.
