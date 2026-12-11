<script module lang="ts">
  export const title = "Amulets";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">How each amulet shows itself when worn is covered under <a href="#/identify/amulet">Identify: Amulets</a>.</p>
<h2>Every amulet</h2>
<ItemTable itemClass="amulet" sort="probability" />
<p class="src">Amulet · include/objects.h #define AMULET(</p>
