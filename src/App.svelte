<script lang="ts">
  import { tick, untrack } from "svelte";
  import InstallNotice from "./components/InstallNotice.svelte";
  import PinnedHeadings from "./components/PinnedHeadings.svelte";
  import SearchBox from "./components/SearchBox.svelte";
  import SideMenu from "./components/SideMenu.svelte";
  import Tooltip from "./components/Tooltip.svelte";
  import UpdateNotice from "./components/UpdateNotice.svelte";
  import { menuItemForKey } from "./lib/menu";
  import { addressMessage, CLOSE_MESSAGE, CLOSE_SEARCH_MESSAGE, isEmbedded, isHeroMessage, isShortcutMessage, OPEN_SEARCH_MESSAGE } from "./lib/embedded";
  import { setGameHero } from "./lib/game-hero.svelte";
  import { ITEM_CLASSES } from "./lib/objects";
  import { pageContents } from "./lib/page-contents.svelte";
  import { isApplePlatform, openInNewTab } from "./lib/platform";
  import { assignHeadingIds, contentsEntries, resolveSectionLinks, scrollTopFor } from "./lib/page-dom";
  import { matchRoute, type RouteMatch } from "./lib/route-match";
  import { router } from "./lib/router.svelte";
  import { matchesShortcut, type Shortcut } from "./lib/shortcut";
  import { arriveAtSource, renderSourceList, sourceLinkTarget, touchesSourceLine } from "./lib/source-list";
  import Guide from "./routes/Guide.svelte";
  import Home from "./routes/Home.svelte";
  import ItemClasses from "./routes/ItemClasses.svelte";
  import Monster from "./routes/Monster.svelte";
  import Monsters from "./routes/Monsters.svelte";
  import NotFound from "./routes/NotFound.svelte";
  import Role from "./routes/Role.svelte";

  const ROUTES = {
    home: "",
    monsters: "monsters",
    monster: "monster/:slug",
    identify: "identify/:tab?",
    items: "items/:tab?",
    guide: "guide/:id",
    commands: "commands",
    options: "options",
    tool: "tools/:id",
    role: "role/:slug",
  };
  const IDENTIFY_CLASSES = ["scroll", "potion", "ring", "wand", "spellbook", "amulet", "armor", "tool", "gem"];
  const IDENTIFY_TABS = [
    { key: "price", glyph: "$", color: "yellow", title: "Price identification" },
    { key: "discoveries", glyph: "\\", color: "yellow", title: "Discoveries" },
    ...IDENTIFY_CLASSES.map((itemClass) => ITEM_CLASSES.find((info) => info.key === itemClass)!),
  ];
  const ITEM_TABS = [{ key: "all", glyph: "*", color: "gray", title: "All" }, ...ITEM_CLASSES];
  // How long the section an address points at stays outlined
  const HIGHLIGHT_MS = 1600;
  const SEARCH_KEY = isApplePlatform() ? "⌘K" : "ctrl+K";

  const embedded = isEmbedded();
  document.documentElement.classList.toggle("embedded", embedded);

  let view: HTMLElement;
  let pinnedHeadings: PinnedHeadings;
  let searchBox: SearchBox;
  let menuOpen = $state(false);
  // The key press that opens search in a frame. The page around the frame posts it.
  let parentShortcut: Shortcut | null = null;
  // Where each address was scrolled to, so the back button returns there
  const scrollPositions = new Map<string, number>();

  const route = $derived(matchRoute(ROUTES, router.path));

  $effect(() => {
    void router.path;
    const shown = route;
    untrack(() => settle(shown));
  });

  $effect(() => {
    const hash = `#/${router.path}`;
    if (embedded) postToParent(addressMessage(hash));
  });

  // Svelte adds, removes and rewrites Sources lines when a table is filtered or sorted or a calculator shows a result
  const sourceLineObserver = new MutationObserver((records) => {
    if (records.some(touchesSourceLine)) numberSources();
  });

  $effect(() => {
    sourceLineObserver.observe(view, { subtree: true, childList: true, characterData: true, attributeFilter: ["href"] });
    return () => sourceLineObserver.disconnect();
  });

  function numberSources(): void {
    renderSourceList(view, route?.base ?? "");
    // the observer must not see the changes made by drawing the list
    sourceLineObserver.takeRecords();
  }

  /** Finishes the page Svelte has just drawn, then scrolls to where the address points */
  async function settle(shown: RouteMatch | null): Promise<void> {
    menuOpen = false;
    if (shown) {
      assignHeadingIds(view);
      resolveSectionLinks(view, shown.base);
      pageContents.base = shown.base;
      pageContents.entries = contentsEntries(view);
    }
    numberSources();
    // the list of the page's sections is drawn above its text, which moves everything below it
    await tick();
    const target = shown?.section ? document.getElementById(shown.section) : null;
    const pinnedHeight = target ? pinnedHeadings.heightAbove(target) : 0;
    const followedLink = router.followedLink;
    router.followedLink = false;
    const remembered = scrollPositions.get(location.hash);
    if (!followedLink && remembered !== undefined) window.scrollTo(0, remembered);
    else window.scrollTo(0, target ? scrollTopFor(target, pinnedHeight) : 0);
    // no scroll event follows when the new page is at the old page's scroll position
    pinnedHeadings.update();
    if (target) {
      target.classList.add("hit");
      setTimeout(() => target.classList.remove("hit"), HIGHLIGHT_MS);
    }
    if (followedLink && !target) focusHeading();
  }

  // A keyboard or screen reader user lands on the new page's heading
  function focusHeading(): void {
    const heading = view.querySelector("h1");
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  function noteLinkFollowed(event: MouseEvent): void {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#/"]') : null;
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    if (link.matches(".src-mark, .src-back")) {
      event.preventDefault();
      showSource(link);
    } else if (link.getAttribute("href") === location.hash) event.preventDefault();
    else router.followedLink = true;
  }

  // A Sources number and its list entry scroll to each other. The address stays as it is.
  function showSource(link: Element): void {
    const target = sourceLinkTarget(link);
    if (!target) return;
    const pinnedHeight = pinnedHeadings.heightAbove(target);
    window.scrollTo(0, scrollTopFor(target, pinnedHeight));
    arriveAtSource(view, target);
  }

  function postToParent(message: unknown): void {
    // Any site may frame a page, so the message goes to whichever one did
    window.parent.postMessage(message, "*");
  }

  function openSearch(): void {
    // showModal() throws on a dialog that is already open
    if (!searchBox.isOpen()) searchBox.open();
  }

  // Any site may frame a page, so a message is taken from whichever one sent it
  function onParentMessage(event: MessageEvent): void {
    if (event.data === OPEN_SEARCH_MESSAGE) openSearch();
    else if (event.data === CLOSE_SEARCH_MESSAGE) searchBox.close();
    else if (isShortcutMessage(event.data)) parentShortcut = event.data.shortcut;
    else if (isHeroMessage(event.data)) setGameHero(event.data);
  }

  function onEmbeddedKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      // The search box's menu of kinds prevents the default when Escape closes it
      if (!event.defaultPrevented) postToParent(CLOSE_MESSAGE);
    } else if (parentShortcut && matchesShortcut(event, parentShortcut)) {
      event.preventDefault();
      openSearch();
    }
  }

  function onkeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (searchBox.isOpen()) searchBox.close();
      else searchBox.open();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented || searchBox.isOpen()) return;
    const typedInto = event.target as HTMLElement;
    if (typedInto.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(typedInto.tagName)) return;
    if (event.key === "/") {
      event.preventDefault();
      searchBox.open();
      return;
    }
    const item = menuItemForKey(event.key);
    if (!item) return;
    event.preventDefault();
    if (item.href) openInNewTab(item.href);
    else router.go(item.path!);
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
</script>

<svelte:document onclick={noteLinkFollowed} onkeydown={embedded ? onEmbeddedKeydown : onkeydown} />
<svelte:window onscroll={() => scrollPositions.set(location.hash, window.scrollY)} onmessage={embedded ? onParentMessage : undefined} />

{#if !embedded}
  <SideMenu bind:open={menuOpen} />
{/if}
<main id="view" tabindex="-1" bind:this={view}>
  <PinnedHeadings bind:this={pinnedHeadings} />
  {#key route?.base}
    {#if !route}
      <NotFound />
    {:else if route.name === "home"}
      <Home />
    {:else if route.name === "monsters"}
      <Monsters />
    {:else if route.name === "monster"}
      <Monster slug={route.params.slug} />
    {:else if route.name === "identify"}
      <ItemClasses base="identify" title="Identify" glyph="?" color="white" tabs={IDENTIFY_TABS} tab={route.params.tab} />
    {:else if route.name === "items"}
      <ItemClasses base="items" title="Items" glyph=")" color="cyan" tabs={ITEM_TABS} tab={route.params.tab} />
    {:else if route.name === "guide"}
      <Guide route="guide/{route.params.id}" />
    {:else if route.name === "commands"}
      <Guide route="commands" />
    {:else if route.name === "options"}
      <Guide route="options" />
    {:else if route.name === "tool"}
      <Guide route="tools/{route.params.id}" />
    {:else if route.name === "role"}
      <Role slug={route.params.slug} />
    {/if}
  {/key}
</main>
{#if !embedded}
  <button class="search-bar" type="button" onclick={() => searchBox.open()}
    ><span class="caret" aria-hidden="true">&gt;</span><span class="mark" aria-hidden="true">?</span><span class="label">Search</span><span class="keys">Press {SEARCH_KEY} or / to bring up the search at any time</span></button
  >
{/if}
<SearchBox bind:this={searchBox} />
<Tooltip />
{#if !embedded}
  <div class="notices">
    <UpdateNotice />
    <InstallNotice />
  </div>
{/if}

<style>
  .search-bar {
    display: flex; gap: 0.7rem; align-items: center; position: fixed; z-index: 40; top: 0; left: var(--side); right: 0;
    height: var(--search-bar-height); padding: 0 var(--gutter); border: 0; border-bottom: 1px solid var(--rule-hi); background: var(--bg);
    font: 0.9rem var(--mono); color: var(--ink); text-align: left; cursor: pointer;
  }
  .search-bar:hover { color: var(--hi); }
  .search-bar .caret { color: var(--cursor); font-weight: 700; }
  .search-bar .keys { margin-left: 1.5rem; color: var(--mute); font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .notices {
    display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-end; position: fixed; z-index: 45; right: var(--gutter); bottom: 1rem;
    max-width: 34rem; pointer-events: none;
  }

  .search-bar .mark { display: none; }

  @media (max-width: 820px), (pointer: coarse) {
    .search-bar {
      top: auto; left: auto; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom)); justify-content: center;
      width: 4rem; height: 4rem; padding: 0; border: 0; border-radius: 50%; background: var(--sel-bg); color: var(--sel-ink);
    }
    .search-bar:hover { color: var(--sel-ink); }
    .search-bar .mark { display: inline; font-size: 1.8rem; font-weight: 700; }
    .search-bar .caret, .search-bar .keys { display: none; }
    .search-bar .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    /* the search button sits in the bottom right corner */
    .notices { left: 1rem; right: 1rem; bottom: 6rem; }
  }

  @media print {
    .search-bar, .notices { display: none; }
  }
</style>
