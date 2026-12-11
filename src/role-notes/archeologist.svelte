<script module lang="ts">
  export const summary = "Starts with a pick-axe, a tinning kit and a touchstone.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The +2 bullwhip starts wielded and has base damage 1d2.</li>
<li>The pick-axe starts as the alternate weapon and has base damage 1d6.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a dwarvish or gnomish Archeologist.</li>
<li>To a lawful human Archeologist, gnomes are hostile and about 4 dwarves in 5 are peaceful. To a neutral human, both are hostile.</li>
</ul>
<p class="src">src/u_init.c Archeologist[] · src/u_init.c ini_inv_use_obj() · include/objects.h WEAPON("bullwhip" · include/objects.h WEPTOOL("pick-axe" · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Digging</h2>
<ul>
<li>Pick-axe applied sideways: digs through rock and most walls.</li>
<li>Applied downward (<kbd>&gt;</kbd>): digs a hole through the floor to the level below.</li>
<li>A shopkeeper blocks the door while you carry a pick-axe (<span class="msg">Will you please leave your pick-axe outside?</span>).</li>
</ul>
<h3>Cannot be dug through</h3>
<ul>
<li>The bottom level of each dungeon branch.</li>
<li>Levels with a hard floor, including the Sokoban entry level and every quest home level.</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · dat/soko4-1.lua hardfloor · dat/Arc-strt.lua hardfloor · src/shk.c u_entered_shop()</p>

<h2>Identifying finds</h2>
<ul>
<li>Picking up an unidentified scroll identifies it (<span class="msg">You decipher the label on …</span>).
<ul>
<li>Not while blind.</li>
<li>Not unlabeled scrolls.</li>
</ul></li>
<li>Rubbing a gem on a touchstone identifies the gem.
<ul>
<li>Archeologist: uncursed or blessed touchstone.</li>
<li>Gnome of any role: uncursed or blessed.</li>
<li>Other roles: blessed.</li>
</ul></li>
<li>Putting on a fedora adds 1 to an Archeologist's Luck.</li>
<li>While it is worn, Luck drifts back to 1 instead of 0.</li>
</ul>
<p class="src">src/invent.c addinv_core2() · src/apply.c use_stone() · src/do_wear.c Helmet_on()</p>

<h2>Graves and statues</h2>
<ul>
<li>Digging up a grave gives <span class="msg">You feel like a despicable grave-robber!</span>
<ul>
<li>Lawful Archeologist: loses 3 alignment points.</li>
<li>Neutral: loses none.</li>
</ul></li>
<li>Archeologists see some statues named as historic.</li>
<li>Breaking one costs 1 alignment point (<span class="msg">You feel guilty about damaging such a historic statue.</span>).</li>
</ul>
<p class="src">src/dig.c dig_up_grave() · src/zap.c break_statue()</p>
