<script lang="ts">
  import { itemColumns } from "../lib/item-columns";
  import { itemTell, tellSources } from "../lib/item-tells";
  import { CLASS_TITLES, itemNote, itemNoteText, itemsOf, type Item, type ItemClass } from "../lib/objects";
  import { slug } from "../lib/text";
  import DataTable from "./DataTable.svelte";
  import FactList from "./FactList.svelte";
  import ItemCell from "./ItemCell.svelte";
  import ItemSources from "./ItemSources.svelte";
  import Sources from "./Sources.svelte";

  interface Props {
    cls: ItemClass;
    /** The column the table starts sorted by */
    sort?: string;
    descending?: boolean;
  }

  let { cls, sort = "cost", descending = false }: Props = $props();

  let query = $state("");

  const items = $derived(itemsOf(cls));
  const columns = $derived(itemColumns(cls, items));
  const wanted = $derived(query.trim().toLowerCase());
  const shown = $derived(items.filter((item) => !wanted || searchedText(item).includes(wanted)));
  const sources = $derived(tellSources(cls));

  function searchedText(item: Item): string {
    const tell = itemTell(item);
    const tellText = tell ? `${tell.msg} ${tell.none ?? ""}` : "";
    return `${item.name} ${item.desc ?? ""} ${item.slot ?? ""} ${item.school ?? ""} ${itemNoteText(item)} ${tellText}`.toLowerCase();
  }

  // Weapons show only their numbers
  function hasNoteBelow(item: Item): boolean {
    return cls !== "weapon" && (!!itemNote(item) || !!itemTell(item));
  }
</script>

{#snippet cell(item: Item, column: (typeof columns)[number])}
  <ItemCell {item} {column} />
{/snippet}

<!-- What the item does and where that comes from -->
{#snippet below(item: Item)}
  {@const tell = itemTell(item)}
  {@const note = itemNote(item)}
  <div>
    {#if tell}
      <p class="tell">
        <span class="tell-k">{tell.label}:</span>{#if tell.msg}{" "}<span class="msg">{tell.msg}</span>{/if}{#if tell.what}{" "}{tell.what}{/if}{#if tell.none}{" "}{tell.noneWhen}:
          <span class="msg">{tell.none}</span>{/if}
      </p>
    {/if}
    {#if note}<FactList facts={note.note} />{/if}
    <ItemSources {item} />
  </div>
{/snippet}

<div class="wide">
  <div class="filterbar"><input type="search" placeholder="Filter {CLASS_TITLES[cls].toLowerCase()}" aria-label="Filter" bind:value={query} /></div>
  <DataTable {columns} rows={shown} sort={{ key: sort, direction: descending ? -1 : 1 }} rowId={(item) => slug(item.name)} {cell} {below} hasBelow={hasNoteBelow} />
  {#if sources}<Sources refs={sources} />{/if}
</div>

<style>
  p.tell { margin: 0 0 0.2rem; }
  .tell-k { font: 700 0.78rem/1.4 var(--mono); color: var(--mute); }
</style>
