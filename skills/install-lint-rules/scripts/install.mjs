#!/usr/bin/env node
// Vendors the lint-rules Oxlint plugin into the current repository.
//
//   node install.mjs [destination] [--tier=recommended|strict] [--type-aware] [--force] [--skip-install]
//
// 1. Copies assets/lint-rules/ to the destination (default tools/oxlint/lint-rules).
// 2. Detects the package manager and adds oxlint and @oxlint/plugins as devDependencies,
//    pinned to the same exact version.
// 3. Writes oxlint.config.ts when the repository has no Oxlint config. When it has one, the
//    config is left alone and the merge snippet is printed for the agent to apply.
// 4. Adds the lint rules for agents to CLAUDE.md and AGENTS.md (whichever exist; AGENTS.md
//    when neither does). The block is replaced, never duplicated, on a re-run.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const skillRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(skillRoot, "assets/lint-rules");
const repo = process.cwd();
const argv = process.argv.slice(2);
const flagValue = (name) => argv.find((entry) => entry.startsWith(`--${name}=`))?.split("=")[1];
const destinationArgument = argv.find((entry) => !entry.startsWith("--"));
const destination = resolve(repo, destinationArgument ?? "tools/oxlint/lint-rules");
const tier = flagValue("tier") ?? "recommended";
const typeAware = argv.includes("--type-aware");

const fail = (message) => {
	console.error(message);
	process.exit(1);
};

if (tier !== "recommended" && tier !== "strict") fail(`--tier must be recommended or strict, not ${tier}.`);
if (!existsSync(source)) fail(`The skill assets are missing at ${source}. Reinstall the skill.`);
if (!existsSync(join(repo, "package.json"))) fail("Run this from the repository root: no package.json here.");
if (existsSync(destination) && !argv.includes("--force")) {
	fail(`Refusing to overwrite ${destination}. Diff it against ${source}, then re-run with --force.`);
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(dirname(destination), { recursive: true });
cpSync(source, destination, { recursive: true });
const relativeDestination = relative(repo, destination).split(sep).join("/");
const root = relativeDestination.startsWith(".") ? relativeDestination : `./${relativeDestination}`;
console.log(`Copied the lint-rules plugin to ${root}.`);

// Package manager: the packageManager field wins, then the lockfile, then npm.
const packageJson = JSON.parse(readFileSync(join(repo, "package.json"), "utf8"));
const lockfiles = [
	["pnpm-lock.yaml", "pnpm"],
	["bun.lock", "bun"],
	["bun.lockb", "bun"],
	["yarn.lock", "yarn"],
	["package-lock.json", "npm"],
];
const installer =
	packageJson.packageManager?.split("@")[0] ??
	lockfiles.find(([lockfile]) => existsSync(join(repo, lockfile)))?.[1] ??
	"npm";

// Version: keep the oxlint the repository already has, else the latest release.
const declared = packageJson.devDependencies?.oxlint ?? packageJson.dependencies?.oxlint;
const installedPath = join(repo, "node_modules/oxlint/package.json");
const installed = existsSync(installedPath) ? JSON.parse(readFileSync(installedPath, "utf8")).version : undefined;
const exact = /^\d+\.\d+\.\d+$/u;
const version = [declared, installed].find((candidate) => exact.test(candidate ?? "")) ??
	execFileSync("npm", ["view", "oxlint", "version"], { encoding: "utf8" }).trim();

const addCommand = {
	pnpm: ["pnpm", ["add", "-D", "-E"]],
	yarn: ["yarn", ["add", "-D", "-E"]],
	bun: ["bun", ["add", "-d", "--exact"]],
	npm: ["npm", ["install", "-D", "-E"]],
}[installer] ?? ["npm", ["install", "-D", "-E"]];
const [command, commandArguments] = addCommand;
const packages = [`oxlint@${version}`, `@oxlint/plugins@${version}`];
if (argv.includes("--skip-install")) {
	console.log(`Skipped install. Run: ${command} ${[...commandArguments, ...packages].join(" ")}`);
} else {
	execFileSync(command, [...commandArguments, ...packages], { cwd: repo, stdio: "inherit" });
	console.log(`Pinned oxlint and @oxlint/plugins to ${version} with ${installer}.`);
}

// Config: write one when there is none; never overwrite an existing one.
const presetOptions = [
	...(root === "./tools/oxlint/lint-rules" ? [] : [`root: "${root}"`]),
	...(typeAware ? ["typeAware: true"] : []),
];
const callArguments = presetOptions.length === 0 ? "" : `{ ${presetOptions.join(", ")} }`;
const existingConfig = [
	"oxlint.config.ts",
	"oxlint.config.mts",
	"oxlint.config.js",
	"oxlint.config.mjs",
	".oxlintrc.json",
	".oxlintrc.jsonc",
].find((name) => existsSync(join(repo, name)));
if (existingConfig === undefined) {
	const config = [
		'import { defineConfig } from "oxlint";',
		"",
		`import { ${tier} } from "${root}/preset.ts";`,
		"",
		`export default defineConfig(${tier}(${callArguments}));`,
		"",
	].join("\n");
	writeFileSync(join(repo, "oxlint.config.ts"), config);
	console.log(`Wrote oxlint.config.ts with ${tier}(${callArguments}).`);
} else {
	console.log(`Left ${existingConfig} unchanged. Merge the ${tier} preset into it by hand:`);
	console.log(`  import { ${tier} } from "${root}/preset.ts";`);
	console.log(`  const preset = ${tier}(${callArguments});`);
	console.log("  Add preset.jsPlugins, preset.ignorePatterns, preset.rules, preset.overrides and");
	console.log("  preset.options to the existing fields; keep every existing entry.");
}

// Agent instructions.
const begin = "<!-- lint-rules:begin -->";
const end = "<!-- lint-rules:end -->";
const block = [
	begin,
	"## Lint",
	"",
	"This repository vendors Oxlint rules at `" + root + "` and enables them in the Oxlint config.",
	"",
	"- Run the lint script (`oxlint`) before you finish any change, and fix every error it reports.",
	"- Never disable a rule, lower its severity, add an `oxlint-disable` comment, add a type cast, or",
	"  add a non-null assertion to make lint pass. Change the code instead.",
	"- Never edit the vendored plugin directory or the preset to silence a rule.",
	end,
].join("\n");
const instructionFiles = ["CLAUDE.md", "AGENTS.md"].filter((name) => existsSync(join(repo, name)));
for (const name of instructionFiles.length === 0 ? ["AGENTS.md"] : instructionFiles) {
	const path = join(repo, name);
	const current = existsSync(path) ? readFileSync(path, "utf8") : "";
	const start = current.indexOf(begin);
	const stop = current.indexOf(end);
	const updated =
		start >= 0 && stop > start
			? current.slice(0, start) + block + current.slice(stop + end.length)
			: `${current}${current === "" || current.endsWith("\n\n") ? "" : current.endsWith("\n") ? "\n" : "\n\n"}${block}\n`;
	writeFileSync(path, updated);
	console.log(`Added the lint rules for agents to ${name}.`);
}
