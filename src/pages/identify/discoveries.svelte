<script module lang="ts">
  export const title = "Identify: Discoveries";
</script>

<script lang="ts">
  import Discoveries from "../../components/Discoveries.svelte";
</script>

<p class="lead">The discoveries list (<kbd>\</kbd>) names every item type you have seen, with the prices shopkeepers have quoted for it.</p>

<Discoveries />

<h2>What the list holds</h2>
<ul>
<li>A line with no item name is a type you have seen and not identified: "potion (brown)", "opera cloak", "black gem".</li>
<li><code>&#123;buy 100-133 sell 50&#125;</code> is the lowest and highest price seen for one item of that type.</li>
<li>The game adds a price when you look at an item for sale, pick one up, or are made an offer for one.</li>
<li>A shopkeeper with too little gold offers less than the usual sell price. One with no gold offers nine tenths of it as credit.</li>
<li>The price for a bag or box you are selling includes what is inside it.</li>
</ul>

<h2>How a line is narrowed</h2>
<ul>
<li>A type the list shows as identified is ruled out for every other line.</li>
<li>Charisma is worked out from the buy prices of the identified potions, scrolls, rings, wands, spellbooks and amulets in the list.</li>
<li>Each price has to fit the type at that Charisma. Armor is also tried at +1 to +3.</li>
<li>When more than one Charisma fits, a type stays if its prices fit at any of them.</li>
<li>A line with one answer left rules that answer out for the others.</li>
<li>Sell prices say nothing about a gem. See <a href="#/identify/gem">Gems</a>.</li>
<li>Good, neutral and bad describe using an <span class="uncursed">uncursed</span> item of a type you have not identified. An item that is not magical is neutral.</li>
<li>A line with no price is left out. So is a look that only one item has, such as "crude dagger".</li>
</ul>
<p class="src">src/o_init.c dodiscovered() · src/shk.c record_price_quote() · src/shk.c append_price_quote() · src/shk.c sellobj() · src/objnam.c doname_base()</p>
