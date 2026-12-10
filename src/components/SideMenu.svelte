<script lang="ts">
  import nethackSource from "../data/generated/nethack-source.json";
  import { MENU, menuPathFor } from "../lib/menu";
  import { router } from "../lib/router.svelte";
  import { saveValue } from "../lib/saved";
  import { codeHref } from "../lib/sources";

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

<aside id="side" class={{ open }}>
  <div class="side-top">
    <a class="brand" href="#/"><span class="at">@</span> NetHack helper</a>
    <button class="menu-btn" type="button" aria-expanded={open} aria-controls="site-menu" onclick={() => (open = !open)}>Menu</button>
  </div>
  <nav id="site-menu" aria-label="Site">
    {#each MENU as section}
      <h2>{section.title}</h2>
      <ul>
        {#each section.items as item}
          {@const current = !!item.path && item.path === currentPath}
          <li>
            <a href={item.href ?? `#/${item.path}`} data-path={item.path} aria-keyshortcuts={item.key} aria-current={current ? "page" : undefined}
              ><span class="key" aria-hidden="true">{item.key}</span><span class="sel" aria-hidden="true">{current ? "+" : "-"}</span><span
                class="g c-{item.color}"
                aria-hidden="true">{item.glyph}</span
              ><span class="lbl">{item.title}</span></a
            >
          </li>
        {/each}
      </ul>
    {/each}
  </nav>
  <div class="side-foot">
    <button type="button" onclick={switchTheme}>{theme === "light" ? "Dark screen" : "Paper"}</button>
    <p>Letters open pages. / searches.</p>
    <p>Data from NetHack {nethackSource.version}, {nethackSource.commit}.</p>
    <p>Game data and tiles are under the <a href={codeHref("dat/license")} target="_blank" rel="noopener">NetHack General Public License</a>.</p>
    <p>Tiles by Kevin Tam, from <a href="https://github.com/glorat/nethack-cocoa" target="_blank" rel="noopener">nethack-cocoa</a>.</p>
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
  .brand .at { color: var(--c-white); }
  #side h2 {
    font: 700 0.86rem/1.5 var(--mono); margin: 0.9rem 0 0.15rem; padding: 0 1rem;
    background: var(--sel-bg); color: var(--sel-ink);
  }
  #side ul { list-style: none; margin: 0; padding: 0; }
  #side li a {
    display: flex; gap: 0.55ch; padding: 0.05rem 1rem; color: var(--ink); text-decoration: none; white-space: nowrap;
  }
  #side li a:hover { color: var(--hi); }
  #side li a:hover .lbl { text-decoration: underline; }
  #side .key { color: var(--hi); }
  #side .sel { color: var(--mute); }
  #side .g { width: 1ch; text-align: center; }
  #side a[aria-current="page"] .lbl { color: var(--hi); font-weight: 700; }
  #side a[aria-current="page"] .sel { color: var(--cursor); }
  .side-foot { padding: 1.2rem 1rem 0; color: var(--mute); font-size: 0.76rem; }
  .side-foot p { margin: 0.5rem 0 0; }
  .side-foot button, .menu-btn {
    font: inherit; font-size: 0.8rem; color: var(--ink); background: none; border: 1px solid var(--rule-hi);
    padding: 0.1rem 0.5rem; cursor: pointer;
  }
  .side-foot button:hover, .menu-btn:hover { border-color: var(--hi); color: var(--hi); }
  .menu-btn { display: none; }

  @media (max-width: 820px) {
    #side { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--rule); padding: 0.6rem 0; }
    .side-top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0; }
    .menu-btn { display: inline-block; }
    #site-menu, .side-foot { display: none; }
    #side.open #site-menu, #side.open .side-foot { display: block; }
    #side.open .side-top { padding-bottom: 0.6rem; }
  }

  @media print {
    #side { display: none; }
  }
</style>
