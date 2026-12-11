<script module lang="ts">
  export const title = "Weapons";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Every weapon</h2>
<ItemTable itemClass="weapon" sort="skill" />
<p class="src">Weapon · include/objects.h #define WEAPON(</p>
