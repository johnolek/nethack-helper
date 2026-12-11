<script lang="ts">
  import { itemHref, itemNoteText, type Item } from "../lib/objects";
  import { hasFixedLook } from "../lib/price-identify";
  import { percent } from "../lib/text";

  interface Props {
    items: Item[];
    /** Show each item's share of the ones that can turn up with a shuffled look */
    chances?: boolean;
  }

  let { items, chances = true }: Props = $props();

  const shuffled = $derived(items.filter((item) => !hasFixedLook(item)));
  const totalProbability = $derived(shuffled.reduce((sum, item) => sum + item.probability, 0));
  const showChances = $derived(chances && totalProbability > 0 && shuffled.length > 1);
</script>

<span class="chips">
  {#each items as item}
    <a class="chip" href={itemHref(item)} data-tip={itemNoteText(item) || undefined} style="text-decoration:none;color:inherit"
      >{item.id === "POT_WATER" ? "holy or unholy water" : item.name}{#if hasFixedLook(item)}<small class="mute">always "{item.look}"</small
        >{:else if showChances}<small class="mute">{percent((100 * item.probability) / totalProbability)}</small>{/if}</a
    >
  {/each}
</span>
