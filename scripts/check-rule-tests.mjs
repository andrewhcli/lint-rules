// Fails when a rule has no sibling test or is not registered in src/index.ts.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const index = readFileSync(join(root, "src/index.ts"), "utf8");
const rules = readdirSync(join(root, "src/rules")).filter(
	(name) => name.endsWith(".ts") && !name.endsWith(".test.ts"),
);

const problems = rules.flatMap((name) => [
	...(existsSync(join(root, "src/rules", name.replace(/\.ts$/, ".test.ts")))
		? []
		: [`src/rules/${name} has no sibling test.`]),
	...(index.includes(`./rules/${name}`) ? [] : [`src/rules/${name} is not registered in src/index.ts.`]),
]);

if (problems.length > 0) {
	for (const problem of problems) console.error(problem);
	process.exit(1);
}

console.log(`All ${rules.length} rules have a sibling test and are registered in src/index.ts.`);
