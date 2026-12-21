# Upstream: anti-slop

- Repository: https://github.com/dmmulroy/anti-slop
- Commit: 63dbb09f73438e550a6991dc6d778f979ffbf183
- Commit date: 2026-11-20T08:21:42-05:00
- License: MIT, Copyright (c) 2026 Dillon Mulroy. See `anti-slop.LICENSE`.

## Files taken

Copied verbatim, upstream formatting kept:

| Upstream path | Path here |
| --- | --- |
| `src/rules/<rule>.ts` and `<rule>.test.ts` | `src/rules/<rule>.ts` and `<rule>.test.ts` |
| `src/shared/array-method.ts` | `src/shared/array-method.ts` |
| `src/shared/dictionary-types.ts` | `src/shared/dictionary-types.ts` |
| `src/shared/function-parameters.ts` | `src/shared/function-parameters.ts` |
| `src/shared/lexical-type-parameters.ts` | `src/shared/lexical-type-parameters.ts` |
| `src/shared/reflect-method.ts` | `src/shared/reflect-method.ts` |
| `src/shared/scope.ts` | `src/shared/scope.ts` |
| `src/shared/type-alias-resolution.ts` | `src/shared/type-alias-resolution.ts` |

Rules: `no-chained-type-assertions`, `no-known-value-widening`, `no-module-mocking`,
`no-object-parameters`, `no-reduce-accumulator-copy`, `no-reflect-apply`, `no-reflect-get`,
`no-runtime-typeof`, `no-unknown-parameters`, `no-unknown-returns`, `no-unknown-type-aliases`,
`no-unsafe-dictionary-type`, `no-widen-then-assert`, `require-safety-comment-for-type-assertion`.

## Local changes

None. The rules register under the `lint-rules` plugin instead of `anti-slop`; the `tester.run`
labels in the tests still say `anti-slop/...`.

## Left out on purpose

`no-shape-in-symbol-names`, `require-readable-spacing` (and its vendored eslint-stylistic code),
`no-array-filter-map`, `no-conditional-empty-object-spread`, and every rule under `src/effect/`.

## Syncing

Clone upstream, diff each file in the table against the commit above, copy the changes over,
run `pnpm check`, then update the commit and date here.
