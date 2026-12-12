<script lang="ts">
  import { itemColumns } from "../lib/item-columns";
  import { itemMessages, messageLabel, messageSources } from "../lib/item-tells";
  import { CLASS_TITLES, itemNote, itemNoteText, itemsOf, type Item, type ItemClass } from "../lib/objects";
  import { slug } from "../lib/text";
  import { wandBadges, wandUseFacts } from "../lib/wand-traits";
  import BucText from "./BucText.svelte";
  import DataTable from "./DataTable.svelte";
  import FactList from "./FactList.svelte";
  import ItemCell from "./ItemCell.svelte";
  import ItemSources from "./ItemSources.svelte";
  import MixingRecipes from "./MixingRecipes.svelte";
  import Sources from "./Sources.svelte";
  import WandBadges from "./WandBadges.svelte";

  interface Props {
    itemClass: ItemClass;
    /** The column the table starts sorted by */
    sort?: string;
    descending?: boolean;
  }

  let { itemClass, sort = "cost", descending = false }: Props = $props();

  let query = $state("");

  const items = $derived(itemsOf(itemClass));
  const columns = $derived(itemColumns(itemClass, items));
  const wanted = $derived(query.trim().toLowerCase());
  const shown = $derived(items.filter((item) => !wanted || searchedText(item).includes(wanted)));
  const sources = $derived(messageSources(itemClass));

  function searchedText(item: Item): string {
    const messageTexts = itemMessages(item).map((message) => `${message.msg} ${message.what ?? ""} ${message.identifiesItself ?? ""}`);
    return `${item.name} ${item.look ?? ""} ${item.slot ?? ""} ${item.school ?? ""} ${itemNoteText(item)} ${messageTexts.join(" ")} ${badgeText(item)}`.toLowerCase();
  }

  function badgeText(item: Item): string {
    if (item.class !== "wand") return "";
    return wandBadges(item)
      .map((badge) => `${badge.label} ${badge.tip}`)
      .join(" ");
  }

  function facts(item: Item): string[] {
    const noted = itemNote(item)?.note ?? [];
    return item.class === "wand" ? [...noted, ...wandUseFacts(item)] : noted;
  }

  // Weapons show only their numbers
  function hasNoteBelow(item: Item): boolean {
    return itemClass !== "weapon" && (!!itemNote(item) || itemMessages(item).length > 0);
  }
</script>

{#snippet cell(item: Item, column: (typeof columns)[number])}
  <ItemCell {item} {column} />
  {#if column.key === "name" && hasNoteBelow(item)}<ItemSources {item} />{/if}
{/snippet}

<!-- What the item does and where that comes from -->
{#snippet below(item: Item)}
  {@const itemFacts = facts(item)}
  <div>
    {#if item.class === "wand"}<WandBadges badges={wandBadges(item)} />{/if}
    {#each itemMessages(item) as message}
      <p class="tell">
        <span class="tell-k"><BucText text="{messageLabel(message)}:" /></span>{#if message.msg}{" "}<span class="msg">{message.msg}</span>{/if}{#if message.what}{" "}<BucText
            text={message.what}
          />{/if}{#if message.identifiesItself}{" "}{message.identifiesItself}{/if}
      </p>
    {/each}
    {#if itemFacts.length}<FactList facts={itemFacts} />{/if}
    {#if item.class === "potion"}<MixingRecipes {item} />{/if}
  </div>
{/snippet}

<div class="wide">
  <div class="filterbar"><input type="search" placeholder="Filter {CLASS_TITLES[itemClass].toLowerCase()}" aria-label="Filter" bind:value={query} /></div>
  <DataTable {columns} rows={shown} sort={{ key: sort, direction: descending ? -1 : 1 }} rowId={(item) => slug(item.name)} {cell} {below} hasBelow={hasNoteBelow} />
  {#if sources}<Sources refs={sources} />{/if}
</div>

<style>
  p.tell { margin: 0 0 0.2rem; }
  .tell-k { font: 700 0.78rem/1.4 var(--mono); color: var(--mute); }
</style>
