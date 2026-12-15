<script lang="ts">
  // What an item does, one labeled row per curse status or other state that changes it
  import { effectRows, type EffectKey } from "../lib/item-effects";
  import type { Item } from "../lib/objects";
  import { wandRecharge } from "../lib/wand-traits";
  import BucText from "./BucText.svelte";
  import FactList from "./FactList.svelte";

  let { item }: { item: Item } = $props();

  const LABELS: Record<EffectKey, string> = {
    effect: "",
    cursed: "cursed",
    uncursed: "uncursed",
    blessed: "blessed",
    confused: "while confused",
    broken: "broken",
    charging: "charging",
  };

  const rows = $derived(effectRows(item));
  const recharge = $derived(item.class === "wand" ? wandRecharge(item) : null);
</script>

<div class="effects">
  {#each rows as row}
    {#if row.key === "effect"}
      <div class="plain"><FactList facts={row.facts} /></div>
    {:else}
      <span class={["label", row.key]}>{LABELS[row.key]}</span>
      <FactList facts={row.facts} />
    {/if}
  {/each}
  {#if recharge}
    <span class="label">recharging</span>
    <p>
      <span class="cursed">{recharge.cursed} (cursed)</span>, {recharge.uncursed} (uncursed),
      <span class="blessed">{recharge.blessed} (blessed)</span>. <BucText text={recharge.facts.join(" ")} />
    </p>
  {/if}
</div>

<style>
  .effects { display: grid; grid-template-columns: max-content 1fr; gap: 0.15rem 0.8rem; margin-bottom: 0.3rem; }
  .effects p { margin: 0; }
  .plain { grid-column: 1 / -1; }
  .label { font: 700 0.78rem/1.6 var(--mono); color: var(--mute); }
  .label.cursed { color: var(--c-red); }
  .label.blessed { color: var(--c-green); }
  .label.confused { color: var(--c-magenta); }
  @media (max-width: 34rem) {
    .effects { grid-template-columns: 1fr; gap: 0; }
    .label:not(:first-child) { margin-top: 0.25rem; }
  }
</style>
