<script lang="ts">
  // An item's tile beside its name
  import Tile from "./Tile.svelte";

  interface Props {
    tile: number;
    /** The tile's size in pixels */
    size: number;
    name: string;
    /** Where the name links to, when it is a link */
    href?: string;
  }

  let { tile, size, name, href }: Props = $props();
</script>

<span class="itemname"><Tile {tile} {size} />{#if href}<a {href}>{name}</a>{:else}{name}{/if}</span>

<style>
  .itemname { display: inline-flex; align-items: center; gap: 0.5rem; }
  .itemname :global(.tile) { background-color: #000; }
  :global(td) .itemname { vertical-align: middle; }
</style>
