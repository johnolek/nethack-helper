<script lang="ts">
  import { gameHero } from "../lib/game-hero.svelte";
  import { attackKind } from "../lib/monster-attacks";
  import { averageDamagePerTurn, averageHitDamage, dependsOnAc, hitChances, turnsSurvived } from "../lib/monster-hits";
  import type { Monster } from "../lib/monsters";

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
  const damagePerTurn = $derived(averageDamagePerTurn(monster, ac));
  const turns = $derived(typedHp === null ? null : turnsSurvived(monster, ac, typedHp));

  function chanceText(chance: number): string {
    return `${Math.round(chance * 100)}%`;
  }

  function hitDamageText(damage: number): string {
    return damage ? damage.toFixed(1) : "–";
  }

  function attackLines(): string[] {
    const chances = hitChances(monster, ac);
    return monster.attacks.flatMap((attack, index) =>
      dependsOnAc(attack) ? [`${attackKind(attack)}: chance to hit ${chanceText(chances[index]!)}, damage ${hitDamageText(averageHitDamage(attack, ac))}`] : [],
    );
  }

  function hitsTip(): string {
    const lines = [
      `It does ${damagePerTurn.toFixed(1)} damage a turn on average while it is next to you.`,
      ...attackLines(),
      "The weapon it is wielding, its spells and your resistances are not counted.",
      `The numbers are for a level ${monster.level} ${monster.name}.`,
    ];
    if (monster.attacks.some((attack) => attack.kind === "hugs")) lines.push("A hug happens when the two attacks before it both hit.");
    return lines.join("\n");
  }
</script>

<label>
  <input type="number" min="-40" max="10" bind:value={typedAc} />
  <small>Your AC</small>
</label>
<label>
  <input type="number" min="1" bind:value={typedHp} />
  <small>Your HP</small>
</label>
<button type="button" data-tip={hitsTip()}><b>{damagePerTurn.toFixed(1)}</b><small>damage a turn</small></button>
{#if turns !== null}
  <span><small>With {typedHp} HP you will survive ~{turns} {turns === 1 ? "turn" : "turns"}.</small></span>
{/if}

<style>
  input { width: 5ch; font: 700 1.1rem var(--mono); color: var(--hi); background: none; border: 1px solid var(--rule-hi); border-radius: 0; padding: 0 0.2rem; }
</style>
