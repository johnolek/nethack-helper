<script lang="ts">
  import { itemTile, type Item } from "../lib/objects";
  import { cellText, type Column } from "../lib/table";
  import ItemName from "./ItemName.svelte";

  interface Props {
    item: Item;
    column: Column<Item>;
  }

  let { item, column }: Props = $props();
</script>

{#if column.key === "name"}
  <ItemName tile={itemTile(item)} size={24} name={item.name} />
{:else if column.key === "probability" && !item.probability}
  <span class="mute">never random</span>
{:else}
  {cellText(column, item)}
{/if}
