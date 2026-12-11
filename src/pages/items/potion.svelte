<script module lang="ts">
  export const title = "Potions";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
  import PotionMixer from "../../components/PotionMixer.svelte";
</script>

<h2>Every potion</h2>
<ItemTable itemClass="potion" />
<p class="src">Potion · include/objects.h #define POTION(</p>

<h2>Mixing potions</h2>
<PotionMixer />
<ul>
<li>Either potion can be the one dipped.</li>
<li>The dipped stack is the one that changes. The stack dipped into loses one potion.</li>
<li>The result is <span class="uncursed">uncursed</span>.</li>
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
<li>A pair with no recipe evaporates 50% of the time, becomes sickness 25%, water 13% and a random potion 13%.</li>
<li>A diluted potion in a pair with no recipe always becomes water.</li>
<li>Enlightenment and levitation are a pair with no recipe 33% of the time.</li>
</ul>
<h3>Unicorn horn and amethyst</h3>
<ul>
<li>One potion of the stack dipped into changes.</li>
<li>The unicorn horn or amethyst is not used up.</li>
<li>Water comes out <span class="uncursed">uncursed</span> and undiluted.</li>
<li>Fruit juice comes out <span class="cursed">cursed</span> if the unicorn horn or amethyst is <span class="cursed">cursed</span>.</li>
<li>Fruit juice comes out <span class="uncursed">uncursed</span> if it is not.</li>
<li>Fruit juice comes out diluted if the potion was diluted.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c dip_potion_explosion()</p>

<h2>Dipping into water</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into.</li>
<li>The thing you dip is the one that changes, except with a unicorn horn or an amethyst.</li>
<li>Holy and unholy water change the whole dipped stack. One potion of water is used up when it changes.</li>
</ul>
<h3>Into holy water</h3>
<ul>
<li>A <span class="cursed">cursed</span> item becomes <span class="uncursed">uncursed</span>.</li>
<li>An <span class="uncursed">uncursed</span> item becomes <span class="blessed">blessed</span>.</li>
</ul>
<h3>Into unholy water</h3>
<ul>
<li>A <span class="blessed">blessed</span> item becomes <span class="uncursed">uncursed</span>.</li>
<li>An <span class="uncursed">uncursed</span> item becomes <span class="cursed">cursed</span>.</li>
</ul>
<h3>Into uncursed water</h3>
<ul>
<li>A potion becomes diluted.</li>
<li>A diluted potion becomes <span class="uncursed">uncursed</span> water.</li>
<li>A potion of acid is destroyed.</li>
<li>Scrolls and spellbooks go blank.</li>
<li>A fountain does the same. It may then cause a random fountain effect.</li>
</ul>
<h3>Making holy water</h3>
<ul>
<li>A successful prayer on an altar of your own alignment turns the potions of water on that altar into holy water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c H2Opotion_dip() · src/trap.c water_damage() · src/pray.c water_prayer()</p>
