<script lang="ts">
  import { itemNote, type Item } from "../lib/objects";
  import { objectLinks } from "../lib/sources";
  import Sources from "./Sources.svelte";

  let { item }: { item: Item } = $props();
</script>

<Sources links={objectLinks(item.class, item.name, itemNote(item)?.src)} />
