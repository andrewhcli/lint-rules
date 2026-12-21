import { eslintCompatPlugin } from "@oxlint/plugins";

import { bannedVocabularyRule } from "./rules/banned-vocabulary.ts";
import { callChainRule } from "./rules/call-chain.ts";
import { cognitiveComplexityRule } from "./rules/cognitive-complexity.ts";
import { flagArgumentRule } from "./rules/flag-argument.ts";
import { noChainedTypeAssertionsRule } from "./rules/no-chained-type-assertions.ts";
import { noCommentsRule } from "./rules/no-comments.ts";
import { noKnownValueWideningRule } from "./rules/no-known-value-widening.ts";
import { noModuleMockingRule } from "./rules/no-module-mocking.ts";
import { noObjectParametersRule } from "./rules/no-object-parameters.ts";
import { noReduceAccumulatorCopyRule } from "./rules/no-reduce-accumulator-copy.ts";
import { noReflectApplyRule } from "./rules/no-reflect-apply.ts";
import { noReflectGetRule } from "./rules/no-reflect-get.ts";
import { noRuntimeTypeofRule } from "./rules/no-runtime-typeof.ts";
import { noUnknownParametersRule } from "./rules/no-unknown-parameters.ts";
import { noUnknownReturnsRule } from "./rules/no-unknown-returns.ts";
import { noUnknownTypeAliasesRule } from "./rules/no-unknown-type-aliases.ts";
import { noUnsafeDictionaryTypeRule } from "./rules/no-unsafe-dictionary-type.ts";
import { noWidenThenAssertRule } from "./rules/no-widen-then-assert.ts";
import { requireSafetyCommentForTypeAssertionRule } from "./rules/require-safety-comment-for-type-assertion.ts";
import { similarFunctionsRule } from "./rules/similar-functions.ts";
import { singleUseFunctionRule } from "./rules/single-use-function.ts";

/** Every rule of the plugin. Oxlint's jsPlugins loader reads the default export. */
const lintRulesPlugin = eslintCompatPlugin({
	meta: { name: "lint-rules" },
	rules: {
		"banned-vocabulary": bannedVocabularyRule,
		"call-chain": callChainRule,
		"cognitive-complexity": cognitiveComplexityRule,
		"flag-argument": flagArgumentRule,
		"no-chained-type-assertions": noChainedTypeAssertionsRule,
		"no-comments": noCommentsRule,
		"no-known-value-widening": noKnownValueWideningRule,
		"no-module-mocking": noModuleMockingRule,
		"no-object-parameters": noObjectParametersRule,
		"no-reduce-accumulator-copy": noReduceAccumulatorCopyRule,
		"no-reflect-apply": noReflectApplyRule,
		"no-reflect-get": noReflectGetRule,
		"no-runtime-typeof": noRuntimeTypeofRule,
		"no-unknown-parameters": noUnknownParametersRule,
		"no-unknown-returns": noUnknownReturnsRule,
		"no-unknown-type-aliases": noUnknownTypeAliasesRule,
		"no-unsafe-dictionary-type": noUnsafeDictionaryTypeRule,
		"no-widen-then-assert": noWidenThenAssertRule,
		"require-safety-comment-for-type-assertion": requireSafetyCommentForTypeAssertionRule,
		"similar-functions": similarFunctionsRule,
		"single-use-function": singleUseFunctionRule,
	},
});

export default lintRulesPlugin;
