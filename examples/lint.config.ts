import { defineConfig } from "oxlint";

import { strict } from "../src/preset.ts";

// The examples run against the strict tier, loading the plugin straight from src/.
export default defineConfig({ ...strict({ root: "../src" }), ignorePatterns: ["node_modules/**"] });
