<script module lang="ts">
  export const title = "Potions";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling unknown potions apart: <a href="#/identify/potion">Identify</a>.</p>
<h2>Dilution and mixing</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into.</li>
<li>The thing you dip is the one that changes, except with a unicorn horn or an amethyst.</li>
<li><strong>Into holy water:</strong>
<ul>
<li>Cursed item: becomes uncursed.</li>
<li>Uncursed item: becomes blessed.</li>
</ul></li>
<li><strong>Into unholy water:</strong>
<ul>
<li>Blessed item: becomes uncursed.</li>
<li>Uncursed item: becomes cursed.</li>
</ul></li>
<li>Holy and unholy water change the whole dipped stack. One potion of water is used up when it changes.</li>
<li><strong>Into uncursed water:</strong>
<ul>
<li>Potion: becomes diluted.</li>
<li>Diluted potion: becomes uncursed water.</li>
<li>Potion of acid: destroyed.</li>
<li>Scrolls and spellbooks: go blank.</li>
<li>A fountain does the same. It may then cause a random fountain effect.</li>
</ul></li>
<li><strong>Potion into another potion:</strong>
<ul>
<li>The result is uncursed.</li>
<li>It is diluted unless it is water.</li>
<li>A dipped potion that is cursed or acid explodes instead.</li>
<li>Any other dipped potion explodes 1 in 10 (1 in 30 wearing an alchemy smock).</li>
<li>An explosion destroys the potions being mixed and hurts you.</li>
</ul></li>
<li>A large stack mixes only part of itself:
<ul>
<li>Diluted stack: 2.</li>
<li>Magical result: 3 to 8.</li>
<li>No recipe, either potion magical: 3 to 8.</li>
<li>Otherwise: 7 or more.</li>
</ul></li>
<li>Mixing recipes (either potion can be the one dipped):
  <ul>
  <li>healing + speed &rarr; extra healing</li>
  <li>healing + gain level or gain energy &rarr; extra healing</li>
  <li>extra healing + gain level or gain energy &rarr; full healing</li>
  <li>full healing + gain level or gain energy &rarr; gain ability</li>
  <li>healing, extra healing or full healing + sickness &rarr; fruit juice; + blindness, confusion or hallucination &rarr; water</li>
  <li>gain level or gain energy + confusion &rarr; booze (2 in 3) or enlightenment</li>
  <li>gain level or gain energy + fruit juice &rarr; see invisible; + booze &rarr; hallucination</li>
  <li>fruit juice + sickness &rarr; sickness; + speed or enlightenment &rarr; booze</li>
  <li>enlightenment + levitation &rarr; gain level (2 in 3)</li>
  <li>enlightenment + booze &rarr; confusion</li>
  </ul></li>
<li>Dipped into a stack, these change one potion of it:
<ul>
<li>Unicorn horn into sickness: fruit juice.</li>
<li>Unicorn horn into blindness, confusion or hallucination: water.</li>
<li>Amethyst into booze: fruit juice.</li>
</ul></li>
<li>Any other pair: 4 in 8 it evaporates, 2 in 8 sickness, 1 in 8 water, 1 in 8 a random potion.</li>
<li>A diluted potion in any other pair always becomes water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c H2Opotion_dip() · src/trap.c water_damage()</p>

<h2>Every potion</h2>
<ItemTable itemClass="potion" />
<p class="src">Potion · include/objects.h #define POTION(</p>
