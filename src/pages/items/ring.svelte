<script module lang="ts">
  export const title = "Rings";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling unknown rings apart, with the sink test: <a href="#/identify/ring">Identify</a>.</p>
<h2>Every ring</h2>
<ItemTable itemClass="ring" />
<p class="src">Ring · include/objects.h #define RING(</p>
