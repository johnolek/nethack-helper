<script module lang="ts">
  export const summary = "Starts with a pick-axe, a tinning kit and a touchstone.";
</script>

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<h2>Digging</h2>
<ul>
<li>Pick-axe applied sideways: digs through rock and most walls.</li>
<li>Applied downward (<kbd>&gt;</kbd>): digs a hole through the floor to the level below.</li>
<li>Cannot be dug through:
<ul>
<li>The bottom level of each dungeon branch.</li>
<li>Levels with a hard floor, including the Sokoban entry level and every quest home level.</li>
</ul></li>
<li>A shopkeeper blocks the door while you carry a pick-axe (<span class="msg">Will you please leave your pick-axe outside?</span>).</li>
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

<GnomishCharacters />
