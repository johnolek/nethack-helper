import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";
import { linkPageNames } from "./src/lib/page-name-links.ts";

// A role note is shown on its role's page, so the role's own name stays plain there
const ROLE_NOTE = /\/src\/role-notes\/([\w-]+)\.svelte$/;
const PAGE = /\/src\/pages\//;

/** Links the names in the hand-written pages and role notes */
function linkNames({ content, filename = "" }: { content: string; filename?: string }) {
  const roleNote = ROLE_NOTE.exec(filename);
  if (roleNote) return linkPageNames(content, `#/role/${roleNote[1]}`);
  if (PAGE.test(filename)) return linkPageNames(content, null);
  return undefined;
}

export default defineConfig({
  plugins: [svelte({ preprocess: { markup: linkNames } })],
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
    chunkSizeWarningLimit: 1700,
  },
  optimizeDeps: {
    // Without this Vite scans every index.html under the folders above
    entries: ["index.html"],
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
