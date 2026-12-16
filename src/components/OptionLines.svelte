<script lang="ts">
  // The config file lines for what is set on the Options page, and the box that reads a pasted config file.
  // A roomy screen pins them to its bottom edge. A small one keeps them in a drawer that slides in from the right.
  import { IconFileText, IconX } from "@tabler/icons-svelte-runes";
  import { prefersReducedMotion } from "svelte/motion";
  import { MediaQuery } from "svelte/reactivity";
  import { tick } from "svelte";
  import { fade, fly } from "svelte/transition";
  import { importConfig, keptLines, optionSettings, unsetEveryOption } from "../lib/option-settings.svelte";
  import { configFileLines } from "../lib/options";

  const MIN_ROWS = 2;
  const MAX_ROWS = 6;
  const DRAWER_ROWS = 14;
  const SLIDE_MS = 180;
  const SLIDE_PX = 360;

  // narrow like a phone held upright, or short like one held sideways
  const smallScreen = new MediaQuery("(max-width: 820px), (max-height: 32rem)");
  const lines = $derived(configFileLines(optionSettings, keptLines));
  const text = $derived(lines.join("\n"));
  /** The text last copied, so the button stops saying Copied once the lines change */
  let copiedText = $state<string | null>(null);
  let drawerOpen = $state(false);
  let box = $state<HTMLTextAreaElement>();
  let importing = $state(false);
  let pasted = $state("");
  let pasteBox = $state<HTMLTextAreaElement>();

  async function startImporting(): Promise<void> {
    pasted = "";
    importing = true;
    await tick();
    pasteBox?.focus();
  }

  function importPasted(): void {
    importConfig(pasted);
    importing = false;
  }

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      copiedText = text;
    } catch {
      // a browser that refuses the clipboard still lets the reader copy a selection
      box?.select();
    }
  }
</script>

{#snippet linesBox(rows: number)}
  {#if importing}
    <textarea
      class="paste"
      spellcheck="false"
      autocapitalize="off"
      rows={Math.max(rows, MAX_ROWS)}
      aria-label="Config file to import"
      placeholder="Paste your config file (.nethackrc) here"
      bind:value={pasted}
      bind:this={pasteBox}
      in:fade={{ duration: prefersReducedMotion.current ? 0 : SLIDE_MS }}
    ></textarea>
    <div class="buttons">
      <button type="button" class="btn" disabled={!pasted.trim()} onclick={importPasted}>Set options</button>
      <button type="button" class="btn" onclick={() => (importing = false)}>Cancel</button>
    </div>
  {:else}
  <textarea
    class="paste"
    readonly
    spellcheck="false"
    {rows}
    aria-label="Config file lines"
    placeholder="Options you set show up here as config lines"
    value={text}
    bind:this={box}
    onclick={() => box?.select()}
  ></textarea>
  <div class="buttons">
    <button type="button" class="btn" disabled={lines.length === 0} onclick={copy}>{copiedText === text && lines.length > 0 ? "Copied" : "Copy"}</button>
    <button type="button" class="btn" onclick={startImporting}>Import</button>
    <button type="button" class="btn danger" disabled={lines.length === 0} onclick={unsetEveryOption}>Clear</button>
  </div>
  {/if}
{/snippet}

{#if smallScreen.current}
  <button type="button" class="drawer-tab" aria-expanded={drawerOpen} aria-label="Config file lines" onclick={() => (drawerOpen = !drawerOpen)}>
    <IconFileText size={20} stroke={1.5} />{lines.length}
  </button>
  {#if drawerOpen}
    <aside class="drawer" transition:fly={{ x: SLIDE_PX, duration: prefersReducedMotion.current ? 0 : SLIDE_MS }}>
      <button type="button" class="x" aria-label="Close" onclick={() => (drawerOpen = false)}><IconX size={20} stroke={1.5} /></button>
      {@render linesBox(DRAWER_ROWS)}
    </aside>
  {/if}
{:else}
  <div class="pinned-lines">{@render linesBox(Math.min(MAX_ROWS, Math.max(MIN_ROWS, lines.length)))}</div>
{/if}

<style>
  textarea { min-height: 0; resize: vertical; }
  .buttons { display: flex; gap: 0.5rem; }
  .buttons button { white-space: nowrap; }
  button:disabled { color: var(--mute); cursor: default; border-color: var(--rule); }

  .pinned-lines {
    position: sticky; bottom: 0; z-index: 6; display: flex; gap: 0.6rem; align-items: flex-start;
    margin-top: 1.5rem; padding: 0.6rem 0; background: var(--bg); border-top: 1px solid var(--rule-hi);
  }
  .pinned-lines .buttons { flex-direction: column; }

  .drawer-tab {
    position: fixed; z-index: 45; right: 0; bottom: 4.5rem; display: flex; align-items: center; gap: 0.3rem;
    padding: 0.4rem 0.5rem; background: var(--bg); border: 1px solid var(--rule-hi); border-right: 0; cursor: pointer;
  }
  .drawer {
    position: fixed; z-index: 46; top: 0; right: 0; bottom: 0; width: min(24rem, 92vw); display: flex; flex-direction: column; gap: 0.6rem;
    padding: 0.6rem; background: var(--bg); border-left: 1px solid var(--rule-hi);
  }
  .drawer .x { align-self: flex-end; display: flex; }
  .drawer textarea { flex: 1 1 auto; }
</style>
