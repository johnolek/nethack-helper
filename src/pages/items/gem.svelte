<script module lang="ts">
  export const title = "Gems and stones";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Telling gems from glass is covered under <a href="#/identify/gem">Identify: Gems and stones</a>.</p>
<h2>What gems are for</h2>
<ul>
<li>Gems and stones are sling ammunition.</li>
</ul>
<h3>Throwing at a unicorn</h3>
<ul>
<li>It catches a gem or piece of glass thrown by hand unless it is helpless.</li>
<li>A tame unicorn drops it again.</li>
<li>Any other unicorn becomes peaceful and teleports away.</li>
<li>A gem fired from a sling hits it like any other missile.</li>
</ul>
<h3>Luck from a real gem a unicorn catches</h3>
<ul>
<li>Unicorn of your alignment: +5 for an identified gem type, +2 for a type you have named, +1 otherwise.</li>
<li>Unicorn of another alignment: −3 to +3 for an identified type, −1 to +1 otherwise.</li>
<li>Glass gives no Luck.</li>
<li>A unicorn refuses glass you have identified as glass.</li>
<li>Killing a unicorn of your own alignment costs 5 Luck.</li>
</ul>
<h3>Score</h3>
<ul>
<li>Escaping the dungeon or ascending adds the base price of each gem you carry.</li>
<li>Gems inside containers count.</li>
<li>Glass adds nothing.</li>
</ul>
<h3>Selling</h3>
<ul>
<li>Unidentified gem or piece of glass: 3 to 8 zorkmids each, depending on the gem type and the shopkeeper.</li>
<li>Identified gem: half its base price, the normal rate.</li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/dothrow.c gem_accept() · src/mon.c xkilled() · include/objects.h #define GEM( · src/end.c get_valuables() · src/shk.c set_cost()</p>

<h2>Every gem and stone</h2>
<ItemTable itemClass="gem" sort="cost" />
<p class="src">Gem · include/objects.h #define GEM(</p>
