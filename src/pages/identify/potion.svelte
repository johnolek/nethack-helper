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

<h2>Drinking an unknown potion</h2>
<ul>
<li>Times are for uncursed potions.</li>
<li>Sleeping and paralysis: blessed takes 12 turns off, cursed adds 12.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Base</th><th>Potions</th><th>What drinking does</th></tr></thead>
<tbody>
<tr><td class="num">20</td><td>healing</td><td>Restores HP.</td></tr>
<tr><td class="num">50</td><td>booze, fruit juice, see invisible, sickness</td><td>Fruit juice and see invisible: <span class="msg">This tastes like</span> your fruit. Booze: confusion unless blessed. Sickness: 3 to 6 points off a random attribute and 1 to 10 HP. With poison resistance: 1 point and 1 or 2 HP.</td></tr>
<tr><td class="num">100</td><td>confusion, extra healing, hallucination, restore ability, sleeping</td><td>Confusion: 16 to 22 turns. Hallucination: 600 to 799 turns. Sleeping: asleep 25 to 34 turns. Sleep resistance or free action prevents it.</td></tr>
<tr><td class="num">150</td><td>blindness, gain energy, invisibility, monster detection, object detection</td><td>Blindness: 250 to 449 turns.</td></tr>
<tr><td class="num">200</td><td>enlightenment, full healing, levitation, polymorph, speed</td><td>Levitation: 10 to 149 turns. You cannot come down before it ends. Cursed levitation bumps your head on the ceiling. Polymorph: you become a random monster. A form too big or too small for your armor breaks it or makes it fall off.</td></tr>
<tr><td class="num">250</td><td>acid, oil</td><td>Acid: 1d8 damage unless you resist acid. Cures stoning. Unlit oil: nothing.</td></tr>
<tr><td class="num">300</td><td>gain ability, gain level, paralysis</td><td>Paralysis: frozen 25 to 34 turns unless you have free action. Cursed gain level: up through the ceiling to the level above.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/potion.c peffect_sickness() · src/potion.c peffect_sleeping() · src/potion.c peffect_levitation() · src/polyself.c break_armor()</p>

<h2>Other ways to tell</h2>
<ul>
<li><strong>Altar:</strong> amber flash for a blessed potion, black flash for a cursed one.</li>
<li><strong>Clear potions</strong> are water.
<ul>
<li>Blessed: holy water.</li>
<li>Cursed: unholy water.</li>
</ul></li>
<li><strong>Dipping into uncursed water</strong> dilutes a potion.
<ul>
<li>Dipping a diluted potion turns it into uncursed water.</li>
<li>A potion of acid is destroyed.</li>
</ul></li>
<li><strong>Holy water:</strong>
<ul>
<li>A successful prayer on an altar of your own alignment turns the potions of water on that altar into holy water.</li>
<li>Dipping a cursed item into holy water uncurses it.</li>
<li>Dipping an uncursed item blesses it.</li>
</ul></li>
<li><strong>Oil:</strong>
<ul>
<li>Applying an unknown potion lights it if it is oil.</li>
<li>Any other potion: <span class="msg">Sorry, I don't know how to use that.</span></li>
</ul></li>
<li><strong>Monsters:</strong>
<ul>
<li>Healing, extra healing, full healing, polymorph and gain level are identified when you see a monster drink one.</li>
<li>Cursed gain level: the game only asks you to name the potion.</li>
<li>Invisibility is identified when you see the monster turn invisible.</li>
<li>Speed is identified when you see the monster speed up.</li>
</ul></li>
</ul>
<p class="src">src/do.c doaltarobj() · src/potion.c H2Opotion_dip() · src/pray.c water_prayer() · src/apply.c apply_ok() · src/muse.c use_defensive() · src/muse.c use_misc()</p>
