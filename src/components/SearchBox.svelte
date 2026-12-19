<script lang="ts">
  import SearchPrompt, { SEARCH_LABEL_ID } from "./SearchPrompt.svelte";

  let dialog: HTMLDialogElement;
  let prompt: SearchPrompt;
  let pressedBackdrop = false;

  /** Shows the box empty, with the cursor in it */
  export function open(): void {
    // showModal() throws on a dialog that is already open
    if (!dialog.open) dialog.showModal();
    prompt.start();
  }

  export function close(): void {
    dialog.close();
  }

  export function isOpen(): boolean {
    return dialog.open;
  }

  // A press or a click lands on the dialog element itself only when it hits the backdrop
  function notePress(event: PointerEvent): void {
    pressedBackdrop = event.target === dialog;
  }

  // A drag that starts in the box and ends on the backdrop also clicks the dialog element
  function closeOnBackdrop(event: MouseEvent): void {
    if (pressedBackdrop && event.target === dialog) dialog.close();
  }
</script>

<svelte:document onpointerdown={notePress} onclick={closeOnBackdrop} />

<dialog class="search-box" aria-labelledby={SEARCH_LABEL_ID} bind:this={dialog}>
  <div><SearchPrompt bind:this={prompt} onopened={close} /></div>
</dialog>

<style>
  .search-box {
    width: min(46rem, calc(100vw - 2rem)); max-width: none; max-height: calc(100vh - 8rem);
    margin: 4rem auto auto; padding: 0; border: 1px solid var(--rule-hi); background: var(--bg); color: var(--ink);
  }
  .search-box[open] { display: flex; flex-direction: column; }
  .search-box > div { display: flex; flex-direction: column; min-height: 0; padding: 1rem 1.25rem 0.25rem; }
  .search-box :global(.results) { min-height: 0; overflow-y: auto; margin: 0.5rem -0.5rem 0.75rem; padding: 0 0.5rem; }
  .search-box::backdrop { background: color-mix(in srgb, var(--bg) 80%, transparent); }
  @media (prefers-reduced-motion: no-preference) {
    .search-box[open], .search-box[open]::backdrop { animation: fade-in 120ms ease-out; }
  }
  @keyframes fade-in { from { opacity: 0; } }
</style>
