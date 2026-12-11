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
<li>A shopkeeper buys only the kinds of item the shop sells.</li>
<li>A general store buys anything.</li>
<li>Quotes and offers cover the whole stack. Enter the stack size in the calculator, or divide by it.</li>
<li><span class="blessed">Blessed</span>, <span class="uncursed">uncursed</span> and <span class="cursed">cursed</span> copies cost the same.</li>
<li>Water is the one exception.</li>
</ul>
<h3>Buy price</h3>
<ul>
<li>Stand on an item in a shop and look with <kbd>:</kbd>. It is listed with "(for sale, N zorkmids)".</li>
<li>Picking it up gives a quote and puts it on your bill.</li>
<li>Dropping it takes it off the bill.</li>
</ul>
<h3>Sell offer</h3>
<ul>
<li>Drop your own item on a shop square. The shopkeeper makes an offer.</li>
<li>The shopkeeper makes no offer on the square just inside the door, where the shopkeeper stands.</li>
<li><kbd>n</kbd> keeps the item.</li>
</ul>
<p class="src">src/objnam.c "for sale" · src/shk.c costly_spot() · src/shknam.c saleable() · src/shk.c getprice()</p>

<h2>How the price is worked out</h2>
<h3>When you buy</h3>
<ul>
<li>The price starts from the base price.</li>
<li>An item with base price 0 starts at 5.</li>
<li><strong>Unidentified surcharge:</strong> 25% of items of an unidentified type cost a third more. Whether an item costs more is settled when the item is generated. The same item always gets the same price.</li>
<li><strong>Tourist surcharge:</strong> the price is a third more in any of these cases. Only one counts.
<ul>
<li>You are wearing a dunce cap.</li>
<li>You are a Tourist below experience level 15.</li>
<li>You are wearing a shirt with no body armor or cloak over it.</li>
</ul></li>
<li><strong>Charisma:</strong> a Charisma below 11 raises the price and a Charisma above 15 lowers it.</li>
<li>The adjustments multiply together.</li>
<li>The result is rounded to the nearest whole number once, after every adjustment.</li>
<li>With one surcharge, bases 20, 50, 80 and 200 come to 27, 67, 107 and 267.</li>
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
<li>The offer is a third to a Tourist below experience level 15, and to anyone wearing a dunce cap or a shirt with no body armor or cloak over it.</li>
<li>Charisma does not change the offer.</li>
<li>A shopkeeper with too little gold for the offer offers all the gold they have, with the word "only".</li>
<li>A shopkeeper with no gold offers 90% of the price as store credit.</li>
</ul>
<h4>Low offers for items of an unidentified type</h4>
<ul>
<li>25% of shopkeepers make low offers and pay a quarter less.</li>
<li>The low offer is <strong>three eighths</strong> of the base price. A base-100 item gets 38.</li>
<li>Whether a shopkeeper makes low offers is settled when the shopkeeper is created. Dropping the item again gives the same offer.</li>
<li>Another shopkeeper may make the usual offer.</li>
</ul>
<p class="src">src/shk.c set_cost() · src/shk.c sellobj()</p>

<h2>Special cases</h2>
<ul>
<li><strong>A wand at −1 charges</strong> (cancelled, or after its last charge was wrested) has base price 0. It is priced like <a href="#/identify/price/uncursed-water">uncursed water</a>.</li>
<li><strong>Artifacts</strong> cost four times their artifact price.</li>
<li>An angry shopkeeper adds another third, rounded up.</li>
</ul>
<h3>Weapons and armor</h3>
<ul>
<li>Weapons and armor cost 10 more per point of positive enchantment.</li>
<li>Armor priced 10 or 20 above normal fits a +1 or +2 piece.</li>
</ul>
<h3>Uncursed water</h3>
<ul>
<li><span class="uncursed">Uncursed</span> water has base price 0.</li>
<li>A shopkeeper charges 5 before the buying adjustments.</li>
<li>Shopkeepers will not buy it.</li>
<li>Holy and unholy water are base 100.</li>
</ul>
<h3>Food price by hunger status</h3>
<ul>
<li>While you are Hungry, food costs twice as much.</li>
<li>While you are Weak, food costs three times as much.</li>
<li>While you are Fainting, food costs four times as much.</li>
<li>Partly eaten food has base price 0.</li>
</ul>
<h3>Gems</h3>
<ul>
<li><a href="#/identify/gem">Gems</a> has the ways to tell a gem from glass.</li>
<li>Unidentified worthless glass is priced as one of two valuable gems of the same color, picked once per game.</li>
<li>Shopkeepers offer 3 to 8 zorkmids for any unidentified gem.</li>
</ul>
<p class="src">src/shk.c getprice() · src/shk.c get_cost() · src/shk.c set_cost()</p>
