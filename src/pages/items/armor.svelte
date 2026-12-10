<script module lang="ts">
  export const title = "Armor";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Shuffled helmets, gloves, cloaks and boots: <a href="#/identify/armor">Identify</a>.</p>
<h2>Armor basics</h2>
<ul>
<li><strong>AC</strong> (armor class)
<ul>
<li>10 without armor in your own form.</li>
<li>Each worn piece lowers it by its base AC plus its enchantment.</li>
<li>Erosion takes away up to the piece's base AC.</li>
<li>Lower AC: monsters' attacks miss more often.</li>
</ul></li>
<li><strong>MC</strong> (magic cancellation, 0 to 3)
<ul>
<li>The highest MC among the armor you wear.</li>
<li>Each point blocks a monster's special melee effect 3 times in 10.</li>
<li>Blocked effects include poison, level drain and teleportation.</li>
<li>The cloak of protection is the only armor with MC 3.</li>
<li>Extrinsic protection adds 1.</li>
<li>An amulet of guarding adds 2 instead.</li>
<li>Maximum 3.</li>
</ul></li>
<li>Layers:
<ul>
<li>A shirt cannot go on over body armor or a cloak.</li>
<li>Body armor cannot go on over a cloak.</li>
</ul></li>
<li><kbd>W</kbd> wears, <kbd>T</kbd> takes off, <kbd>A</kbd> takes off several things.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/uhitm.c mhitm_mgc_atk_negated() · src/do_wear.c canwearobj()</p>

<h2>All armor</h2>
<ItemTable itemClass="armor" sort="slot" />
<p class="src">Armor · include/objects.h #define ARMOR(</p>
