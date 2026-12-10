import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [svelte()],
  // Relative asset paths work under any GitHub Pages repository path
  base: "./",
  server: {
    watch: {
      // The NetHack source, the wiki dump and the Sokoban project sit next to the site
      ignored: ["**/nethack-git/**", "**/nethackwiki_current.xml", "**/sokoban/**", "**/.claude/**"],
    },
  },
  build: {
    // The game's data and every page ship in the one bundle
    chunkSizeWarningLimit: 1500,
  },
  optimizeDeps: {
    // Without this Vite scans every index.html under the folders above
    entries: ["index.html"],
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
