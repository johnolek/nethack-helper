<script lang="ts">
  import type { Snippet } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { fade } from "svelte/transition";

  const FADE_MS = 150;

  let { children }: { children: Snippet } = $props();
</script>

<div class="notice" role="status" in:fade={{ duration: prefersReducedMotion.current ? 0 : FADE_MS }}>
  {@render children()}
</div>

<style>
  .notice {
    display: flex; gap: 0.6rem 1rem; align-items: center; padding: 0.5rem 0.8rem; border: 1px solid var(--rule-hi);
    background: var(--bg); font: 0.9rem var(--mono); color: var(--ink); pointer-events: auto;
  }
  .notice :global(button) {
    flex: none; padding: 0.15rem 0.6rem; border: 1px solid var(--sel-bg); background: var(--sel-bg); font: inherit; color: var(--sel-ink); cursor: pointer;
  }
  .notice :global(button:disabled) { cursor: default; }
  .notice :global(button.quiet) { border-color: var(--rule-hi); background: none; color: var(--ink); }

  @media (max-width: 820px) {
    .notice { flex-wrap: wrap; justify-content: flex-end; }
  }
</style>
