import { defineConfig } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig(...next, ...typescript, {
  settings: { next: { rootDir: "apps/web/" } },
}, {
  files: ["packages/core/**/*.ts", "packages/content-schema/**/*.ts"],
  rules: {
    "no-restricted-imports": ["error", { patterns: ["@jiayou/lang-*", "@jiayou/ui*", "react*", "next*", "**/content/**", "**/apps/**"] }],
  },
}, {
  files: ["packages/lang-zh/**/*.ts"],
  rules: {
    "no-restricted-imports": ["error", { patterns: ["@jiayou/ui*", "react*", "next*", "**/apps/**"] }],
  },
});
