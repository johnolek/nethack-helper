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

<h2>Read-testing</h2>
<ul>
<li><strong>Base 20:</strong> identify.</li>
<li><strong>Base 50:</strong> light.</li>
<li><strong>Base 60:</strong> enchant weapon.
<ul>
<li>Adds +1 to the wielded weapon.</li>
<li>Weapon above +5: it evaporates 2 times in 3.</li>
<li>Cursed: takes 1 away.</li>
</ul></li>
<li><strong>Base 80:</strong> enchant armor and remove curse.
<ul>
<li>Enchant armor picks one worn piece: the cloak, else the body armor, else the shirt.</li>
<li>A worn helmet, pair of gloves, pair of boots and shield then each take over the pick 1 time in 4, checked in that order.</li>
<li>Cursed enchant armor lowers that piece's enchantment.</li>
</ul></li>
<li><strong>Base 100:</strong> confuse monster, destroy armor, fire, food detection, gold detection, magic mapping, scare monster and teleportation.
<ul>
<li>Destroy armor erodes random worn pieces 1 to 4 times.</li>
<li>A fully eroded piece is destroyed.</li>
<li>Blessed destroy armor, two or more pieces worn: asks which piece to destroy.</li>
<li>Cursed destroy armor destroys the piece enchant armor would pick.</li>
<li>If that piece is cursed too, it loses 1 point of enchantment instead and you are stunned.</li>
<li>Scare monster makes nearby monsters flee.</li>
<li>Teleportation, cursed or read while confused: sends you to another level.</li>
</ul></li>
<li><strong>Base 200:</strong> amnesia, create monster, earth and taming.
<ul>
<li>Amnesia forgets none to all of your known spells.</li>
<li>It takes back 1 to 5 weapon skill advances.</li>
<li>Blessed amnesia keeps your spells and takes back 1 to 3 advances.</li>
<li>Amnesia does not touch your map.</li>
</ul></li>
<li><strong>Base 300:</strong> charging, genocide, punishment and stinking cloud.
<ul>
<li>Punishment chains a heavy iron ball to you.</li>
</ul></li>
<li>Most scrolls do something different when read while confused.</li>
</ul>
<p class="src">src/wield.c chwepon() · src/do_wear.c some_armor() · src/read.c seffect_destroy_armor() · src/read.c forget()</p>

<h2>Other ways to tell</h2>
<ul>
<li>Dropped on an altar: amber flash for blessed, black flash for cursed.</li>
<li>Scare monster, when picked up:
<ul>
<li>Cursed: turns to dust.</li>
<li>Uncursed, picked up before: turns to dust.</li>
<li>Blessed: becomes uncursed.</li>
</ul></li>
<li>Scare monster on the floor keeps most monsters off its square.</li>
<li>"unlabeled" is always blank paper.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/pickup.c pickup_object() · src/monmove.c onscary() · include/objects.h SCROLL("blank paper"</p>
