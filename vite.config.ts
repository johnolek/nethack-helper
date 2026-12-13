import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { VitePWA } from "vite-plugin-pwa";
import { build, type InlineConfig, type Plugin, type Rolldown } from "vite";
import { defineConfig } from "vitest/config";
import { linkPageNames } from "./src/lib/page-name-links.ts";

// A role note is shown on its role's page, so the role's own name stays plain there
const ROLE_NOTE = /\/src\/role-notes\/([\w-]+)\.svelte$/;
const PAGE = /\/src\/(pages|role-notes\/shared)\//;

/** Links the names in the hand-written pages and role notes */
function linkNames({ content, filename = "" }: { content: string; filename?: string }) {
  const roleNote = ROLE_NOTE.exec(filename);
  if (roleNote) return linkPageNames(content, `#/role/${roleNote[1]}`);
  if (PAGE.test(filename)) return linkPageNames(content, null);
  return undefined;
}

const CLAUDE_FOLDER = fileURLToPath(new URL(".claude", import.meta.url));

// Where the userscript finds this site. A local build can point it at a local server.
const POCKET_NETHACK_URL = process.env.POCKET_NETHACK_URL ?? "https://nethack.inimical.dev";
const USERSCRIPT_SOURCE = "src/userscript/pocket-nethack.user.ts";
const USERSCRIPT_FILE = "pocket-nethack.user.js";

/** "2026.1211.1045": the build's time in UTC, so a later build always has a higher version */
function buildVersion(): string {
  const stamp = new Date().toISOString();
  return `${stamp.slice(0, 4)}.${stamp.slice(5, 7)}${stamp.slice(8, 10)}.${stamp.slice(11, 13)}${stamp.slice(14, 16)}`;
}

const BUILD_VERSION = buildVersion();

function userscriptHeader(): string {
  const address = `${POCKET_NETHACK_URL}/${USERSCRIPT_FILE}`;
  return `// ==UserScript==
// @name        Pocket NetHack
// @namespace   ${POCKET_NETHACK_URL}
// @description On nethack.app, opens a monster's page from the message feed, shows what each unidentified item can be and opens the search with Cmd+K or Ctrl+K
// @match       https://nethack.app/*
// @version     ${BUILD_VERSION}
// @grant       none
// @updateURL   ${address}
// @downloadURL ${address}
// ==/UserScript==
`;
}

/** The code of a library build that bundles its entry into one file */
async function bundledCode(config: InlineConfig): Promise<string> {
  const built = await build({ configFile: false, logLevel: "warn", ...config, build: { ...config.build, write: false } });
  const [{ output }] = built as Rolldown.RolldownOutput[];
  return output[0].code;
}

/** The userscript and what it imports as one plain script */
function bundledUserscript(): Promise<string> {
  return bundledCode({
    define: { POCKET_NETHACK_URL: JSON.stringify(POCKET_NETHACK_URL), BUILD_VERSION: JSON.stringify(BUILD_VERSION) },
    build: { minify: false, lib: { entry: USERSCRIPT_SOURCE, formats: ["iife"], name: "PocketNetHack" } },
  });
}

/** Publishes the userscript at the site's root under its header */
function userscript(): Plugin {
  return {
    name: "userscript",
    apply: "build",
    async generateBundle() {
      this.emitFile({ type: "asset", fileName: USERSCRIPT_FILE, source: userscriptHeader() + (await bundledUserscript()) });
    },
  };
}

// Each is published under its own name for other sites to import
const API_SOURCES = {
  "api/discoveries.js": "src/api/discoveries.ts",
  "api/messages.js": "src/api/messages.ts",
  "api/names.js": "src/api/names.ts",
  "api/weights.js": "src/api/weights.ts",
};

/** One API module and everything it imports as a single file */
function bundledApi(source: string): Promise<string> {
  return bundledCode({ build: { lib: { entry: source, formats: ["es"] } } });
}

/**
 * Publishes the API modules. The site's cache keeps a module for hours after a deploy,
 * so a module imports no hashed file that the next deploy would remove.
 */
function api(): Plugin {
  return {
    name: "api",
    apply: "build",
    async generateBundle() {
      for (const [fileName, source] of Object.entries(API_SOURCES)) {
        this.emitFile({ type: "asset", fileName, source: await bundledApi(source) });
      }
    },
  };
}

export default defineConfig({
  plugins: [
    userscript(),
    api(),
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
      // Worktrees live under .claude/. Only this checkout's own .claude/ is skipped
      ignored: ["**/nethack-git/**", "**/nethackwiki_current.xml", "**/sokoban/**", `${CLAUDE_FOLDER}/**`],
    },
  },
  build: {
    // The game's data and every page ship in the one bundle
    chunkSizeWarningLimit: 2000,
  },
  optimizeDeps: {
    // Without this Vite scans every index.html under the folders above
    entries: ["index.html"],
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
