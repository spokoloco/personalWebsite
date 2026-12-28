import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist/", "dist-fixture/", ".astro/", "playwright-report/", "test-results/"] },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
);
