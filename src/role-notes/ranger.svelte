<script module lang="ts">
  export const summary = "Starts with a bow, 80 to 98 arrows and a cloak of displacement.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The dagger starts wielded, the bow or crossbow is the alternate weapon and the +2 arrows or bolts are in the quiver.</li>
<li>With the fireassist option on, <kbd>f</kbd> swaps to the bow or crossbow before it fires.</li>
<li>An arrow thrown with no bow wielded takes −4 to hit and has base damage 1d2. A melee hit with the bow wielded has the same base damage.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a gnomish Ranger and hostile to a human, elven or orcish one.</li>
</ul>
<p class="src">src/u_init.c Ranger[] · src/u_init.c ini_inv_use_obj() · src/dothrow.c dofire() · src/uhitm.c hmon_hitmon_weapon_ranged() · src/dothrow.c thitmonst() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Missiles</h2>
<ul>
<li>Firing or throwing from a stack sends a volley.</li>
<li>Volley size: rolled from 1 up to a maximum.</li>
<li>Skill raises the maximum.</li>
<li>A Ranger's volley maximum with every missile except daggers is 1 higher.</li>
</ul>
<h3>Races whose volley maximum is 1 higher</h3>
<ul>
<li>Elves: elven arrows from an elven bow.</li>
<li>Orcs: orcish arrows from an orcish bow.</li>
<li>Gnomes: crossbow bolts.</li>
</ul>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c multishot_class_bonus()</p>

<h2>Racial kit</h2>
<ul>
<li>Elven Ranger: elven bow, elven arrows, elven dagger, lembas wafers.</li>
<li>Elven Ranger: an elven cloak replaces the cloak of displacement.</li>
<li>Orcish Ranger: orcish bow, orcish arrows, orcish dagger, tripe rations.</li>
<li>Gnomish Ranger: crossbow, crossbow bolts.</li>
</ul>
<p class="src">src/u_init.c inv_subs[]</p>

<h2>Trees</h2>
<p>Cutting down a tree costs a Ranger or an elf of any role 1 alignment point.</p>
<p class="src">src/dig.c dig()</p>
