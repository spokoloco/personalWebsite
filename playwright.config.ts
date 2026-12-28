import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4321";

// Runs against the production build, so `npm run build` has to come first.
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL },
  // Without --ignore-lock, Astro moves the server to the background when a coding agent runs it.
  webServer: [
    {
      command: "npm run preview -- --ignore-lock",
      url: baseURL,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The site built from tests/fixtures, for notes.spec.ts and now-playing.spec.ts.
      command:
        "npm run build -- --outDir dist-fixture && npm run preview -- --outDir dist-fixture --port 4322 --ignore-lock",
      env: {
        NOTES_DIR: "tests/fixtures/notes",
        PROJECTS_DIR: "tests/fixtures/projects",
        BUILD_RECORD: "tests/fixtures/build-record.json",
      },
      url: "http://localhost:4322",
      reuseExistingServer: false,
    },
  ],
});
