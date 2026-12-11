<script module lang="ts">
  export const title = "Scrolls";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling unknown scrolls apart is covered under <a href="#/identify/scroll">Identify: Scrolls</a>.</p>
<h2>Every scroll</h2>
<ul>
<li>"How common": share of randomly generated scrolls.</li>
<li>Marker ink: base cost to write one with a magic marker.</li>
<li>Charges used: random, from half the base cost up to one less than it.</li>
</ul>
<ItemTable itemClass="scroll" />
<p class="src">Magic marker · src/write.c cost() · src/write.c dowrite() · include/objects.h #define SCROLL(</p>
