// Native anchors intentionally force full document loads for this experiment.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([...nextVitals, ...nextTs, { rules: { "@next/next/no-html-link-for-pages": "off" } }, globalIgnores([".netlify/**", ".agents/**", ".codex/**", ".next/**", "next-env.d.ts", "playwright-report/**", "test-results/**"])]);
