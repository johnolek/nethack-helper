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
<li>Dropping a scroll on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
</ul>
<h3>Scare monster, when picked up</h3>
<ul>
<li>A <span class="cursed">cursed</span> one turns to dust.</li>
<li>An <span class="uncursed">uncursed</span> one that was picked up before turns to dust.</li>
<li>A <span class="blessed">blessed</span> one becomes <span class="uncursed">uncursed</span>.</li>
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
<tr><td class="num">20</td><td>identify</td><td>Identifies 1 item you carry. An <span class="uncursed">uncursed</span> scroll identifies more than 1 item 16% of the time. A <span class="blessed">blessed</span> scroll does 80% of the time, or every time if your Luck is above 0. Read while confused, it identifies only itself. So does a <span class="cursed">cursed</span> scroll of a type you have not identified.</td></tr>
<tr><td class="num">50</td><td>light</td><td>Lights the area around you. A <span class="cursed">cursed</span> scroll darkens it and puts out the lamps you carry. Read while confused, it creates 3 or 4 tame yellow lights around you, or black lights if the scroll is <span class="cursed">cursed</span>. A <span class="blessed">blessed</span> scroll creates 2 more.</td></tr>
<tr><td class="num">60</td><td>enchant weapon</td><td>Adds 1 to the enchantment of the weapon you are wielding. A weapon above +5 evaporates 67% of the time. A <span class="cursed">cursed</span> scroll takes 1 away.</td></tr>
<tr><td class="num">80</td><td>enchant armor, remove curse</td><td>Enchant armor picks one worn piece: the cloak, else the body armor, else the shirt. A worn helmet, pair of gloves, pair of boots and shield then each take over the pick 25% of the time, checked in that order. <span class="cursed">Cursed</span> enchant armor lowers that piece's enchantment.</td></tr>
<tr><td class="num">100</td><td>confuse monster, destroy armor, fire, food detection, gold detection, magic mapping, scare monster, teleportation</td><td>Destroy armor erodes random worn pieces 1 to 4 times. A fully eroded piece is destroyed. <span class="blessed">Blessed</span> destroy armor asks which piece to destroy when you wear two or more. <span class="cursed">Cursed</span> destroy armor destroys the piece enchant armor would pick. If that piece is <span class="cursed">cursed</span> too, it loses 1 point of enchantment instead and you are stunned. Scare monster makes nearby monsters flee. Teleportation that is <span class="cursed">cursed</span> or read while confused sends you to another level.</td></tr>
<tr><td class="num">200</td><td>amnesia, create monster, earth, taming</td><td>Amnesia makes you forget anywhere from none to all of your spells. It takes back 1 to 5 weapon skill advances. <span class="blessed">Blessed</span> amnesia keeps your spells and takes back 1 to 3 advances. Amnesia does not touch your map.</td></tr>
<tr><td class="num">300</td><td>charging, genocide, punishment, stinking cloud</td><td>Punishment chains a heavy iron ball to you.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/do.c doaltarobj() · src/pickup.c pickup_object() · src/monmove.c onscary() · src/wield.c chwepon() · src/do_wear.c some_armor() · src/read.c seffect_identify() · src/read.c seffect_light() · src/read.c seffect_destroy_armor() · src/read.c forget()</p>

<h2>Other tests</h2>
<ul>
<li>An "unlabeled" scroll is always blank paper.</li>
</ul>
<p class="src">include/objects.h SCROLL("blank paper"</p>
