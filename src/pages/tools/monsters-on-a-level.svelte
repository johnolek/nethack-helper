<script module lang="ts">
  export const title = "Monsters on a level";
</script>

<script lang="ts">
  import AppearsHere from "../../components/AppearsHere.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="d" color="red">
<AppearsHere />

<ul>
<li>This page&rsquo;s table lists every monster the game can pick when it creates one of no set kind, with the chance of each pick.</li>
<li>The game picks this way for the monsters a level starts with and for the ones that arrive while you play.</li>
<li>A monster can be picked when its difficulty is between dungeon level &divide; 6 and (dungeon level + your experience level) &divide; 2, both rounded down.</li>
<li>Its chance is its frequency, the pips on its card, out of the total for every monster that can be picked.</li>
<li>Gehennom leaves out lawful monsters and adds 3 to the frequency of each fire-resistant one.</li>
</ul>
<p class="src">src/makemon.c rndmonst_adj() · src/makemon.c uncommon() · src/makemon.c temperature_shift() · src/mklev.c fill_ordinary_room() · src/allmain.c maybe_generate_rnd_mon()</p>
</GuidePage>
