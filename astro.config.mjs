import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://yuan25j.github.io",
  publicDir: "./assets",
  integrations: [sitemap(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
