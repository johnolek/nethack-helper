<script module lang="ts">
  export const title = "Identify: Scrolls";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
</script>

<p class="lead">Scroll labels such as ZELGO MER are shuffled every game.</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="scroll" />
<p class="src">include/objects.h SCROLL("enchant armor" · src/o_init.c obj_shuffle_range()</p>

<h2>Before you use it</h2>
<ul>
<li>Dropped on an altar: amber flash for blessed, black flash for cursed.</li>
</ul>
<h3>Scare monster, when picked up</h3>
<ul>
<li>Cursed: turns to dust.</li>
<li>Uncursed, picked up before: turns to dust.</li>
<li>Blessed: becomes uncursed.</li>
<li>Scare monster on the floor keeps most monsters off its square.</li>
</ul>
<h3>Reading an unknown scroll</h3>
<ul>
<li>Most scrolls do something different when read while confused.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Base</th><th>Scrolls</th><th>What reading does</th></tr></thead>
<tbody>
<tr><td class="num">20</td><td>identify</td><td></td></tr>
<tr><td class="num">50</td><td>light</td><td></td></tr>
<tr><td class="num">60</td><td>enchant weapon</td><td>Adds +1 to the wielded weapon. Weapon above +5: it evaporates 2 times in 3. Cursed: takes 1 away.</td></tr>
<tr><td class="num">80</td><td>enchant armor, remove curse</td><td>Enchant armor picks one worn piece: the cloak, else the body armor, else the shirt. A worn helmet, pair of gloves, pair of boots and shield then each take over the pick 1 time in 4, checked in that order. Cursed enchant armor lowers that piece's enchantment.</td></tr>
<tr><td class="num">100</td><td>confuse monster, destroy armor, fire, food detection, gold detection, magic mapping, scare monster, teleportation</td><td>Destroy armor erodes random worn pieces 1 to 4 times. A fully eroded piece is destroyed. Blessed destroy armor, two or more pieces worn: asks which piece to destroy. Cursed destroy armor destroys the piece enchant armor would pick. If that piece is cursed too, it loses 1 point of enchantment instead and you are stunned. Scare monster makes nearby monsters flee. Teleportation, cursed or read while confused: sends you to another level.</td></tr>
<tr><td class="num">200</td><td>amnesia, create monster, earth, taming</td><td>Amnesia forgets none to all of your known spells. It takes back 1 to 5 weapon skill advances. Blessed amnesia keeps your spells and takes back 1 to 3 advances. Amnesia does not touch your map.</td></tr>
<tr><td class="num">300</td><td>charging, genocide, punishment, stinking cloud</td><td>Punishment chains a heavy iron ball to you.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/do.c doaltarobj() · src/pickup.c pickup_object() · src/monmove.c onscary() · src/wield.c chwepon() · src/do_wear.c some_armor() · src/read.c seffect_destroy_armor() · src/read.c forget()</p>

<h2>Other tests</h2>
<ul>
<li>"unlabeled" is always blank paper.</li>
</ul>
<p class="src">include/objects.h SCROLL("blank paper"</p>
