<script lang="ts">
  import { favoriteFoods, petDietFacts } from "../lib/monster-taming";
  import type { Monster } from "../lib/monsters";
  import { itemHref, itemsByName, itemTile } from "../lib/objects";
  import ItemName from "./ItemName.svelte";
  import Sources from "./Sources.svelte";

  let { monster }: { monster: Monster } = $props();

  const favorites = $derived(itemsByName(favoriteFoods(monster)));
</script>

<section class="mbox pet">
  <h2>As a pet</h2>
  {#if favorites.length}
    <ul class="favorites">
      {#each favorites as item}<li><ItemName tile={itemTile(item)} size={32} name={item.name} href={itemHref(item)} /></li>{/each}
    </ul>
  {/if}
  <p>{petDietFacts(monster).join(" ")}</p>
</section>
<Sources refs="Domestic animal · src/dog.c dogfood()" />

<style>
  .pet { margin-top: 2.4rem; }
  .favorites { display: flex; flex-wrap: wrap; gap: 0.3rem 1.6ch; border-bottom: 1px solid var(--rule); }
</style>
