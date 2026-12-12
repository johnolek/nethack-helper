<script module lang="ts">
  export const title = "Scrolls";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Every scroll</h2>
<ItemTable itemClass="scroll" />
<ul>
<li>"How common" is the share of randomly generated scrolls.</li>
<li>Marker ink is the base cost to write the scroll with a magic marker.</li>
<li>Writing uses a random number of charges, from half the base cost up to one less than it.</li>
<li>A scroll that does nothing stays unidentified.</li>
</ul>
<p class="src">Magic marker · src/write.c cost() · src/write.c dowrite() · src/potion.c strange_feeling() · include/objects.h #define SCROLL(</p>
