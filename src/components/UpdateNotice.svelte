<script lang="ts">
  import { prefersReducedMotion } from "svelte/motion";
  import { fade } from "svelte/transition";
  import { useRegisterSW } from "virtual:pwa-register/svelte";

  const FADE_MS = 150;

  const { needRefresh, updateServiceWorker } = useRegisterSW();
</script>

{#if $needRefresh}
  <div class="update-notice" role="status" in:fade={{ duration: prefersReducedMotion.current ? 0 : FADE_MS }}>
    <span>New version available</span>
    <button type="button" onclick={() => updateServiceWorker()}>Reload</button>
  </div>
{/if}

<style>
  .update-notice {
    display: flex; gap: 1rem; align-items: center; position: fixed; z-index: 45; right: var(--gutter); bottom: 1rem;
    padding: 0.5rem 0.8rem; border: 1px solid var(--rule-hi); background: var(--bg); font: 0.9rem var(--mono); color: var(--ink);
  }
  button { padding: 0.15rem 0.6rem; border: 0; background: var(--sel-bg); font: inherit; color: var(--sel-ink); cursor: pointer; }

  /* the search bar sits along the bottom edge at this width */
  @media (max-width: 820px) {
    .update-notice { right: 1rem; bottom: 4.2rem; }
  }

  @media print {
    .update-notice { display: none; }
  }
</style>
