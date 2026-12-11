<script module lang="ts">
  export const title = "Identify: Rings";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
  import SinkTable from "../../components/SinkTable.svelte";
</script>

<p class="lead">Ring materials are shuffled every game.</p>
<ul>
<li>All 28 rings are equally likely when a random ring is made.</li>
<li>A cursed ring cannot be taken off.</li>
</ul>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="ring" />
<p class="src">include/objects.h RING("adornment"</p>

<h2>Drop it into a sink</h2>
<ul>
<li>Stand on a sink (<span class="g c-gray">#</span> in a room) and drop the ring.</li>
<li>Most ring types give their own message, listed below.</li>
<li>While blind you see only some of them.</li>
<li>The game then offers to name the ring type.</li>
<li>Searching and slow digestion always come back.</li>
<li>Any other ring comes back 1 time in 20.</li>
<li>A ring that does not come back is buried under the sink 1 time in 5. Otherwise it is gone.</li>
</ul>
<SinkTable />
<p class="src">src/do.c dosinkring()</p>

<h2>Before you use it</h2>
<ul>
<li>Six rings have a +/− number: adornment, gain constitution, gain strength, increase accuracy, increase damage and protection.</li>
<li>A negative number works against you.</li>
</ul>
<h3>Cursed rings</h3>
<ul>
<li>Dropped on an altar, a cursed ring gives a black flash.</li>
<li>Hunger, aggravate monster, teleportation and polymorph: generated cursed 9 times in 10.</li>
<li>Other rings without a +/− number: cursed 1 time in 10.</li>
<li>Ring with a negative number: cursed at least 4 times in 5.</li>
<li>A pet moving onto a square that holds a cursed object: <span class="msg">Your kitten steps reluctantly onto</span> followed by the top item there.</li>
</ul>
<h3>Dipping into a fountain</h3>
<ul>
<li><code>#dip</code>ping a ring into a fountain rolls these.</li>
<li>4 times in 30: a cursed ring is uncursed. While you can see: <span class="msg">The water glows for a moment.</span></li>
<li>On the same rolls, a ring that is not cursed: <span class="msg">A feeling of loss comes over you.</span></li>
<li>1 time in 30: a ring that is not cursed becomes cursed, with no message.</li>
<li>1 time in 30 each: a water demon, a water nymph, water moccasins.</li>
<li>A dip that rusts an iron ring skips these rolls half the time.</li>
<li>After the rolls the fountain dries up 1 time in 3.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/mkobj.c mksobj_init() · src/dogmove.c dog_move() · src/do_wear.c select_off() · src/fountain.c dipfountain()</p>

<h2>Other tests</h2>
<h3>Ring messages</h3>
<ul>
<li>A ring gives a message when its number changes. Only the six numbered rings give them.</li>
<li><span class="msg">Your ring spins clockwise for a moment.</span> The number went up.</li>
<li><span class="msg">counterclockwise</span> The number went down.</li>
<li>Scroll of charging: adds 1 (uncursed), 1 to 3 (blessed) or −1 to −2 (cursed).</li>
<li>The ring explodes instead when its number is above a random roll of 0 to 6, or is −5 or lower.</li>
</ul>
<p class="src">src/read.c recharge()</p>
