<script lang="ts">
  import { MONSTER_NOTES } from "../data/monster-notes";
  import { corpseEatingTurns, corpseText, hasDeadlyCorpse, leavesCorpse } from "../lib/monster-corpse";
  import { dependsOnAc } from "../lib/monster-hits";
  import { foodTamingFacts, isMagicTameable, magicTamingColor, magicTamingFacts, tamingResistChance, throwingFoods } from "../lib/monster-taming";
  import { alignmentText, offCardCorpseText, offCardTraits } from "../lib/monster-traits";
  import { generatedAs, type Monster } from "../lib/monsters";
  import { itemsByName, itemTile } from "../lib/objects";
  import { capitalize } from "../lib/text";
  import Icon from "./Icon.svelte";
  import MonsterHits from "./MonsterHits.svelte";
  import Sources from "./Sources.svelte";
  import Tile from "./Tile.svelte";

  let { monster }: { monster: Monster } = $props();

  const corpseLine = $derived(offCardCorpseText(monster));
  const corpseNotes = $derived(corpseNoteText(monster));
  const foods = $derived(itemsByName(throwingFoods(monster)));
  const traits = $derived(offCardTraits(monster));

  function corpseNoteText(shown: Monster): string {
    const corpse = corpseText(shown);
    const notes = MONSTER_NOTES[shown.id]?.corpse ?? [];
    return notes.filter((fact) => fact !== corpse).join("\n");
  }

  function foodLabel(): string {
    if (foods.length === 1) return `only with ${foods[0]!.name}s`;
    return "with food";
  }

  function magicLabel(): string {
    const resistChance = tamingResistChance(monster);
    if (!isMagicTameable(monster) || !resistChance) return "with magic";
    return `with magic, resists ${resistChance}%`;
  }
</script>

<div class="boxes">
  <section class="mbox">
    <h2>{#if corpseNotes}<button type="button" data-tip={corpseNotes}>Eating it</button>{:else}Eating it{/if}</h2>
    {#if leavesCorpse(monster)}
      <div class="cells">
        <span><b>{monster.nutrition}</b><small>nutrition</small></span>
        <span><b>{corpseEatingTurns(monster)}</b><small>turns to eat</small></span>
      </div>
    {/if}
    {#if corpseLine}<p class={{ "c-red": hasDeadlyCorpse(monster) }}>{corpseLine}</p>{/if}
  </section>

  <section class="mbox">
    <h2>Taming</h2>
    <div class="cells">
      <button type="button" data-tip={foodTamingFacts(monster)?.join("\n") ?? "Can't be tamed with food"}>
        {#if foods.length}
          <span class="tiles">{#each foods as item}<Tile tile={itemTile(item)} size={32} />{/each}</span>
        {:else}
          <b class="c-red"><Icon name="tools-kitchen-2-off" /></b>
        {/if}
        <small>{foodLabel()}</small>
      </button>
      <button type="button" data-tip={magicTamingFacts(monster).join("\n")}>
        <b class="c-{magicTamingColor(monster)}"><Icon name={isMagicTameable(monster) ? "wand" : "wand-off"} /></b><small>{magicLabel()}</small>
      </button>
    </div>
  </section>

  <section class="mbox">
    <h2>Other</h2>
    <ul>
      <li>{alignmentText(monster.alignment)}</li>
      <li>{capitalize(monster.size)}, weight {monster.weight}</li>
      <li>{generatedAs(monster, "geno") ? "Can be genocided" : "Cannot be genocided"}</li>
      {#if traits.length}<li>{capitalize(traits.join(", "))}</li>{/if}
      {#if monster.female && monster.female !== monster.name && !monster.male}<li>Female: {monster.female}</li>{/if}
    </ul>
  </section>

  {#if monster.attacks.some(dependsOnAc)}
    <section class="mbox">
      <h2>Damage at your AC</h2>
      <div class="cells"><MonsterHits {monster} /></div>
    </section>
  {/if}
</div>
<Sources
  refs="Elbereth · src/monmove.c onscary() · Corpse · src/eat.c cprefx() · src/eat.c cpostfx() · src/eat.c should_givit() · src/eat.c eatcorpse() · Domestic animal · src/dog.c tamedog() · src/dog.c dogfood() · Monster difficulty · src/makemon.c m_initgrp() · Armor class · src/mhitu.c mattacku() · src/mhitu.c hitmu() · include/hack.h AC_VALUE(AC)"
/>

<style>
  .boxes { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 0.8rem; }
  .mbox h2 button { font: inherit; color: inherit; background: none; border: 0; border-radius: 0; padding: 0; text-decoration: underline dotted; text-underline-offset: 3px; }
  .cells { display: grid; grid-template-columns: 1fr 1fr; }
  .cells:not(:last-child) { border-bottom: 1px solid var(--rule); }
  .cells > :global(*) { display: grid; justify-items: start; align-content: center; gap: 0.1rem; min-height: 3.4rem; padding: 0.35rem 0.55rem; font: inherit; color: inherit; text-align: left; background: none; border: 0; border-radius: 0; }
  .cells > :global(:nth-child(even)) { border-left: 1px solid var(--rule); }
  .cells > :global(:nth-child(n + 3)) { border-top: 1px solid var(--rule); }
  .cells :global(b) { font-size: 1.3rem; line-height: 1.15; color: var(--hi); }
  .cells :global(b .ic) { width: 1.5rem; height: 1.5rem; }
  .cells :global(small) { font-size: 0.7rem; }
  .cells .c-red { color: var(--c-red); } .cells .c-yellow { color: var(--c-yellow); } .cells .c-green { color: var(--c-green); }
  .tiles { display: flex; gap: 2px; }
  .tiles :global(.tile) { background-color: #000; }
</style>
