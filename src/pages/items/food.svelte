<script module lang="ts">
  export const title = "Food";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Corpses are on each monster's page.</p>

<h2>Every food item</h2>
<ItemTable itemClass="food" sort="nutrition" descending />
<p class="src">Food · include/objects.h #define FOOD(</p>
