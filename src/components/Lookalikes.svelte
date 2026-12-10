<script lang="ts">
  import { itemNote, itemsOf, type Item, type ItemClass } from "../lib/objects";
  import FactList from "./FactList.svelte";
  import ItemSources from "./ItemSources.svelte";

  let { itemClass }: { itemClass: ItemClass } = $props();

  /** The items that share one fixed unidentified look, cheapest first */
  const lookalikes = $derived.by(() => {
    const itemsByLook = new Map<string, Item[]>();
    for (const item of itemsOf(itemClass)) {
      if (!item.look || item.nameKnown || item.shuffleGroup || item.unique) continue;
      itemsByLook.set(item.look, [...(itemsByLook.get(item.look) ?? []), item]);
    }
    return [...itemsByLook.entries()]
      .filter(([, items]) => items.length > 1)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([look, items]) => ({ look, items: items.sort((a, b) => a.cost - b.cost) }));
  });
</script>

<div class="wide">
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Looks like</th><th>Could be</th><th class="num">Base</th><th class="num">Weight</th><th>How to tell</th></tr>
      </thead>
      <tbody>
        {#each lookalikes as { look, items }}
          {#each items as item, index}
            {@const note = itemNote(item)}
            <tr>
              {#if index === 0}<td class="app" rowspan={items.length}>{look}</td>{/if}
              <td class="name">{item.name}</td>
              <td class="num">{item.cost}</td>
              <td class="num">{item.weight}</td>
              <td>
                {#if note}<FactList facts={note.note} />{/if}
                <ItemSources {item} />
              </td>
            </tr>
          {/each}
        {/each}
      </tbody>
    </table>
  </div>
</div>
