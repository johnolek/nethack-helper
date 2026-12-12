<script lang="ts">
  import { gameHero } from "../lib/game-hero.svelte";
  import { attackKind } from "../lib/monster-attacks";
  import { averageDamagePerTurn, averageHitDamage, dependsOnAc, hitChances, turnsSurvived } from "../lib/monster-hits";
  import type { Monster } from "../lib/monsters";
  import Sources from "./Sources.svelte";

  let { monster }: { monster: Monster } = $props();

  const UNARMORED_AC = 10;

  let typedAc: number | null = $state(UNARMORED_AC);
  let typedHp: number | null = $state(null);

  // The game's AC and HP take the fields each time the game shows a page
  $effect(() => {
    const posted = gameHero.posted;
    if (posted && posted.armorClass !== null) typedAc = posted.armorClass;
    if (posted && posted.hitPoints !== null) typedHp = posted.hitPoints;
  });

  const ac = $derived(typedAc ?? UNARMORED_AC);
  const chances = $derived(hitChances(monster, ac));
  const damagePerTurn = $derived(averageDamagePerTurn(monster, ac));
  const turns = $derived(typedHp === null ? null : turnsSurvived(monster, ac, typedHp));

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
    <label>Your HP<input type="number" min="1" aria-label="Your HP" bind:value={typedHp} /></label>
  </div>
  <div class="out">
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Attack</th><th class="num">Chance to hit</th><th class="num">Damage</th></tr>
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
    <p class="per-turn">It does <b>{damagePerTurn.toFixed(1)} damage</b> a turn on average while it is next to you.</p>
    {#if turns !== null}
      <p class="survive">With {typedHp} HP you will survive ~{turns} {turns === 1 ? "turn" : "turns"}.</p>
    {/if}
    <ul>
      <li>The weapon it is wielding, its spells and your resistances are not counted.</li>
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
  .survive { margin: 0 0 0.4rem; }
  .per-turn b { color: var(--hi); }
</style>
