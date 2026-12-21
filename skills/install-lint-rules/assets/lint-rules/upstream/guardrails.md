# Upstream: guardrails

- Repository: https://github.com/JGalbss/guardrails
- Commit: e7db6f670c51188be50e0eb0995eec9eacf429bc
- Commit date: 2026-09-04T12:34:40-04:00
- License: MIT, Copyright (c) 2026 Josh Galbreath. See `guardrails.LICENSE`.

## Files taken

| Upstream path | Path here |
| --- | --- |
| `src/rules/<rule>.ts` and `<rule>.test.ts` | `src/rules/<rule>.ts` and `<rule>.test.ts` |
| `src/options.ts` | `src/shared/options.ts` |
| `src/walk.ts` | `src/shared/walk.ts` |

Rules: `banned-vocabulary`, `call-chain`, `cognitive-complexity`, `flag-argument`, `no-comments`,
`similar-functions`, `single-use-function`.

`src/preset.ts`, `scripts/`, the install skill and the examples here are modeled on guardrails'
versions but rewritten for this repository.

## Local changes

- Rule files import `../shared/options.ts` and `../shared/walk.ts` instead of `../options.ts`
  and `../walk.ts`.
- `src/shared/walk.ts` drops `Halstead`, `halstead`, `DECISIONS`, `cyclomatic` and `lines`,
  which only the excluded metric rules used.
- `no-comments`: the message no longer tells the reader to add an `oxlint-disable` comment;
  it says to ask a person before keeping the comment. Agents must never add disable comments.

The guardrails copy of anti-slop (`src/anti-slop/`) is not used; anti-slop comes straight from
its own repository (see `anti-slop.md`).

## Left out on purpose

`abc-size`, `halstead-difficulty`, `maintainability-index`, `nested-match`,
`participle-function`, `suspect-of-suffix`, and every rule under `src/effect/`.

## Syncing

Clone upstream, diff each file in the table against the commit above (reapplying the local
changes), run `pnpm check`, then update the commit and date here.
