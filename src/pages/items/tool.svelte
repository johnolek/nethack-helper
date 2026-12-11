<script module lang="ts">
  export const title = "Tools";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling lookalike tools apart is covered under <a href="#/identify/tool">Identify: Tools</a>.</p>
<h2>Every tool</h2>
<ItemTable itemClass="tool" sort="name" />
<p class="src">Tool · include/objects.h #define TOOL(</p>
