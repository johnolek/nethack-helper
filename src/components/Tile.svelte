<script lang="ts">
  import { SHEET_COLUMNS, sheetColumn, sheetRow } from "../lib/tiles";

  interface Props {
    /** The tile's index in the sheet */
    tile: number;
    /** Width and height in pixels */
    size: number;
    /** What the tile shows, when nothing next to it says so */
    label?: string;
  }

  let { tile, size, label }: Props = $props();

  const column = $derived(sheetColumn(tile));
  const row = $derived(sheetRow(tile));
</script>

<span
  class="tile"
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
  style="width:{size}px;height:{size}px;background-size:{SHEET_COLUMNS * size}px auto;background-position:-{column * size}px -{row * size}px"
></span>

<style>
  .tile { display: inline-block; flex: none; background-color: #000; background-image: url("../assets/tiles64.png"); background-repeat: no-repeat; vertical-align: middle; }
</style>
