import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import compat from "eslint-plugin-compat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  compat.configs["flat/recommended"],
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Not our application code, and all three would fail these rules for
    // reasons that do not matter: cms/ is Strapi's own scaffold, services/ is
    // plain CommonJS Node with require(), and seed-tools/ is one-off scripts.
    // Linting them would mean fighting the linter instead of the code.
    "cms/**",
    "services/**",
    "seed-tools/**",
  ]),
]);

export default eslintConfig;
