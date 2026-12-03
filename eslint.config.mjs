import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Hidden folders and design drafts are not part of the site.
    ".*/**",
    "design/**",
    // The hand kit, built and minified elsewhere.
    "src/scene/handKit/hand.js",
  ]),
]);

export default eslintConfig;
