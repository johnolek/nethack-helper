<script lang="ts">
  import { chanceColumn } from "../lib/item-columns";
  import { isListedItem, OBJECTS, type Item } from "../lib/objects";
  import type { Column } from "../lib/table";
  import { slug } from "../lib/text";
  import DataTable from "./DataTable.svelte";
  import ItemCell from "./ItemCell.svelte";

  // The kinds of armor whose looks are shuffled among themselves
  const SLOT_TITLES: Record<string, string> = { helmet: "Helmets", cloak: "Cloaks", gloves: "Gloves", boots: "Boots" };

  const groups = Object.keys(SLOT_TITLES).map((slot) => {
    const items = OBJECTS.filter((object): object is Item => object.shuffleGroup === slot && isListedItem(object));
    const columns: Column<Item>[] = [
      { key: "name", label: "Item", cellClass: "name" },
      { key: "cost", label: "Base", numeric: true },
      { key: "ac", label: "AC", numeric: true },
      { key: "weight", label: "Weight", numeric: true },
      chanceColumn(items),
    ];
    const looks = items
      .map((item) => item.look)
      .sort()
      .join(", ");
    return { title: SLOT_TITLES[slot], items, columns, looks };
  });
</script>

{#snippet cell(item: Item, column: Column<Item>)}
  <ItemCell {item} {column} />
{/snippet}

<div class="wide">
  {#each groups as group}
    <h3 class="no-id">{group.title}</h3>
    <p class="mute">Possible looks: {group.looks}.</p>
    <DataTable columns={group.columns} rows={group.items} sort={{ key: "cost", direction: 1 }} rowId={(item) => `g-${slug(item.name)}`} {cell} />
  {/each}
</div>
