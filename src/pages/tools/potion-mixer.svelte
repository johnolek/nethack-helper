<script module lang="ts">
  export const title = "Potion mixer";
</script>

<script lang="ts">
  import PotionMixer from "../../components/PotionMixer.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="!" color="blue">
<PotionMixer />

<h2>Mixing potions</h2>
<ul>
<li>Either potion can be the one dipped.</li>
<li>The dipped stack is the one that changes. The stack dipped into loses one potion.</li>
<li>The result is uncursed.</li>
<li>It is diluted unless it is water.</li>
</ul>
<h3>Explosions</h3>
<ul>
<li>A dipped potion that is <span class="cursed">cursed</span> or acid explodes instead.</li>
<li>A dipped potion of oil that is lit explodes too.</li>
<li>Any other dipped potion explodes 10% of the time, or 3.3% while you wear an alchemy smock.</li>
<li>An explosion destroys the potions being mixed and hurts you.</li>
<li>The damage is the number of potions being mixed plus 1 to 9.</li>
</ul>
<h3>How many potions of a dipped stack change</h3>
<ul>
<li>A dipped stack larger than these numbers changes only in part.</li>
<li>2 potions of a diluted stack change.</li>
<li>3 to 8 potions change when the result is magical.</li>
<li>3 to 8 potions change when the pair has no recipe and either potion is magical.</li>
<li>7 or more potions change in any other stack.</li>
</ul>
<h3>Pairs with no recipe</h3>
<ul>
<li>A pair with no recipe evaporates 50% of the time, becomes sickness 25%, water 12.5% and a random potion 12.5%.</li>
<li>A diluted potion in a pair with no recipe always becomes water.</li>
<li>Enlightenment and levitation are a pair with no recipe 33% of the time.</li>
</ul>
<h3>Unicorn horn and amethyst</h3>
<ul>
<li>One potion of the stack dipped into changes.</li>
<li>The unicorn horn or amethyst is not used up.</li>
<li>Water comes out uncursed and undiluted.</li>
<li>Fruit juice comes out <span class="cursed">cursed</span> if the unicorn horn or amethyst is <span class="cursed">cursed</span>.</li>
<li>Fruit juice comes out uncursed if it is not.</li>
<li>Fruit juice comes out diluted if the potion was diluted.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c dip_potion_explosion()</p>
</GuidePage>
