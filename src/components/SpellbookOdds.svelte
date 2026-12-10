<script lang="ts">
  // study_book() in src/spell.c: the book backfires when a d20 rolls above your reading ability
  import Sources from "./Sources.svelte";

  const SPELL_LEVELS = [1, 2, 3, 4, 5, 6, 7];

  let intelligence: number | null = $state(10);
  let experienceLevel: number | null = $state(1);
  let lenses = $state(false);

  const readingAbility = $derived((intelligence || 0) + 4 + Math.floor((experienceLevel || 1) / 2) + (lenses ? 2 : 0));

  function backfireChance(spellLevel: number): number {
    return Math.max(0, Math.min(100, (20 - (readingAbility - 2 * spellLevel)) * 5));
  }
</script>

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">Will an uncursed book backfire?</h3>
    <div class="row">
      <label>Intelligence<input type="number" min="3" max="25" aria-label="Intelligence" bind:value={intelligence} /></label>
      <label>Experience level<input type="number" min="1" max="30" aria-label="Experience level" bind:value={experienceLevel} /></label>
      <label><input type="checkbox" bind:checked={lenses} />Wearing lenses</label>
    </div>
    <div class="out">
      <div class="table-wrap">
        <table style="max-width:26rem">
          <thead>
            <tr><th class="num">Level</th><th class="num">Base price</th><th class="num">Chance to backfire</th><th></th></tr>
          </thead>
          <tbody>
            {#each SPELL_LEVELS as spellLevel}
              {@const chance = backfireChance(spellLevel)}
              <tr>
                <td class="num">{spellLevel}</td>
                <td class="num">{spellLevel * 100}</td>
                <td class="num">{chance}%</td>
                <td>
                  {#if chance === 0}
                    <span class="tag good">safe</span>
                  {:else if chance <= 20}
                    <span class="tag care">risky</span>
                  {:else}
                    <span class="tag bad">leave it</span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
    <Sources refs="Spellbook · src/spell.c study_book()" />
  </div>
</div>
