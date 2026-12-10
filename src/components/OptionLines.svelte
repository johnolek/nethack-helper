<script lang="ts">
  // The config file lines for what is set on the Options page
  import { optionSettings, unsetEveryOption } from "../lib/option-settings.svelte";
  import { optionLines } from "../lib/options";

  const MIN_ROWS = 3;

  const lines = $derived(optionLines(optionSettings));
  const text = $derived(lines.join("\n"));
  /** The text last copied, so the button stops saying Copied once the lines change */
  let copiedText = $state<string | null>(null);
  let box: HTMLTextAreaElement;

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      copiedText = text;
    } catch {
      // a browser that refuses the clipboard still lets the reader copy a selection
      box.select();
    }
  }
</script>

<div class="lines">
  <textarea
    class="paste"
    readonly
    spellcheck="false"
    rows={Math.max(MIN_ROWS, lines.length)}
    aria-label="Config file lines"
    placeholder="Set an option below and its line shows here"
    value={text}
    bind:this={box}
    onclick={() => box.select()}
  ></textarea>
  <p>
    <button type="button" class="btn" disabled={lines.length === 0} onclick={copy}>{copiedText === text && lines.length > 0 ? "Copied" : "Copy"}</button>
    <button type="button" class="btn danger" disabled={lines.length === 0} onclick={unsetEveryOption}>Clear</button>
  </p>
</div>

<style>
  .lines { margin: 1rem 0 0; }
  textarea { min-height: 0; resize: vertical; }
  p { display: flex; gap: 0.6rem; margin: 0.4rem 0 0; }
  button:disabled { color: var(--mute); cursor: default; border-color: var(--rule); }
</style>
