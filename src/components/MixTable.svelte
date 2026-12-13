<script lang="ts">
  import { itemHref, type Item } from "../lib/objects";
  import { percentOf } from "../lib/text";
  import type { Mix } from "../lib/potion-mixing";

  let { mixes }: { mixes: Mix[] } = $props();
</script>

{#snippet itemName(item: Item)}
  <a href={itemHref(item)}>{item.name}</a>
{/snippet}

<div class="table-wrap">
  <table style="max-width:40rem">
    <thead>
      <tr><th>Dip</th><th>Into</th><th>Makes</th></tr>
    </thead>
    <tbody>
      {#each mixes as mix}
        <tr>
          <td>{@render itemName(mix.dipped)}</td>
          <td>{@render itemName(mix.into)}</td>
          <td
            >{@render itemName(mix.result)}{#if mix.chanceInThree}
              <small>{percentOf(mix.chanceInThree, 3)}</small>{/if}</td
          >
        </tr>
      {/each}
    </tbody>
  </table>
</div>
