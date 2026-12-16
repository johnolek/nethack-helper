<script lang="ts">
  import { itemsOf, type Item } from "../lib/objects";
  import { allMixes, countPairsWithNoRecipe, mixesAmong, mixesWith, type Mix } from "../lib/potion-mixing";
  import MixTable from "./MixTable.svelte";
  import MultiSelect, { type Option } from "./MultiSelect.svelte";
  import Sources from "./Sources.svelte";

  // A pair with polymorph, or one dipped into water, never gets the no-recipe roll: potion_dip() in src/potion.c
  const NEVER_MIXED_IDS = ["POT_WATER", "POT_POLYMORPH"];

  const potions = itemsOf("potion").filter((potion) => !NEVER_MIXED_IDS.includes(potion.id));
  const sortedPotions = potions.toSorted((a, b) => a.name.localeCompare(b.name));
  const options: Option[] = sortedPotions.map((potion) => ({ value: potion.id, label: potion.name }));

  let pickedIds: string[] = $state([]);

  const picked = $derived(pickedIds.map((id) => potions.find((potion) => potion.id === id)!));
  const mixes = $derived(mixesFor(picked));
  const pairsWithNoRecipe = $derived(countPairsWithNoRecipe(picked));

  function mixesFor(held: Item[]): Mix[] {
    if (!held.length) return allMixes();
    if (held.length === 1) return mixesWith(held[0]);
    return mixesAmong(held);
  }
</script>

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">What can your potions make?</h3>
    <div class="row">
      <MultiSelect label="Potions you have" placeholder="Potions you have, e.g. healing" {options} bind:selected={pickedIds} />
    </div>
    <div class="out">
      {#if mixes.length}
        <MixTable {mixes} />
      {/if}
      {#if picked.length === 1 && !mixes.length}
        <p>No recipe uses {picked[0].name}.</p>
      {:else if picked.length > 1 && !mixes.length}
        <p>No recipes for the selected potions. Mixing any two will create a random result.</p>
      {:else if pairsWithNoRecipe === 1}
        <p>1 other pair has no recipe. Mixing it will create a random result.</p>
      {:else if pairsWithNoRecipe > 1}
        <p>{pairsWithNoRecipe} other pairs have no recipe. Mixing any of them will create a random result.</p>
      {/if}
    </div>
    <Sources refs="src/potion.c mixtype() · src/potion.c potion_dip()" />
  </div>
</div>
