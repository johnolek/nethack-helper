<script module lang="ts">
  export const summary = "Starts with stealth, a stack of daggers, a lock pick and no gold.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The short sword starts wielded and the daggers are the alternate weapon. Nothing starts in the quiver.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are hostile to a human or orcish Rogue.</li>
</ul>
<p class="src">src/u_init.c Rogue[] · src/u_init.c ini_inv_use_obj() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Daggers and backstabs</h2>
<ul>
<li>A Rogue's volley maximum with thrown daggers is 1 higher.</li>
<li>A melee weapon hit on a fleeing or helpless monster you can see adds 1d(experience level) damage (<span class="msg">You strike … from behind!</span>).
<ul>
<li>Exempt: blobs, floating eyes and spheres, fungi, and amorphous, noncorporeal or whirling monsters.</li>
</ul></li>
</ul>
<p class="src">src/dothrow.c multishot_class_bonus() · src/uhitm.c backstabbable() · src/uhitm.c hmon_hitmon_weapon_melee()</p>

<h2>Locks, traps and shops</h2>
<ul>
<li>Robbing a shop does not change a Rogue's alignment record.</li>
</ul>
<h3>Disarming traps</h3>
<ul>
<li>Disarming a trap on the floor other than a web succeeds 1 time in 3 for most roles.</li>
<li>A Rogue first rolls a number from 0 to 59. A number below your experience level makes the chance 1 in 2.</li>
<li>A trapped box is disarmed when a roll from 1 to 75 + half the level's difficulty is no higher than Dexterity + experience level.</li>
<li>A Rogue's Dexterity + experience level counts double in that roll.</li>
<li>A trapped door uses the same roll against 15 + experience level, or 15 + 3 × experience level for a Rogue.</li>
</ul>
<h3>Chance each turn that a lock pick opens the lock</h3>
<ul>
<li>Door, Rogue: (3 × Dexterity + 30)%.</li>
<li>Door, other roles: (3 × Dexterity)%.</li>
<li>Box, Rogue: (4 × Dexterity + 25)%.</li>
<li>Box, other roles: (4 × Dexterity)%.</li>
<li>A credit card in place of the lock pick: (2 × Dexterity)% on a door and (Dexterity)% on a box, plus 20 for a Rogue.</li>
</ul>
<p class="src">src/lock.c pick_lock() · src/lock.c picklock() · src/trap.c untrap_prob() · src/trap.c disarm_box() · src/trap.c untrap() · src/shk.c rob_shop()</p>
