<script lang="ts">
  import { RING_SINK } from "../data/item-notes";
  import { itemsOf, type Item } from "../lib/objects";
  import { cellText, type Column } from "../lib/table";
  import DataTable from "./DataTable.svelte";
  import Sources from "./Sources.svelte";

  const rings = itemsOf("ring");
  const columns: Column<Item>[] = [
    { key: "msg", label: "Message", value: sinkMessage },
    { key: "name", label: "Ring", cellClass: "name" },
  ];

  let query = $state("");

  const wanted = $derived(query.trim().toLowerCase());
  const shown = $derived(rings.filter((ring) => !wanted || `${sinkMessage(ring)} ${ring.name}`.toLowerCase().includes(wanted)));

  function sinkMessage(ring: Item): string {
    return RING_SINK.byName[ring.name] ?? "";
  }
</script>

{#snippet cell(ring: Item, column: Column<Item>)}
  {#if column.key === "msg"}
    <span class="msg">{sinkMessage(ring)}</span>
  {:else}
    {cellText(column, ring)}
  {/if}
{/snippet}

<div class="wide">
  <div class="filterbar"><input type="search" placeholder="Type a word from the message" aria-label="Filter sink messages" bind:value={query} /></div>
  <DataTable {columns} rows={shown} sort={{ key: "msg", direction: 1 }} {cell} />
  <Sources refs={RING_SINK.src} />
</div>
