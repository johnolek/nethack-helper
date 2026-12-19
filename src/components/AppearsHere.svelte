<script lang="ts">
  import { gameHero } from "../lib/game-hero.svelte";
  import { appearances, type LevelAlignment } from "../lib/monster-appears";
  import { colorClass, monsterHref, symbolText } from "../lib/monsters";
  import Sources from "./Sources.svelte";

  let experienceLevel: number | null = $state(1);
  let depth: number | null = $state(1);
  let gehennom = $state(false);
  let alignment: LevelAlignment | "" = $state("");

  // The game's level and place take the fields each time the game shows a page
  $effect(() => {
    const posted = gameHero.posted;
    if (!posted) return;
    if (posted.experienceLevel !== null) experienceLevel = posted.experienceLevel;
    if (posted.depth !== null) depth = posted.depth;
    gehennom = posted.gehennom;
  });

  const found = $derived(appearances({ experienceLevel: experienceLevel || 1, depth: depth || 1, gehennom, alignment: alignment || null }));
</script>

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">Which monsters are created here?</h3>
    <div class="row">
      <label>Experience level<input type="number" min="1" max="30" aria-label="Experience level" bind:value={experienceLevel} /></label>
      <label>Dungeon level<input type="number" min="1" aria-label="Dungeon level" bind:value={depth} /></label>
      <label><input type="checkbox" bind:checked={gehennom} />In Gehennom</label>
      <label
        >Level alignment<select aria-label="Level alignment" bind:value={alignment}>
          <option value="">None</option>
          <option value="lawful">Lawful: the Gnomish Mines</option>
          <option value="neutral">Neutral: Sokoban, the Oracle's level</option>
          <option value="chaotic">Chaotic: Medusa's level, Vlad's Tower</option>
        </select></label
      >
    </div>
    <div class="out">
      <div class="table-wrap">
        <table style="max-width:26rem">
          <thead>
            <tr><th>Monster</th><th class="num">Chance</th><th class="num">Difficulty</th></tr>
          </thead>
          <tbody>
            {#each found as appearance (appearance.monster.id)}
              <tr>
                <td class="name"
                  ><span class="g {colorClass(appearance.monster.color)}">{symbolText(appearance.monster.symbol)}</span>
                  <a href={monsterHref(appearance.monster)}>{appearance.monster.name}</a></td
                >
                <td class="num">{appearance.chance.toFixed(1)}%</td>
                <td class="num">{appearance.monster.difficulty}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
    <Sources
      refs="src/makemon.c rndmonst_adj() · src/makemon.c uncommon() · src/makemon.c temperature_shift() · src/makemon.c align_shift() · include/monst.h define monmax_difficulty · include/monst.h define monmin_difficulty · src/dungeon.c level_difficulty()"
    />
  </div>
</div>
