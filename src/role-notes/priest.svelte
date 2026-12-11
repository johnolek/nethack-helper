<script module lang="ts">
  export const summary = "Sees whether every item is blessed, uncursed or cursed.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>In the Gnomish Mines outside Minetown, gnomes are hostile to a human or elven Priest.</li>
<li>About 80% of dwarves are peaceful to a lawful Priest. Every dwarf is hostile to a neutral or chaotic one.</li>
</ul>
<p class="src">src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Abilities</h2>
<ul>
<li>A Priest sees whether every item is <span class="blessed">blessed</span>, uncursed or <span class="cursed">cursed</span>.</li>
<li>Potions of water start identified.</li>
<li>Holy and unholy water show by name.</li>
<li>Priests can <code>#turn</code> undead.</li>
</ul>
<p class="src">src/objnam.c xname_flags() · src/u_init.c u_init_role() · src/pray.c doturn()</p>
