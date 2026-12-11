import { svelte } from "@sveltejs/vite-plugin-svelte";
import { VitePWA } from "vite-plugin-pwa";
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

const API_ENTRY = "api/discoveries";

export default defineConfig({
  plugins: [
    svelte({ preprocess: { markup: linkNames } }),
    VitePWA({
      // A new version waits until the reader taps the notice or closes every copy of the app
      registerType: "prompt",
      manifest: {
        name: "Pocket NetHack",
        short_name: "Pocket NetHack",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#000000",
        theme_color: "#000000",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg}"],
        // The tile sheet is 2.4 MB and Workbox leaves out files over 2 MiB
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
  // Relative asset paths work under any GitHub Pages repository path
  base: "./",
  server: {
    watch: {
      // The NetHack source, the wiki dump and the Sokoban project sit next to the site
      ignored: ["**/nethack-git/**", "**/nethackwiki_current.xml", "**/sokoban/**", "**/.claude/**"],
    },
  },
  build: {
    rolldownOptions: {
      input: { index: "index.html", [API_ENTRY]: "src/api/discoveries.ts" },
      // Vite's site build sets this to false, which drops an entry's exports (resolveRolldownOptions() in its build.ts)
      preserveEntrySignatures: "exports-only",
      output: {
        // Other sites import the API by this address, so it carries no hash
        entryFileNames: (chunk) => (chunk.name === API_ENTRY ? "[name].js" : "assets/[name]-[hash].js"),
      },
    },
    // The game's data and every page ship in the one bundle
    chunkSizeWarningLimit: 2000,
  },
  optimizeDeps: {
    // Without this Vite scans every index.html under the folders above
    entries: ["index.html"],
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
