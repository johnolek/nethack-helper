<script lang="ts">
  import nethackSource from "../data/generated/nethack-source.json";
  import { menuPathFor } from "../lib/menu";
  import { router } from "../lib/router.svelte";
  import { saveValue } from "../lib/saved";
  import { codeHref } from "../lib/sources";
  import MenuSections from "./MenuSections.svelte";

  interface Props {
    /** On a narrow screen the menu is folded away until opened */
    open: boolean;
  }

  let { open = $bindable() }: Props = $props();

  const THEME_KEY = "nethack-helper.theme";

  // index.html sets the saved theme on the page before the first paint
  let theme = $state(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

  const currentPath = $derived(menuPathFor(router.path));

  function switchTheme(): void {
    theme = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    saveValue(THEME_KEY, theme);
  }
</script>

<aside id="side" class={{ open, home: router.path === "" }}>
  <div class="side-top">
    <a class="brand" href="#/"><span class="mark">?</span> Pocket NetHack</a>
    <button class="menu-btn" type="button" aria-expanded={open} aria-controls="site-menu" onclick={() => (open = !open)}>Menu</button>
  </div>
  <nav id="site-menu" aria-label="Site">
    <MenuSections {currentPath} />
  </nav>
  <div class="side-foot">
    <button type="button" onclick={switchTheme}>{theme === "light" ? "Dark screen" : "Paper"}</button>
    <p>Press a menu letter to open its page. Press / to search.</p>
    <p>Data from NetHack {nethackSource.version}, {nethackSource.commit}.</p>
    <p>Game data and tiles are under the <a href={codeHref("dat/license")} target="_blank" rel="noopener">NetHack General Public License</a>.</p>
    <p>Tiles by Kevin Tam, from <a href="https://github.com/glorat/nethack-cocoa" target="_blank" rel="noopener">nethack-cocoa</a>.</p>
    <p><a href="https://github.com/johnolek/nethack-helper" target="_blank" rel="noopener">GitHub</a></p>
  </div>
</aside>

<style>
  #side {
    position: sticky; top: 0; align-self: start; height: 100vh; overflow-y: auto;
    border-right: 1px solid var(--rule); padding: 1rem 0 1.5rem;
    font: 0.86rem/1.5 var(--mono);
  }
  .side-top { padding: 0 1rem 0.8rem; }
  .brand { color: var(--hi); text-decoration: none; font-weight: 700; font-size: 0.95rem; }
  .brand .mark { color: var(--c-white); }
  .side-foot { padding: 1.2rem 1rem 0; color: var(--mute); font-size: 0.76rem; }
  .side-foot p { margin: 0.5rem 0 0; }
  .side-foot button, .menu-btn {
    font: inherit; font-size: 0.8rem; color: var(--ink); background: none; border: 1px solid var(--rule-hi);
    padding: 0.1rem 0.5rem; cursor: pointer;
  }
  .side-foot button:hover, .menu-btn:hover { border-color: var(--hi); color: var(--hi); }
  .menu-btn { display: none; }

  @media (max-width: 820px) {
    #side {
      position: fixed; z-index: 40; top: 0; left: 0; right: 0; height: auto; max-height: 100dvh;
      overscroll-behavior: contain; border-right: 0; padding: 0; background: var(--bg);
    }
    .side-top {
      position: sticky; top: 0; display: flex; justify-content: space-between; align-items: center;
      height: var(--top-bar-height); padding: 0 1rem; border-bottom: 1px solid var(--rule); background: var(--bg);
    }
    .menu-btn { display: inline-block; }
    /* the start page is the menu */
    #side.home .menu-btn { display: none; }
    #site-menu, .side-foot { display: none; }
    #side.open { padding-bottom: 1.5rem; border-bottom: 1px solid var(--rule); }
    #side.open #site-menu, #side.open .side-foot { display: block; }
    #side.open #site-menu { padding-top: 0.6rem; }
  }

  @media print {
    #side { display: none; }
  }
</style>
