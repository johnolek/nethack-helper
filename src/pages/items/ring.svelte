<script module lang="ts">
  export const title = "Rings";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Every ring</h2>
<ItemTable itemClass="ring" />
<p class="src">Ring · include/objects.h #define RING(</p>

<h2>Shock damage</h2>
<ul>
<li>Shock damage, such as a lightning bolt or an electric attack, can reach the rings you carry.</li>
<li>A ring with a +/− number is charged 67% of the time, as an <span class="uncursed">uncursed</span> scroll of charging would charge it.</li>
<li>Any ring that is not charged that way turns to dust 33% of the time.</li>
<li>A ring of shock resistance is never affected.</li>
<li>A worn ring under gloves that are not metal is never affected.</li>
<li>Wearing or wielding an item that gives shock resistance protects your inventory 99% of the time.</li>
</ul>
<p class="src">src/zap.c maybe_destroy_item() · src/zap.c u_adtyp_resistance_obj()</p>

<h2>Nutrition</h2>
<ul>
<li>Each worn ring uses 1 every 20 turns on average.</li>
<li>A +0 ring uses none, except a +0 ring of protection that is your only protection.</li>
<li>Hunger, regeneration and conflict use 1 more every 2 turns on average.</li>
</ul>
<p class="src">src/eat.c gethungry()</p>
