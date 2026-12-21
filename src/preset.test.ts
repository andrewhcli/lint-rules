import assert from "node:assert/strict";
import { test } from "node:test";

import type { OxlintConfig } from "oxlint";

import lintRules from "./index.ts";
import {
	ignorePatterns,
	jsPlugins,
	recommended,
	recommendedPluginRules,
	strict,
	strictPluginRules,
	typeAwareRules,
} from "./preset.ts";

const registered = Object.keys(lintRules.rules)
	.map((rule) => `lint-rules/${rule}`)
	.toSorted();

const enabled = (rules: OxlintConfig["rules"]): string[] => Object.keys(rules ?? {}).toSorted();

test("the two plugin rule groups split the registered rules with no overlap", () => {
	const groups = [...enabled(recommendedPluginRules), ...enabled(strictPluginRules)].toSorted();
	assert.deepEqual(groups, registered);
});

test("strict enables every rule recommended enables, and every plugin rule", () => {
	const strictRules = enabled(strict().rules);
	for (const id of enabled(recommended().rules)) assert.ok(strictRules.includes(id), id);
	for (const id of registered) assert.ok(strictRules.includes(id), id);
});

test("recommended leaves the strict plugin rules and import/no-default-export off", () => {
	const rules = enabled(recommended().rules);
	for (const id of [...enabled(strictPluginRules), "import/no-default-export"]) {
		assert.ok(!rules.includes(id), id);
	}
});

test("type-aware rules are opt in for both tiers", () => {
	for (const preset of [recommended, strict]) {
		const without = enabled(preset().rules);
		const withFlag = enabled(preset({ typeAware: true }).rules);
		for (const id of enabled(typeAwareRules)) {
			assert.ok(!without.includes(id), `${id} is off by default`);
			assert.ok(withFlag.includes(id), `${id} is on with typeAware`);
		}
	}
});

test("unused disable directives are errors", () => {
	assert.equal(recommended().options?.reportUnusedDisableDirectives, "error");
});

test("specifiers start with the root and the root is ignored", () => {
	const root = "./vendor/lint";
	for (const entry of jsPlugins(root)) {
		assert.ok(typeof entry === "object" && entry.specifier.startsWith(`${root}/`));
	}
	assert.ok(ignorePatterns(root).includes("vendor/lint/**"));
	assert.ok(ignorePatterns(root).includes("node_modules/**"));
	assert.ok(ignorePatterns(root).includes(".claude/**"));
	const config = strict({ root });
	assert.deepEqual(config.jsPlugins, jsPlugins(root));
	assert.deepEqual(config.ignorePatterns, ignorePatterns(root));
});
