<script lang="ts">
  import { CLASS_TITLES, type ItemClass } from "../lib/objects";
  import { PRICE_CLASSES, priceGroups, priceMatches, type PriceGroup, type PriceMatch, type TradeMode } from "../lib/price-identify";
  import { priceTerms } from "../lib/price-settings.svelte";
  import { buyPrice, sellPrice } from "../lib/shop-prices";
  import { cellText, type Column } from "../lib/table";
  import DataTable from "./DataTable.svelte";
  import ItemChips from "./ItemChips.svelte";
  import PriceSettingsFields from "./PriceSettingsFields.svelte";
  import Sources from "./Sources.svelte";

  interface Props {
    /** The one class the calculator is for. It offers every class unless given. */
    itemClass?: ItemClass;
  }

  let { itemClass: fixedClass }: Props = $props();

  // A group this small has room for each item's chance
  const MOST_ITEMS_WITH_CHANCES = 12;

  let pickedClass: ItemClass = $state("scroll");
  let mode: TradeMode = $state("buy");
  let price: number | null = $state(null);
  let quantity: number | null = $state(1);

  const itemClass = $derived(fixedClass ?? pickedClass);
  const terms = $derived(priceTerms());
  const groups = $derived(priceGroups(itemClass));
  const matches = $derived(price == null ? [] : priceMatches(itemClass, groups, { mode, price, quantity: Math.max(1, quantity || 1), ...terms }));
  const columns: Column<PriceGroup>[] = $derived([
    { key: "base", label: "Base", numeric: true },
    { key: "buy", label: "Buy", numeric: true, value: (group) => buyPrice(group.base, terms) },
    { key: "buy2", label: "Buy, with surcharge", numeric: true, value: (group) => buyPrice(group.base, { ...terms, surcharge: true }) },
    { key: "sell", label: "Sell", numeric: true, value: (group) => sellPrice(group.base, terms) },
    { key: "sell2", label: "Sell, low offer", numeric: true, value: (group) => sellPrice(group.base, { ...terms, lowball: true }) },
    { key: "items", label: CLASS_TITLES[itemClass], sortable: false },
  ]);

  function fitText(match: PriceMatch): string {
    if (typeof match.fit === "number") return `if it is enchanted +${match.fit}`;
    if (mode === "buy") return match.fit === "plain" ? "at the normal price" : "with the surcharge that 25% of unidentified items carry";
    return match.fit === "plain" ? "at the normal offer" : "from a shopkeeper who makes low offers for unidentified items";
  }
</script>

{#snippet groupItems(group: PriceGroup, chances: boolean)}
  {#if group.water}
    <span class="chips"><span class="chip">water (<span class="uncursed">uncursed</span>)</span></span>
  {:else}
    <ItemChips items={group.items} {chances} />
  {/if}
{/snippet}

{#snippet cell(group: PriceGroup, column: Column<PriceGroup>)}
  {#if column.key === "items"}
    {@render groupItems(group, group.items.length <= MOST_ITEMS_WITH_CHANCES)}
  {:else}
    {cellText(column, group)}
  {/if}
{/snippet}

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">What did the shopkeeper say?</h3>
    <div class="row">
      {#if !fixedClass}
        <label
          >Class<select aria-label="Item class" bind:value={pickedClass}>
            {#each PRICE_CLASSES as priceClass}
              <option value={priceClass}>{CLASS_TITLES[priceClass]}</option>
            {/each}
          </select></label
        >
      {/if}
      <select aria-label="Buying or selling" bind:value={mode}>
        <option value="buy">I am buying</option>
        <option value="sell">I am selling</option>
      </select>
      <label>Price<input type="number" min="0" placeholder="price" aria-label="Price" bind:value={price} /></label>
      <label>for a stack of<input type="number" min="1" style="width:4.5rem" aria-label="How many in the stack" bind:value={quantity} /></label>
    </div>
    <div class="row"><PriceSettingsFields /></div>
    <div class="out">
      {#if price == null}
        <p class="mute">Type the price to see which items it can be.</p>
      {:else if !matches.length}
        <p>No {CLASS_TITLES[itemClass].toLowerCase()} match {price} with these settings.</p>
      {:else}
        {#each matches as match}
          <div class="match">
            <div><b>Base {match.group.base}</b>{" "}<span class="mute">{fitText(match)}</span></div>
            {@render groupItems(match.group, true)}
          </div>
        {/each}
        {#if matches.length > 1}
          <p class="mute">
            {mode === "sell"
              ? "More than one group fits. A shopkeeper either always makes low offers or never does."
              : "More than one group fits. The surcharge is fixed for each item. Another item of the same kind can differ."}
          </p>
        {/if}
      {/if}
    </div>
    <Sources refs="Price identification · src/shk.c get_cost() · src/shk.c set_cost() · src/shk.c oid_price_adjustment()" />
  </div>
  <div><DataTable {columns} rows={groups} sort={{ key: "base", direction: 1 }} {cell} /></div>
</div>

<style>
  .calc .match { margin: 0.5rem 0; }
  .calc .match b { font-family: var(--mono); }
</style>
