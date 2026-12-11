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
<li>To a lawful human Archeologist, gnomes are hostile and about 80% of dwarves are peaceful. To a neutral human, both are hostile.</li>
</ul>
<p class="src">src/u_init.c Archeologist[] · src/u_init.c ini_inv_use_obj() · include/objects.h WEAPON("bullwhip" · include/objects.h WEPTOOL("pick-axe" · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Digging</h2>
<ul>
<li>A pick-axe applied sideways digs through rock and most walls.</li>
<li>Applied downward (<kbd>&gt;</kbd>), it digs a hole through the floor to the level below.</li>
<li>A shopkeeper blocks the door while you carry a pick-axe (<span class="msg">Will you please leave your pick-axe outside?</span>).</li>
</ul>
<h3>Cannot be dug through</h3>
<ul>
<li>The floor of the bottom level of each dungeon branch cannot be dug through.</li>
<li>A hard floor cannot be dug through. The Sokoban entry level and every quest home level have one.</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · dat/soko4-1.lua hardfloor · dat/Arc-strt.lua hardfloor · src/shk.c u_entered_shop()</p>

<h2>Identifying finds</h2>
<ul>
<li>Picking up an unidentified scroll identifies it (<span class="msg">You decipher the label on …</span>).</li>
<li>That does not happen while you are blind.</li>
<li>An unlabeled scroll is not identified that way.</li>
<li>Rubbing a gem on a touchstone identifies the gem.</li>
<li>An Archeologist or a gnome of any role needs a touchstone that is not cursed.</li>
<li>Anyone else needs a <span class="blessed">blessed</span> one.</li>
<li>Putting on a fedora adds 1 to an Archeologist's Luck.</li>
<li>While it is worn, Luck drifts back to 1 instead of 0.</li>
</ul>
<p class="src">src/invent.c addinv_core2() · src/apply.c use_stone() · src/do_wear.c Helmet_on()</p>

<h2>Graves and statues</h2>
<ul>
<li>Digging up a grave gives <span class="msg">You feel like a despicable grave-robber!</span></li>
<li>A lawful Archeologist loses 3 alignment points for it.</li>
<li>A neutral Archeologist loses none.</li>
<li>Archeologists see some statues named as historic.</li>
<li>Breaking one costs 1 alignment point (<span class="msg">You feel guilty about damaging such a historic statue.</span>).</li>
</ul>
<p class="src">src/dig.c dig_up_grave() · src/zap.c break_statue()</p>
