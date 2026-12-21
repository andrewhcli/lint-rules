// Copies src/ (without tests) to the install skill's assets. With --check, fails when they differ.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "src");
const destination = join(root, "skills/install-lint-rules/assets/lint-rules");
const check = process.argv.includes("--check");

const shipped = (path) => !path.endsWith(".test.ts");

const files = (directory) =>
	readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) return files(path);
		return shipped(path) ? [path] : [];
	});

const listed = (directory) =>
	existsSync(directory)
		? files(directory)
				.map((path) => relative(directory, path))
				.toSorted()
		: [];

if (check) {
	const expected = listed(source);
	const actual = listed(destination);
	const problems = [
		...expected.filter((path) => !actual.includes(path)).map((path) => `missing: ${path}`),
		...actual.filter((path) => !expected.includes(path)).map((path) => `extra: ${path}`),
		...expected
			.filter((path) => actual.includes(path))
			.filter((path) => readFileSync(join(source, path), "utf8") !== readFileSync(join(destination, path), "utf8"))
			.map((path) => `differs: ${path}`),
	];
	if (problems.length > 0) {
		for (const problem of problems) console.error(problem);
		console.error("Skill assets drifted from src/. Run `pnpm sync:skill-assets`.");
		process.exit(1);
	}
	console.log(`Skill assets match src/ (${expected.length} files).`);
} else {
	rmSync(destination, { recursive: true, force: true });
	mkdirSync(destination, { recursive: true });
	cpSync(source, destination, { recursive: true, filter: (path) => shipped(path) });
	console.log(`Synced ${relative(root, destination)}.`);
}
