<script lang="ts">
  // Search in a dialog, for every page but the start page
  import SearchPrompt from "./SearchPrompt.svelte";

  let dialog: HTMLDialogElement;
  let query = $state("");

  export function open(): void {
    query = "";
    dialog.showModal();
  }

  export function close(): void {
    dialog.close();
  }

  export function isOpen(): boolean {
    return dialog.open;
  }

  // A click lands on the dialog element itself only when it hits the backdrop
  function closeOnBackdropOrLink(event: MouseEvent): void {
    const clicked = event.target as Element;
    if (clicked === dialog || clicked.closest("a")) dialog.close();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="search-box" aria-labelledby="q-box-label" bind:this={dialog} onclick={closeOnBackdropOrLink}>
  <div><SearchPrompt id="q-box" bind:query onopened={close} /></div>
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
