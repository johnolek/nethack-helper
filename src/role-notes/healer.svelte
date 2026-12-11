<script module lang="ts">
  export const summary = "Starts with healing spells, a stethoscope, a wand of sleep and over 1000 gold.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The scalpel starts wielded and has base damage 1d3.</li>
<li>The wand of sleep fires a ray that bounces off walls.</li>
<li>A ray that hits you puts you to sleep for 6d25 turns unless you resist sleep.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a gnomish Healer and hostile to a human one.</li>
</ul>
<p class="src">src/u_init.c Healer[] · src/u_init.c ini_inv_use_obj() · include/objects.h WEAPON("scalpel" · src/zap.c weffects() · src/zap.c dobuzz() · src/zap.c zhitu() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Healing others</h2>
<ul>
<li>The healing spells can be cast at a monster.</li>
<li>Healing a pet gives a Healer experience points equal to the hit points restored.</li>
<li>Healing a pet or a peaceful monster adds 1 to a Healer's alignment record.</li>
</ul>
<p class="src">src/zap.c bhitm()</p>

<h2>Medicine</h2>
<ul>
<li>Applying a stethoscope to a monster shows its level, hit points and Armor Class.</li>
<li>The first use in each of your moves takes no time.</li>
<li>A Healer's stethoscope also tells a corpse that will revive (<span class="msg">mostly dead</span>) and a statue that is a trap.</li>
<li>A potion of sickness does a Healer no harm (<span class="msg">Fortunately, you have been immunized.</span>).</li>
<li>A Healer's melee hits with a knife or scalpel do 1 more damage for every 6 monsters of that kind that have died this game, up to 3.</li>
</ul>
<p class="src">src/apply.c use_stethoscope() · src/potion.c peffect_sickness() · src/uhitm.c hmon_hitmon_weapon_melee()</p>
