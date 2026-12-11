<script module lang="ts">
  export const title = "Identify: Potions";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
</script>

<p class="lead">Potion colors are shuffled every game. Water is always "clear".</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="potion" />
<p class="src">include/objects.h POTION("gain ability" · src/o_init.c obj_shuffle_range()</p>

<h2>Before you use it</h2>
<ul>
<li>Dropping a potion on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
</ul>
<h3>Drinking an unknown potion</h3>
<ul>
<li>The times in the table are for <span class="uncursed">uncursed</span> potions.</li>
<li>A <span class="blessed">blessed</span> potion of sleeping or paralysis lasts 12 turns less. A <span class="cursed">cursed</span> one lasts 12 turns more.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Base</th><th>Potions</th><th>What drinking does</th></tr></thead>
<tbody>
<tr><td class="num">20</td><td>healing</td><td>Healing restores HP.</td></tr>
<tr><td class="num">50</td><td>booze, fruit juice, see invisible, sickness</td><td>Fruit juice and see invisible give <span class="msg">This tastes like</span> your fruit. Booze confuses you unless it is <span class="blessed">blessed</span>. Sickness takes 3 to 6 points off a random attribute and 1 to 10 HP. With poison resistance it takes 1 point and 1 or 2 HP.</td></tr>
<tr><td class="num">100</td><td>confusion, extra healing, hallucination, restore ability, sleeping</td><td>Confusion lasts 16 to 22 turns. Hallucination lasts 600 to 799 turns. Sleeping puts you to sleep for 25 to 34 turns. Sleep resistance or free action prevents it.</td></tr>
<tr><td class="num">150</td><td>blindness, gain energy, invisibility, monster detection, object detection</td><td>Blindness lasts 250 to 449 turns.</td></tr>
<tr><td class="num">200</td><td>enlightenment, full healing, levitation, polymorph, speed</td><td>Levitation lasts 10 to 149 turns. You cannot come down before it ends. <span class="cursed">Cursed</span> levitation bumps your head on the ceiling. Polymorph turns you into a random monster. A form too big or too small for your armor breaks it or makes it fall off.</td></tr>
<tr><td class="num">250</td><td>acid, oil</td><td>Acid deals 1d8 damage unless you resist acid. It cures stoning. Unlit oil does nothing.</td></tr>
<tr><td class="num">300</td><td>gain ability, gain level, paralysis</td><td>Paralysis freezes you for 25 to 34 turns unless you have free action. <span class="cursed">Cursed</span> gain level sends you up through the ceiling to the level above.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/do.c doaltarobj() · src/potion.c peffect_sickness() · src/potion.c peffect_sleeping() · src/potion.c peffect_levitation() · src/polyself.c break_armor()</p>

<h2>Other tests</h2>
<h3>Clear potions</h3>
<ul>
<li>A <span class="blessed">blessed</span> clear potion is holy water.</li>
<li>A <span class="cursed">cursed</span> clear potion is unholy water.</li>
<li>Dipping into holy, unholy and <span class="uncursed">uncursed</span> water is covered under <a href="#/items/potion/dipping-into-water">Dipping into water</a>.</li>
</ul>
<h3>Oil</h3>
<ul>
<li>Applying an unknown potion lights it if it is oil.</li>
<li>Any other potion gives <span class="msg">Sorry, I don't know how to use that.</span></li>
</ul>
<h3>Monsters</h3>
<ul>
<li>Healing, extra healing, full healing, polymorph and gain level are identified when you see a monster drink one.</li>
<li>When a monster drinks a <span class="cursed">cursed</span> potion of gain level, the game only asks you to name the potion.</li>
<li>Invisibility is identified when you see the monster turn invisible.</li>
<li>Speed is identified when you see the monster speed up.</li>
</ul>
<p class="src">include/objects.h POTION("water" · src/apply.c apply_ok() · src/muse.c use_defensive() · src/muse.c use_misc()</p>
