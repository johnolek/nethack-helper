<script module lang="ts">
  export const summary = "Starts with cold resistance, a spear and a small shield.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a dwarvish Valkyrie.</li>
<li>To a lawful human Valkyrie, gnomes are hostile and about 80% of dwarves are peaceful. To a neutral human, both are hostile.</li>
</ul>
<p class="src">src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Mjollnir</h2>
<ul>
<li>Mjollnir is an artifact war hammer.</li>
<li>It has to be wielded to be thrown.</li>
<li>Throwing it takes Strength 25.</li>
<li>Thrown by a Valkyrie, it flies back 99% of the time.</li>
<li>It then lands in your hand 99% of the time.</li>
<li>It does not land in your hand if you are blind, confused, stunned, hallucinating or fumbling.</li>
</ul>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c throwit() · Mjollnir</p>
