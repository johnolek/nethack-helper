<script module lang="ts">
  export const title = "Identify by price";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
</script>

<p class="lead">Every item type has a fixed base price. A shop quote is the base price after fixed adjustments.</p>

<PriceCalculator />

<h2>How to get a price</h2>
<ul>
<li><strong>Buy price:</strong>
<ul>
<li>Stand on an item in a shop and look with <kbd>:</kbd>. It is listed with "(for sale, N zorkmids)".</li>
<li>Picking it up gives a quote and puts it on your bill.</li>
<li>Dropping it takes it off the bill.</li>
</ul></li>
<li><strong>Sell offer:</strong>
<ul>
<li>Drop your own item on a shop square. The shopkeeper makes an offer.</li>
<li>No offer on the square just inside the door, where the shopkeeper stands.</li>
<li><kbd>n</kbd> keeps the item.</li>
</ul></li>
<li>A shopkeeper buys only the kinds of item the shop sells.</li>
<li>A general store buys anything.</li>
<li>Quotes and offers cover the whole stack. Enter the stack size in the calculator, or divide by it.</li>
<li>Blessed, uncursed and cursed copies cost the same.</li>
<li>Water is the one exception.</li>
</ul>
<p class="src">src/objnam.c "for sale" · src/shk.c costly_spot() · src/shknam.c saleable() · src/shk.c getprice()</p>

<h2>How the price is worked out</h2>
<h3>When you buy</h3>
<ul>
<li>Start with the base price.</li>
<li>Base price 0 starts at 5.</li>
<li><strong>Unidentified surcharge:</strong>
<ul>
<li>A third more for an item of an unidentified type whose object number is a multiple of 4.</li>
<li>One item in four.</li>
<li>The number is fixed when the item is created. The same item always gets the same price.</li>
</ul></li>
<li><strong>Tourist surcharge:</strong> a third more for any of these. Only one counts.
<ul>
<li>Wearing a dunce cap.</li>
<li>Tourist below experience level 15.</li>
<li>Wearing a shirt with no body armor or cloak over it.</li>
</ul></li>
<li><strong>Charisma:</strong> see the table below.</li>
<li>The adjustments multiply together.</li>
<li>The result is rounded to the nearest whole number once, at the end.</li>
<li>One surcharge: bases 20, 50, 80 and 200 come to 27, 67, 107 and 267.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Charisma</th><th>Price change</th></tr></thead>
<tbody>
<tr><td>5 or less</td><td>double</td></tr>
<tr><td>6–7</td><td>+50%</td></tr>
<tr><td>8–10</td><td>+33%</td></tr>
<tr><td>11–15</td><td>none</td></tr>
<tr><td>16–17</td><td>−25%</td></tr>
<tr><td>18</td><td>−33%</td></tr>
<tr><td>19 or more</td><td>half</td></tr>
</tbody>
</table>
</div>
<p class="src">src/shk.c get_cost() · src/shk.c oid_price_adjustment()</p>
<h3>When you sell</h3>
<ul>
<li>The offer is <strong>half</strong> the base price.</li>
<li>A dunce cap or the tourist condition above: a third.</li>
<li>Charisma does not change it.</li>
<li>Low offers for items of an unidentified type:
<ul>
<li>A shopkeeper whose monster number is a multiple of 4 pays a quarter less.</li>
<li>One shopkeeper in four.</li>
<li>The offer is <strong>three eighths</strong> of base: 38 for a base-100 item.</li>
<li>The number belongs to the shopkeeper. Dropping the item again gives the same offer.</li>
<li>A different shopkeeper may give the other offer.</li>
</ul></li>
<li>Shopkeeper has less gold than the offer: you are offered all their gold, with the word "only".</li>
<li>Shopkeeper has no gold: 90% of the price as store credit.</li>
</ul>
<p class="src">src/shk.c set_cost() · src/shk.c sellobj()</p>

<h2>Special cases</h2>
<ul>
<li><strong>Weapons and armor</strong> cost 10 more per point of positive enchantment.
<ul>
<li>Armor priced 10 or 20 above normal fits a +1 or +2 piece.</li>
</ul></li>
<li><strong>Uncursed water</strong> has base price 0.
<ul>
<li>A shopkeeper charges 5 before the adjustments above.</li>
<li>Shopkeepers will not buy it.</li>
<li>Holy and unholy water are base 100.</li>
</ul></li>
<li><strong>A wand at −1 charges</strong> (cancelled, or after its last charge was wrested) has base price 0. It is priced as uncursed water is.</li>
<li><strong>Food</strong> price by hunger status:
<ul>
<li>Hungry: twice as much.</li>
<li>Weak: three times.</li>
<li>Fainting: four times.</li>
</ul></li>
<li>Partly eaten food has base price 0.</li>
<li><strong>Gems</strong>: see <a href="#/identify/gem">Gems</a>.
<ul>
<li>Unidentified worthless glass is priced as one of two valuable gems of the same color, picked once per game.</li>
<li>Shopkeepers offer 3 to 8 zorkmids for any unidentified gem.</li>
</ul></li>
<li><strong>Artifacts</strong> cost four times their artifact price.</li>
<li>An angry shopkeeper adds another third, rounded up.</li>
</ul>
<p class="src">src/shk.c getprice() · src/shk.c get_cost() · src/shk.c set_cost()</p>
