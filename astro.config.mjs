import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://brettbrewster.com",
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" },
      // Follows the dimmer switch, like the color tokens do.
      defaultColor: "light-dark()",
    },
  },
  vite: { plugins: [tailwindcss()] },
});
