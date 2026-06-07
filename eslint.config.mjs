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
    // 중첩된 빌드 산출물(에이전트 worktree 등)과 .claude 작업 디렉터리는 린트 대상 아님.
    "**/.next/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
