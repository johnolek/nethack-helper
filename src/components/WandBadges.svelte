<script lang="ts">
  import type { WandBadge } from "../lib/wand-traits";
  import Icon from "./Icon.svelte";

  let { badges }: { badges: WandBadge[] } = $props();
</script>

<span class="wand-badges">
  {#each badges as badge}
    <button type="button" class={["mbadge", `b-${badge.color}`, { passive: badge.outlined }]} data-tip={badge.tip}><Icon name={badge.icon} />{badge.label}</button>
  {/each}
</span>

<style>
  .wand-badges { display: flex; flex-wrap: wrap; gap: 0.3rem; margin: 0.15rem 0 0.4rem; }
  button { display: inline-flex; align-items: center; gap: 0.3rem; }
  button :global(.ic) { width: 0.85rem; height: 0.85rem; }
</style>
