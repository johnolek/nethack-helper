<script module lang="ts">
  export const title = "All items";
</script>

<script lang="ts">
  import AllItems from "../../components/AllItems.svelte";
</script>

<AllItems />

<h2>Weight and carrying capacity</h2>
<ul>
<li>Carrying capacity is 25 × (Strength + Constitution) + 50, up to 1000.</li>
<li>While you levitate it is 1000.</li>
<li>Each wounded leg takes 100 off unless you are flying.</li>
<li>A pack heavier than your capacity makes you Burdened.</li>
<li>Each further half of your capacity is the next level: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>Gold weighs 1 per 100 coins, rounded to the nearest whole number.</li>
</ul>
<p class="src">Encumbrance · src/hack.c weight_cap() · src/hack.c inv_weight() · src/hack.c calc_capacity()</p>
