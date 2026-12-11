<script module lang="ts">
  export const title = "Rings";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling unknown rings apart is covered under <a href="#/identify/ring">Identify: Rings</a>.</p>
<h2>Every ring</h2>
<ItemTable itemClass="ring" />
<p class="src">Ring · include/objects.h #define RING(</p>

<h2>Shock damage</h2>
<ul>
<li>Shock damage, such as a lightning bolt or an electric attack, can reach the rings you carry.</li>
<li>Ring with a +/− number: charged as if by an uncursed scroll of charging 2 times in 3.</li>
<li>Otherwise the ring turns to dust 1 time in 3.</li>
<li>A ring of shock resistance is never affected.</li>
<li>A worn ring under gloves that are not metal is never affected.</li>
<li>Wearing or wielding an item that gives shock resistance protects your inventory 99 times in 100.</li>
</ul>
<p class="src">src/zap.c maybe_destroy_item() · src/zap.c u_adtyp_resistance_obj()</p>

<h2>Nutrition</h2>
<ul>
<li>Each worn ring uses 1 every 20 turns on average.</li>
<li>A +0 ring uses none, except a +0 ring of protection that is your only protection.</li>
<li>Hunger, regeneration and conflict use 1 more every 2 turns on average.</li>
</ul>
<p class="src">src/eat.c gethungry()</p>
