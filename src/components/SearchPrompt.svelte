<script lang="ts">
  import { router } from "../lib/router.svelte";
  import { search } from "../lib/search";
  import BucText from "./BucText.svelte";

  interface Props {
    /** The id of the text box */
    id: string;
    query?: string;
    /** Called when a result is opened */
    onopened?: () => void;
  }

  let { id, query = $bindable(""), onopened }: Props = $props();

  let input: HTMLInputElement;
  let list: HTMLElement;
  let active = $state(0);

  const wanted = $derived(query.trim());
  const results = $derived(search(wanted));

  export function focus(): void {
    input.focus();
  }

  function onkeydown(event: KeyboardEvent): void {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    active = event.key === "ArrowDown" ? Math.min(results.length - 1, active + 1) : Math.max(0, active - 1);
  }

  function openActive(event: SubmitEvent): void {
    event.preventDefault();
    const result = results[active];
    if (result) router.go(result.href.slice(2));
    onopened?.();
  }

  $effect(() => {
    void [active, results];
    list.querySelector("a.active")?.scrollIntoView({ block: "nearest" });
  });
</script>

<form class="prompt" role="search" onsubmit={openActive}>
  <label for={id} id="{id}-label">What do you want to look up? [item, monster, role, command, message or topic]</label>
  <div class="line">
    <span class="caret" aria-hidden="true">&gt;</span><input
      {id}
      type="search"
      autocomplete="off"
      placeholder="floating eye, teleportation, #enhance, Sokoban"
      bind:value={query}
      bind:this={input}
      oninput={() => (active = 0)}
      {onkeydown}
    />
  </div>
</form>
<ul class="results" aria-live="polite" bind:this={list}>
  {#if wanted.length >= 2}
    {#each results as result, index}
      <li>
        <a href={result.href} class:active={index === active} onclick={onopened}
          ><span class="kind">{result.kind}</span><span class="t" class:msg={result.kind === "message"}>{result.title}</span>{#if result.detail}<span class="s"
              ><BucText text={result.detail} /></span
            >{/if}</a
        >
      </li>
    {:else}
      <li class="empty">Nothing found for "{wanted}". One word, or part of a name, finds more.</li>
    {/each}
  {/if}
</ul>

<style>
  .prompt { font-family: var(--mono); max-width: 42rem; margin: 0.4rem 0 0.6rem; }
  .prompt label { display: block; color: var(--hi); margin-bottom: 0.5rem; font-size: 0.9rem; }
  .prompt .line { display: flex; gap: 0.7rem; align-items: center; }
  .prompt .caret { color: var(--cursor); font-weight: 700; }
  .prompt input { flex: 1; font-size: 1rem; border: 0; border-bottom: 1px solid var(--rule-hi); padding: 0.3rem 0; }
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
