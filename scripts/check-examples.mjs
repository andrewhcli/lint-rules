// Lints the examples with the strict preset: before.ts must trip every rule listed below,
// after.ts must be clean.
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const oxlint = join(root, "node_modules/.bin/oxlint");
const config = join(root, "examples/lint.config.ts");

const lint = (file) => {
	const run = spawnSync(oxlint, ["-c", config, "--format=json", file], { cwd: root, encoding: "utf8" });
	const start = run.stdout.indexOf("{");
	if (start < 0) throw new Error(`oxlint produced no JSON for ${file}.\n${run.stderr}`);
	return JSON.parse(run.stdout.slice(start)).diagnostics;
};

const expected = [
	"lint-rules(banned-vocabulary)",
	"lint-rules(call-chain)",
	"lint-rules(flag-argument)",
	"lint-rules(no-chained-type-assertions)",
	"lint-rules(no-comments)",
	"lint-rules(no-known-value-widening)",
	"lint-rules(no-object-parameters)",
	"lint-rules(no-reduce-accumulator-copy)",
	"lint-rules(no-reflect-apply)",
	"lint-rules(no-reflect-get)",
	"lint-rules(no-runtime-typeof)",
	"lint-rules(no-unknown-parameters)",
	"lint-rules(no-unknown-returns)",
	"lint-rules(no-unknown-type-aliases)",
	"lint-rules(no-unsafe-dictionary-type)",
	"lint-rules(no-widen-then-assert)",
	"lint-rules(require-safety-comment-for-type-assertion)",
	"lint-rules(similar-functions)",
	"lint-rules(single-use-function)",
	"eslint(max-depth)",
	"eslint(max-params)",
	"eslint(no-else-return)",
	"eslint(no-lonely-if)",
	"import(no-default-export)",
	"oxc(no-accumulating-spread)",
	"typescript(consistent-type-imports)",
	"typescript(no-explicit-any)",
	"typescript(no-non-null-assertion)",
];

const before = lint("examples/before.ts");
const after = lint("examples/after.ts");
const codes = new Set(before.map((diagnostic) => diagnostic.code));

const problems = [
	...expected.filter((code) => !codes.has(code)).map((code) => `examples/before.ts no longer triggers ${code}.`),
	...after.map((diagnostic) => `examples/after.ts: ${diagnostic.code} ${diagnostic.message}`),
];

if (problems.length > 0) {
	for (const problem of problems) console.error(problem);
	process.exit(1);
}

console.log(`examples/before.ts reports ${before.length} problems from ${codes.size} rules; examples/after.ts reports none.`);
