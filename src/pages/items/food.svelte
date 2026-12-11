<script module lang="ts">
  export const title = "Food";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p>Corpses are on each <a href="#/monsters">monster</a>'s page.</p>

<h2>Every food item</h2>
<ItemTable itemClass="food" sort="nutrition" descending />
<p class="src">Food · include/objects.h #define FOOD(</p>
