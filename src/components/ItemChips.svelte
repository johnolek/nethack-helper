<script lang="ts">
  import { itemHref, itemNoteText, totalProbability, type Item } from "../lib/objects";
  import { hasFixedLook } from "../lib/price-identify";
  import { percentOf } from "../lib/text";

  interface Props {
    items: Item[];
    /** Show each item's share of the ones that can turn up with a shuffled look */
    chances?: boolean;
  }

  let { items, chances = true }: Props = $props();

  const shuffled = $derived(items.filter((item) => !hasFixedLook(item)));
  const total = $derived(totalProbability(shuffled));
  const showChances = $derived(chances && total > 0 && shuffled.length > 1);
</script>

<span class="chips">
  {#each items as item}
    <a class="chip" href={itemHref(item)} data-tip={itemNoteText(item) || undefined} style="text-decoration:none;color:inherit"
      >{item.id === "POT_WATER" ? "holy or unholy water" : item.name}{#if hasFixedLook(item)}<small class="mute">always "{item.look}"</small
        >{:else if showChances}<small class="mute">{percentOf(item.probability, total)}</small>{/if}</a
    >
  {/each}
</span>
