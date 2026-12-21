import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig, OxlintOverride } from "oxlint";

/**
 * The lint-rules Oxlint configuration, as code. A consumer imports this file from the vendored
 * copy and passes `recommended()` or `strict()` to `defineConfig`. The pieces are exported on
 * their own for a repository that already has a config and merges them in.
 *
 * Node loads this file with type stripping, so it uses erasable syntax only.
 */

export const defaultRoot = "./tools/oxlint/lint-rules";

/** Installed skills and agent instructions are not project source. */
export const agentDirectories: ReadonlyArray<string> = [
	".agent",
	".agents",
	".claude",
	".codex",
	".continue",
	".cursor",
	".gemini",
	".opencode",
	".pi",
	".roo",
	".windsurf",
];

export const jsPlugins = (root: string = defaultRoot): ExternalPluginEntry[] => [
	{ name: "lint-rules", specifier: `${root}/index.ts` },
];

export const ignorePatterns = (root: string = defaultRoot): string[] => [
	"node_modules/**",
	...agentDirectories.map((directory) => `${directory}/**`),
	`${root.replace(/^\.\//, "")}/**`,
];

/** Plugin rules that catch casts, untyped values and readability problems with few false hits. */
export const recommendedPluginRules: DummyRuleMap = {
	"lint-rules/banned-vocabulary": "error",
	"lint-rules/cognitive-complexity": "error",
	"lint-rules/flag-argument": "error",
	"lint-rules/no-chained-type-assertions": "error",
	"lint-rules/no-object-parameters": "error",
	"lint-rules/no-reduce-accumulator-copy": "error",
	"lint-rules/no-reflect-apply": "error",
	"lint-rules/no-reflect-get": "error",
	"lint-rules/no-unknown-returns": "error",
	"lint-rules/no-unknown-type-aliases": "error",
	"lint-rules/no-unsafe-dictionary-type": "error",
	"lint-rules/no-widen-then-assert": "error",
	"lint-rules/require-safety-comment-for-type-assertion": "error",
	"lint-rules/similar-functions": "error",
};

/** Built-in Oxlint rules that carry the rest of the recommended standard. */
export const recommendedCoreRules: DummyRuleMap = {
	"oxc/no-accumulating-spread": "error",
	"eslint/max-params": ["error", 3],
	"eslint/max-depth": ["error", 3],
	"eslint/max-lines": ["error", 500],
	"eslint/no-else-return": ["error", { allowElseIf: false }],
	"eslint/no-lonely-if": "error",
	"typescript/no-explicit-any": "error",
	"typescript/no-non-null-assertion": "error",
	"typescript/consistent-type-imports": "error",
};

/** Plugin rules that are stricter about style and testing; worth it in a codebase agents write. */
export const strictPluginRules: DummyRuleMap = {
	"lint-rules/call-chain": "error",
	"lint-rules/no-comments": "error",
	"lint-rules/no-known-value-widening": "error",
	"lint-rules/no-module-mocking": "error",
	"lint-rules/no-runtime-typeof": "error",
	"lint-rules/no-unknown-parameters": "error",
	"lint-rules/single-use-function": "error",
};

/** `import/no-default-export` needs `"import"` in `plugins`. */
export const strictCoreRules: DummyRuleMap = {
	"import/no-default-export": "error",
};

/** These need `oxlint-tsgolint` installed and `oxlint --type-aware`. */
export const typeAwareRules: DummyRuleMap = {
	"typescript/no-floating-promises": "error",
	"typescript/no-misused-promises": "error",
	"typescript/switch-exhaustiveness-check": "error",
};

const testGlobs = [
	"**/test/**",
	"**/tests/**",
	"**/__tests__/**",
	"**/*.test.*",
	"**/*.spec.*",
	"**/scripts/**",
];
const configGlobs = ["**/*.config.*", "**/.*rc.*"];

/**
 * A test is one scenario per case and a script is not shipped source, so size and complexity
 * limits do not apply. A build tool reads a default export from a config file, and the file
 * explains its choices in comments. A generator wrote the generated files.
 */
export const overrides = (): OxlintOverride[] => [
	{
		files: testGlobs,
		rules: {
			"lint-rules/cognitive-complexity": "off",
			"lint-rules/similar-functions": "off",
			"lint-rules/single-use-function": "off",
			"eslint/max-depth": "off",
			"eslint/max-lines": "off",
		},
	},
	{
		files: configGlobs,
		rules: { "import/no-default-export": "off", "lint-rules/no-comments": "off" },
	},
	{
		files: ["**/generated/**", "**/*.generated.*", "**/*.gen.*"],
		rules: { "import/no-default-export": "off", "lint-rules/no-comments": "off" },
	},
];

export interface PresetOptions {
	/** Where the plugin was vendored. Default `./tools/oxlint/lint-rules`. */
	readonly root?: string;
	/** Enable the rules that need `oxlint --type-aware` and `oxlint-tsgolint`. */
	readonly typeAware?: boolean;
}

const merge = (groups: ReadonlyArray<DummyRuleMap>): DummyRuleMap =>
	Object.fromEntries(groups.flatMap((group) => Object.entries(group)));

const build = (options: PresetOptions, groups: ReadonlyArray<DummyRuleMap>): OxlintConfig => {
	const root = options.root ?? defaultRoot;
	const typeAware = options.typeAware === true ? [typeAwareRules] : [];
	return {
		plugins: ["eslint", "typescript", "unicorn", "oxc", "import"],
		categories: { correctness: "error" },
		options: { reportUnusedDisableDirectives: "error" },
		ignorePatterns: ignorePatterns(root),
		jsPlugins: jsPlugins(root),
		rules: merge([...groups, ...typeAware]),
		overrides: overrides(),
	};
};

/** Rules that catch real problems with few false hits. Start here. */
export const recommended = (options: PresetOptions = {}): OxlintConfig =>
	build(options, [recommendedPluginRules, recommendedCoreRules]);

/** `recommended()` plus the stricter style, comment and testing rules. */
export const strict = (options: PresetOptions = {}): OxlintConfig =>
	build(options, [recommendedPluginRules, recommendedCoreRules, strictPluginRules, strictCoreRules]);
