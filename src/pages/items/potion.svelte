<script module lang="ts">
  export const title = "Potions";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
  import PotionMixer from "../../components/PotionMixer.svelte";
</script>

<p class="lead">Telling unknown potions apart is covered under <a href="#/identify/potion">Identify: Potions</a>.</p>
<h2>Every potion</h2>
<ItemTable itemClass="potion" />
<p class="src">Potion · include/objects.h #define POTION(</p>

<h2>Dipping into water</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into.</li>
<li>The thing you dip is the one that changes, except with a unicorn horn or an amethyst.</li>
<li>Holy and unholy water change the whole dipped stack. One potion of water is used up when it changes.</li>
</ul>
<h3>Into holy water</h3>
<ul>
<li>Cursed item: becomes uncursed.</li>
<li>Uncursed item: becomes blessed.</li>
</ul>
<h3>Into unholy water</h3>
<ul>
<li>Blessed item: becomes uncursed.</li>
<li>Uncursed item: becomes cursed.</li>
</ul>
<h3>Into uncursed water</h3>
<ul>
<li>Potion: becomes diluted.</li>
<li>Diluted potion: becomes uncursed water.</li>
<li>Potion of acid: destroyed.</li>
<li>Scrolls and spellbooks: go blank.</li>
<li>A fountain does the same. It may then cause a random fountain effect.</li>
</ul>
<h3>Making holy water</h3>
<ul>
<li>A successful prayer on an altar of your own alignment turns the potions of water on that altar into holy water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c H2Opotion_dip() · src/trap.c water_damage() · src/pray.c water_prayer()</p>

<h2>Mixing potions</h2>
<PotionMixer />
<ul>
<li>Either potion can be the one dipped.</li>
<li>The dipped stack is the one that changes. The stack dipped into loses one potion.</li>
<li>The result is uncursed.</li>
<li>It is diluted unless it is water.</li>
</ul>
<h3>Explosions</h3>
<ul>
<li>A dipped potion that is cursed or acid explodes instead.</li>
<li>A dipped potion of oil that is lit explodes too.</li>
<li>Any other dipped potion explodes 1 in 10 (1 in 30 wearing an alchemy smock).</li>
<li>An explosion destroys the potions being mixed and hurts you.</li>
<li>The damage is the number of potions being mixed plus 1 to 9.</li>
</ul>
<h3>A large stack mixes only part of itself</h3>
<ul>
<li>Diluted stack: 2.</li>
<li>Magical result: 3 to 8.</li>
<li>No recipe, either potion magical: 3 to 8.</li>
<li>Otherwise: 7 or more.</li>
</ul>
<h3>Pairs with no recipe</h3>
<ul>
<li>Any other pair: 4 in 8 it evaporates, 2 in 8 sickness, 1 in 8 water, 1 in 8 a random potion.</li>
<li>A diluted potion in any other pair always becomes water.</li>
<li>Enlightenment and levitation are a pair with no recipe 1 time in 3.</li>
</ul>
<h3>Unicorn horn and amethyst</h3>
<ul>
<li>One potion of the stack dipped into changes.</li>
<li>The unicorn horn or amethyst is not used up.</li>
<li>Water comes out uncursed and undiluted.</li>
<li>Fruit juice comes out cursed if the unicorn horn or amethyst is cursed.</li>
<li>Fruit juice comes out uncursed if it is not.</li>
<li>Fruit juice comes out diluted if the potion was diluted.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c dip_potion_explosion()</p>
