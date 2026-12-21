# Rule reference

Every rule in both presets, what it catches, and why. For setup, see the [README](../README.md).

Every rule is at `error`. Plugin rules are named `lint-rules/<rule>`.

## Recommended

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

## Strict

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

## Overrides

Tests, `scripts/` and similar paths turn off `cognitive-complexity`, `similar-functions`, `single-use-function`, `max-depth` and `max-lines`. Config files and generated files turn off `no-comments` and `import/no-default-export`.

## Left out

These upstream rules are not included:

- guardrails: `abc-size`, `halstead-difficulty`, `maintainability-index`, `nested-match`, `participle-function`, `suspect-of-suffix`, and the Effect rules.
- anti-slop: `no-shape-in-symbol-names`, `require-readable-spacing`, `no-array-filter-map`, `no-conditional-empty-object-spread`, and the Effect rules.

## Options

Every threshold is a rule option with a default. To change one, set the rule after the preset's rules, for example `{ ...recommended().rules, "lint-rules/cognitive-complexity": ["error", { ceiling: 30 }] }`.

| Rule | Option | Default |
| --- | --- | --- |
| `banned-vocabulary` | `words` | the list in `src/rules/banned-vocabulary.ts` |
| `call-chain` | `maxDepth` | `1` |
| `cognitive-complexity` | `ceiling` | `22` |
| `no-comments` | `allow` | the directive prefixes in `src/rules/no-comments.ts` |
| `similar-functions` | `similarity`, `minTokens` | `0.85`, `30` |
| `single-use-function` | `maxLength` | `900` |
| `no-runtime-typeof` | `allowInTypeGuards` | see `src/rules/no-runtime-typeof.ts` |
| `require-safety-comment-for-type-assertion` | `markers` | see `src/rules/require-safety-comment-for-type-assertion.ts` |

