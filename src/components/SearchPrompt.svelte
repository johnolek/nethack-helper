<script lang="ts" module>
  const INPUT_ID = "q-box";
  export const SEARCH_LABEL_ID = `${INPUT_ID}-label`;
</script>

<script lang="ts">
  import { tick } from "svelte";
  import { CLOSE_MESSAGE, isEmbedded, postToParent } from "../lib/embedded";
  import { router } from "../lib/router.svelte";
  import { search } from "../lib/search";
  import { ITEM_CLASSES } from "../lib/objects";
  import { openInNewTab } from "../lib/platform";
  import { prefixedSearch, searchKind, SEARCH_KINDS, type SearchKind } from "../lib/search-kinds";
  import { scrollIntoNearest } from "../lib/attachments";
  import BucText from "./BucText.svelte";

  /** Called when a result is opened */
  let { onopened }: { onopened: () => void } = $props();

  let input: HTMLInputElement;
  let kindButton: HTMLButtonElement;
  let kindMenu: HTMLElement | undefined = $state();
  let query = $state("");
  // The key of the kind of result the search is narrowed to, "" for all
  let kindKey = $state("");
  let active = $state(0);
  let kindMenuOpen = $state(false);

  const wanted = $derived(query.trim());
  const results = $derived(search(wanted, kindKey));
  const kind = $derived(searchKind(kindKey));

  /** Empties the prompt and puts the cursor in it */
  export function start(): void {
    query = "";
    kindKey = "";
    kindMenuOpen = false;
    active = 0;
    input.focus();
  }

  // A prefix typed or pasted at the start of the box picks the kind and leaves the box
  async function oninput(): Promise<void> {
    active = 0;
    const prefixed = prefixedSearch(query);
    if (!prefixed) return;
    const caret = Math.max(0, (input.selectionStart ?? 0) - prefixed.length);
    kindKey = prefixed.kind.key;
    query = query.slice(prefixed.length).trimStart();
    await tick();
    input.setSelectionRange(caret, caret);
  }

  function pickKind(picked: SearchKind): void {
    kindKey = picked.key;
    active = 0;
    kindMenuOpen = false;
    input.focus();
  }

  async function toggleKindMenu(): Promise<void> {
    kindMenuOpen = !kindMenuOpen;
    if (!kindMenuOpen) return;
    await tick();
    kindMenu?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  }

  function onKindMenuKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      // Stops a dialog around the prompt from closing with the menu
      event.preventDefault();
      kindMenuOpen = false;
      kindButton.focus();
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const options = [...kindMenu!.querySelectorAll<HTMLElement>('[role="option"]')];
    const next = options.indexOf(document.activeElement as HTMLElement) + step;
    options[Math.max(0, Math.min(options.length - 1, next))].focus();
  }

  function onkeydown(event: KeyboardEvent): void {
    if (event.key === "Backspace" && query === "" && kindKey) {
      event.preventDefault();
      kindKey = "";
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    active = event.key === "ArrowDown" ? Math.min(results.length - 1, active + 1) : Math.max(0, active - 1);
  }

  function open(href: string): void {
    if (href.startsWith("#/")) router.go(href.slice(2));
    else openInNewTab(href);
  }

  function openActive(event: SubmitEvent): void {
    event.preventDefault();
    const result = results[active];
    if (!result) return;
    open(result.href);
    resultOpened(result.href);
  }

  function resultOpened(href: string): void {
    onopened();
    // A page of another site opens in a new tab, so the game's frame would stay up showing the page under the search
    if (!href.startsWith("#/") && isEmbedded()) postToParent(CLOSE_MESSAGE);
  }
</script>

<form class="prompt" role="search" onsubmit={openActive}>
  <label for={INPUT_ID} id={SEARCH_LABEL_ID}>What do you want to look up? [item, monster, role, command, message or topic]</label>
  <div class="line">
    <span class="caret" aria-hidden="true">&gt;</span><button
      class="kind-btn"
      type="button"
      aria-label="Search in: {kind.title}"
      aria-haspopup="listbox"
      aria-expanded={kindMenuOpen}
      bind:this={kindButton}
      onclick={toggleKindMenu}><span class="g c-{kind.color}" aria-hidden="true">{kind.glyph}</span>{kind.title}<span class="more" aria-hidden="true">{kindMenuOpen ? "-" : "+"}</span></button
    ><input
      id={INPUT_ID}
      type="search"
      autocomplete="off"
      autocapitalize="off"
      placeholder={kind.examples}
      bind:value={query}
      bind:this={input}
      {oninput}
      {onkeydown}
    />
  </div>
  {#if kindMenuOpen}
    <div class="kind-menu" role="listbox" tabindex="-1" aria-label="Search in" bind:this={kindMenu} onkeydown={onKindMenuKeydown}>
      {#each SEARCH_KINDS as option}
        <button type="button" role="option" aria-selected={option.key === kindKey} onclick={() => pickKind(option)}
          ><span class="g c-{option.color}" aria-hidden="true">{option.glyph}</span><span class="name">{option.title}</span>{#if option.shortWord}<span class="word"
              >{option.shortWord}:</span
            >{/if}</button
        >
      {/each}
    </div>
  {/if}
  <p class="hint">
    Start with {#each ITEM_CLASSES as info}<span class="g c-{info.color}">{info.glyph}</span>{" "}{/each}to search one item class.<br />
    m: monsters, wa: wands, we: weapons. Backspace clears it.
  </p>
</form>
<ul class="results" aria-live="polite" hidden={kindMenuOpen}>
  {#if wanted.length >= 2}
    {#each results as result, index}
      <li>
        <a href={result.href} target={result.href.startsWith("#/") ? undefined : "_blank"} rel="noopener" class:active={index === active} {@attach index === active && scrollIntoNearest} onclick={() => resultOpened(result.href)}
          ><span class="kind">{result.kind}</span><span class="t" class:msg={result.kind === "message"}>{result.title}</span>{#if result.detail}<span class="s"
              ><BucText text={result.detail} /></span
            >{/if}</a
        >
      </li>
    {:else}
      <li class="empty">No results. Try a shorter search.</li>
    {/each}
  {/if}
</ul>

<style>
  .prompt { font-family: var(--mono); max-width: 42rem; margin: 0.4rem 0 0.6rem; }
  .prompt label { display: block; color: var(--hi); margin-bottom: 0.5rem; font-size: 0.9rem; }
  .prompt .line { display: flex; gap: 0.7rem; align-items: center; }
  .prompt .caret { color: var(--cursor); font-weight: 700; }
  .kind-btn { display: inline-flex; gap: 0.6ch; padding: 0.2rem 0.6rem; border: 1px solid var(--rule-hi); border-radius: 0; background: none; cursor: pointer; white-space: nowrap; }
  .kind-btn:hover, .kind-btn[aria-expanded="true"] { border-color: var(--hi); color: var(--hi); }
  .kind-btn .more { color: var(--mute); }
  .kind-menu { display: grid; grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); margin-top: 0.6rem; border: 1px solid var(--rule-hi); }
  .kind-menu button { display: flex; gap: 0.8ch; padding: 0.25rem 0.6rem; border: 0; border-radius: 0; background: none; text-align: left; cursor: pointer; }
  .kind-menu .name { flex: 1; }
  .kind-menu .word { color: var(--mute); }
  .kind-menu button:hover .name { text-decoration: underline; }
  .kind-menu button[aria-selected="true"] { background: var(--sel-bg); color: var(--sel-ink); }
  .kind-menu button[aria-selected="true"] span { color: inherit; }
  .hint { margin: 0.6rem 0 0; color: var(--mute); font-size: 0.8rem; line-height: 1.6; }
  .prompt input { flex: 1; min-width: 0; font-size: 1rem; border: 0; border-bottom: 1px solid var(--rule-hi); padding: 0.3rem 0; }
  .prompt input:focus { outline: none; border-bottom-color: var(--cursor); }
  .results { max-width: 42rem; margin: 0.5rem 0 1.5rem; padding: 0; list-style: none; }
  .results li { margin: 0; border-bottom: 1px solid var(--rule); }
  .results a { display: grid; grid-template-columns: 6.5rem 1fr; gap: 0.1rem 1rem; padding: 0.45rem 0.5rem; margin: 0 -0.5rem; text-decoration: none; color: var(--ink); }
  .results a.active { background: var(--sel-bg); color: var(--sel-ink); }
  .results a.active .kind, .results a.active .t, .results a.active .s, .results a.active .s :global(span) { color: inherit; }
  .results a.active .t.msg::before, .results a.active .t.msg::after { color: inherit; }
  .results a:hover .t, .results a:focus .t { text-decoration: underline; }
  .results .kind { font: 0.78rem var(--mono); color: var(--mute); padding-top: 0.2rem; }
  .results .t { color: var(--hi); font-family: var(--mono); font-size: 0.95rem; }
  .results .s { grid-column: 2; color: var(--mute); font-size: 0.92rem; }

  @media (max-width: 820px) {
    .results a { grid-template-columns: 1fr; }
    .results .s { grid-column: 1; }
  }
</style>
