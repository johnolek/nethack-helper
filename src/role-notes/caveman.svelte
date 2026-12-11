<script module lang="ts">
  export const summary = "Starts with a club, a sling and flint stones.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The +1 club starts wielded, the +2 sling is the alternate weapon and the flint stones are in the quiver.</li>
<li>With the fireassist option on, <kbd>f</kbd> swaps to the sling before it fires. A melee hit with the sling wielded has base damage 1d2.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a dwarvish or gnomish Caveman.</li>
<li>To a lawful human Caveman, gnomes are hostile and about 80% of dwarves are peaceful. To a neutral human, both are hostile.</li>
</ul>
<p class="src">src/u_init.c Cave_man[] · src/u_init.c ini_inv_use_obj() · src/dothrow.c dofire() · src/uhitm.c hmon_hitmon_weapon_ranged() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Missiles</h2>
<ul>
<li>Firing or throwing from a stack sends a volley.</li>
<li>The size of a volley is a roll from 1 up to a maximum.</li>
<li>Skill raises the maximum.</li>
<li>A Caveman's volley maximum with sling ammunition and with spears is 1 higher.</li>
</ul>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c multishot_class_bonus()</p>

<h2>Food</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Eating</th><th>Caveman, or orc of any role</th><th>Everyone else</th></tr></thead>
<tbody>
<tr><td>Own race</td><td>No penalty</td><td>Aggravate monster, lose 2 to 5 Luck (<span class="msg">You cannibal! You will regret this!</span>)</td></tr>
<tr><td>Dog or cat</td><td>No penalty</td><td>Aggravate monster</td></tr>
<tr><td>Tripe ration</td><td>No vomiting</td><td>Vomit 50% of the time</td></tr>
</tbody>
</table>
</div>
<p class="src">src/eat.c maybe_cannibal() · src/eat.c cprefx() · src/eat.c fprefx()</p>
