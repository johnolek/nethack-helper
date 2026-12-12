<script lang="ts">
  import type { Item } from "../lib/objects";
  import { mixesWith } from "../lib/potion-mixing";
  import MixTable from "./MixTable.svelte";

  let { item }: { item: Item } = $props();

  let open = $state(false);

  const mixes = $derived(mixesWith(item));
</script>

{#if mixes.length}
  <button class="btn" type="button" aria-expanded={open} onclick={() => (open = !open)}>Mixing recipes <span class="more" aria-hidden="true">{open ? "-" : "+"}</span></button>
  {#if open}<MixTable {mixes} />{/if}
{/if}

<style>
  button { margin: 0.3rem 0; }
  .more { color: var(--mute); }
</style>
