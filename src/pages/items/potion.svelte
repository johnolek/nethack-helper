<script module lang="ts">
  export const title = "Potions";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Every potion</h2>
<ItemTable itemClass="potion" />
<ul>
<li>A potion that does nothing stays unidentified.</li>
</ul>
<p class="src">Potion · src/potion.c dopotion() · include/objects.h #define POTION(</p>

<p>See <a href="#/tools/potion-mixer">Potion mixer</a> for mixing potions.</p>

<h2>Dipping into water</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into.</li>
<li>The thing you dip is the one that changes, except with a unicorn horn or an amethyst.</li>
<li>Holy and unholy water change the whole dipped stack. One potion of water is used up when it changes.</li>
</ul>
<h3>Into holy water</h3>
<ul>
<li>A <span class="cursed">cursed</span> item becomes uncursed.</li>
<li>An uncursed item becomes <span class="blessed">blessed</span>.</li>
</ul>
<h3>Into unholy water</h3>
<ul>
<li>A <span class="blessed">blessed</span> item becomes uncursed.</li>
<li>An uncursed item becomes <span class="cursed">cursed</span>.</li>
</ul>
<h3>Into uncursed water</h3>
<ul>
<li>A potion becomes diluted.</li>
<li>A diluted potion becomes uncursed water.</li>
<li>A potion of acid is destroyed.</li>
<li>Scrolls and spellbooks go blank.</li>
<li>A fountain does the same. It may then cause a random fountain effect.</li>
</ul>
<h3>Making holy water</h3>
<ul>
<li>A successful prayer on an altar of your own alignment turns the potions of water on that altar into holy water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c H2Opotion_dip() · src/trap.c water_damage() · src/pray.c water_prayer()</p>
