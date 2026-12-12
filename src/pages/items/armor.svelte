<script module lang="ts">
  export const title = "Armor";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Every piece of armor</h2>
<ItemTable itemClass="armor" sort="slot" />
<p class="src">Armor · include/objects.h #define ARMOR(</p>

<h2>Armor basics</h2>
<ul>
<li><kbd>W</kbd> wears, <kbd>T</kbd> takes off, <kbd>A</kbd> takes off several things.</li>
</ul>
<h3>AC (armor class)</h3>
<ul>
<li>AC is 10 without armor in your own form.</li>
<li>Each worn piece lowers it by its base AC plus its enchantment.</li>
<li>Erosion takes away up to the piece's base AC.</li>
<li>The lower your AC, the more often monsters' attacks miss.</li>
</ul>
<h3>MC (magic cancellation, 0 to 3)</h3>
<ul>
<li>Your MC is the highest MC among the armor you wear.</li>
<li>Each point blocks a monster's special melee effect 30% of the time.</li>
<li>Blocked effects include poison, level drain and teleportation.</li>
<li>The cloak of protection is the only armor with MC 3.</li>
<li>Protection from an item you wear, such as a ring of protection, adds 1.</li>
<li>An amulet of guarding adds 2 instead.</li>
<li>The maximum is 3.</li>
</ul>
<h3>Layers</h3>
<ul>
<li>A shirt cannot go on over body armor or a cloak.</li>
<li>Body armor cannot go on over a cloak.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/uhitm.c mhitm_mgc_atk_negated() · src/do_wear.c canwearobj()</p>
