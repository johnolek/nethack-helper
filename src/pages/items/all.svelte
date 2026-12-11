<script module lang="ts">
  export const title = "All items";
</script>

<script lang="ts">
  import AllItems from "../../components/AllItems.svelte";
</script>

<AllItems />

<h2>Weight and carrying capacity</h2>
<ul>
<li>Carrying capacity: 25 × (Strength + Constitution) + 50, maximum 1000.</li>
<li>Levitating: 1000.</li>
<li>Each wounded leg: 100 less, unless you are flying.</li>
<li>Pack heavier than your capacity: Burdened.</li>
<li>Each further half of your capacity is the next level: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>Gold weighs 1 per 100 coins, rounded to the nearest whole number.</li>
</ul>
<p class="src">Encumbrance · src/hack.c weight_cap() · src/hack.c inv_weight() · src/hack.c calc_capacity()</p>
