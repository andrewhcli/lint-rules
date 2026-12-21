import { defineConfig } from "oxlint";

import { agentDirectories, recommended } from "./src/preset.ts";

// Files copied verbatim from dmmulroy/anti-slop keep upstream's own style so future syncs stay
// clean diffs; src/upstream/anti-slop.md lists them. Upstream's code exceeds this preset's
// max-params and complexity limits, so they are left out of self-lint instead of being forked.
const antiSlopRules = [
	"no-chained-type-assertions",
	"no-known-value-widening",
	"no-module-mocking",
	"no-object-parameters",
	"no-reduce-accumulator-copy",
	"no-reflect-apply",
	"no-reflect-get",
	"no-runtime-typeof",
	"no-unknown-parameters",
	"no-unknown-returns",
	"no-unknown-type-aliases",
	"no-unsafe-dictionary-type",
	"no-widen-then-assert",
	"require-safety-comment-for-type-assertion",
];
const antiSlopShared = [
	"array-method",
	"dictionary-types",
	"function-parameters",
	"lexical-type-parameters",
	"reflect-method",
	"scope",
	"type-alias-resolution",
];
const verbatimAntiSlop = [
	...antiSlopRules.flatMap((rule) => [`src/rules/${rule}.ts`, `src/rules/${rule}.test.ts`]),
	...antiSlopShared.map((module) => `src/shared/${module}.ts`),
];

// The repository lints itself with its own recommended preset, loading the plugin from src/.
// The preset ignores its root, so the ignore list is rebuilt here to keep src/ linted.
export default defineConfig({
	...recommended({ root: "./src" }),
	ignorePatterns: [
		"node_modules/**",
		...agentDirectories.map((directory) => `${directory}/**`),
		"skills/*/assets/**",
		"examples/**",
		...verbatimAntiSlop,
	],
});
