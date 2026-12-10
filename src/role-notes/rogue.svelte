<script module lang="ts">
  export const summary = "Starts with stealth, a stack of daggers, a lock pick and no gold.";
</script>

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
<li>Lock pick, percent of turns that open the lock:
<ul>
<li>Door, Rogue: 3 × Dexterity + 30.</li>
<li>Door, other roles: 3 × Dexterity.</li>
<li>Box, Rogue: 4 × Dexterity + 25.</li>
<li>Box, other roles: 4 × Dexterity.</li>
</ul></li>
<li>Credit cards get a bonus of 20.</li>
<li>Rogues have better odds of disarming traps and trapped boxes and doors.</li>
<li>Robbing a shop does not change a Rogue's alignment record.</li>
</ul>
<p class="src">src/lock.c pick_lock() · src/trap.c untrap_prob() · src/trap.c disarm_box() · src/shk.c rob_shop()</p>
