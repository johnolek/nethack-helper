<script lang="ts">
  import { attackKind } from "../lib/monster-attacks";
  import { averageDamagePerTurn, averageHitDamage, dependsOnAc, hitChances } from "../lib/monster-hits";
  import type { Monster } from "../lib/monsters";
  import Sources from "./Sources.svelte";

  let { monster }: { monster: Monster } = $props();

  const UNARMORED_AC = 10;

  let typedAc: number | null = $state(UNARMORED_AC);

  const ac = $derived(typedAc ?? UNARMORED_AC);
  const chances = $derived(hitChances(monster, ac));
  const damagePerTurn = $derived(averageDamagePerTurn(monster, ac));

  function percent(chance: number): string {
    return `${Math.round(chance * 100)}%`;
  }

  function hitDamageText(damage: number): string {
    return damage ? damage.toFixed(1) : "–";
  }
</script>

<div class="panel calc">
  <div class="row">
    <label>Your AC<input type="number" min="-40" max="10" aria-label="Your AC" bind:value={typedAc} /></label>
  </div>
  <div class="out">
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Attack</th><th class="num">Chance to hit</th><th class="num">HP a hit takes</th></tr>
        </thead>
        <tbody>
          {#each monster.attacks as attack, index}
            {#if dependsOnAc(attack)}
              <tr>
                <td>{attackKind(attack)}</td>
                <td class="num">{percent(chances[index])}</td>
                <td class="num">{hitDamageText(averageHitDamage(attack, ac))}</td>
              </tr>
            {/if}
          {/each}
        </tbody>
      </table>
    </div>
    <p class="per-turn">It takes <b>{damagePerTurn.toFixed(1)} HP</b> a turn on average while it is next to you.</p>
    <ul>
      <li>Not counted: a weapon it holds, spells, gazes, explosions, the turns after it engulfs you, what happens when you hit it, your resistances, and whether it can see you.</li>
      <li>The numbers are for a level {monster.level} {monster.name}.</li>
      {#if monster.attacks.some((attack) => attack.kind === "hugs")}
        <li>A hug happens when the two attacks before it both hit.</li>
      {/if}
    </ul>
  </div>
  <Sources refs="Armor class · src/mhitu.c mattacku() · src/mhitu.c hitmu() · include/hack.h AC_VALUE(AC)" />
</div>

<style>
  .per-turn { margin: 0.8rem 0 0.4rem; }
  .per-turn b { color: var(--hi); }
</style>
