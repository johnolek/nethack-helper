<script lang="ts">
  // An item named in a hand-written page: its tile and its name, linked to its row in the item tables
  import { itemByName, itemHref, itemTile } from "../lib/objects";
  import { capitalize } from "../lib/text";
  import ItemName from "./ItemName.svelte";

  interface Props {
    /** The item's name in objects.json */
    name: string;
    size?: number;
  }

  let { name, size = 32 }: Props = $props();

  const item = $derived(itemByName(name));
</script>

{#if item}<ItemName tile={itemTile(item)} {size} name={capitalize(name)} href={itemHref(item)} />{:else}{capitalize(name)}{/if}
