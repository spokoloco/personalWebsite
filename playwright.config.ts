import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4321";

// Runs against the production build, so `npm run build` has to come first.
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL },
  webServer: {
    // Without --ignore-lock, Astro moves the server to the background when a coding agent runs it.
    command: "npm run preview -- --ignore-lock",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
