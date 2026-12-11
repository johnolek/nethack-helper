<script module lang="ts">
  export const title = "Identify: Rings";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
  import SinkTable from "../../components/SinkTable.svelte";
</script>

<p class="lead">Ring materials are shuffled every game.</p>
<ul>
<li>All 28 rings are equally likely when a ring is generated at random.</li>
<li>A <span class="cursed">cursed</span> ring cannot be taken off.</li>
</ul>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="ring" />
<p class="src">include/objects.h RING("adornment"</p>

<h2>Drop it into a sink</h2>
<ul>
<li>Stand on a sink (<span class="g c-gray">#</span> in a room) and drop the ring.</li>
<li>Most ring types give their own message.</li>
<li>While blind you see only some of them.</li>
<li>The game then offers to name the ring type.</li>
<li>Searching and slow digestion always come back.</li>
<li>Any other ring comes back 5% of the time.</li>
<li>A ring that does not come back is buried under the sink 20% of the time. Otherwise it is gone.</li>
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
<li>Dropping a ring on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
<li>Hunger, aggravate monster, teleportation and polymorph are generated <span class="cursed">cursed</span> 90% of the time.</li>
<li>Other rings without a +/− number are generated <span class="cursed">cursed</span> 10% of the time.</li>
<li>A ring with a negative number is <span class="cursed">cursed</span> at least 80% of the time.</li>
<li>When a pet moves onto a square that holds a <span class="cursed">cursed</span> object, the game says <span class="msg">Your kitten steps reluctantly onto</span> and names the top item there.</li>
</ul>
<h3>Dipping into a fountain</h3>
<ul>
<li><code>#dip</code>ping a <span class="cursed">cursed</span> ring into a fountain uncurses it 13% of the time. If you can see, the game says <span class="msg">The water glows for a moment.</span></li>
<li>13% of the time a ring that is not cursed gives <span class="msg">A feeling of loss comes over you.</span></li>
<li>A ring that is not cursed becomes <span class="cursed">cursed</span> 3.3% of the time, with no message.</li>
<li>A water demon, a water nymph and water moccasins each come 3.3% of the time.</li>
<li>A dip that rusts an iron ring skips all of these 50% of the time.</li>
<li>Afterward the fountain dries up 33% of the time.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/mkobj.c mksobj_init() · src/dogmove.c dog_move() · src/do_wear.c select_off() · src/fountain.c dipfountain()</p>

<h2>Other tests</h2>
<h3>Ring messages</h3>
<ul>
<li>A ring gives a message when its number changes. Only the six numbered rings give them.</li>
<li>When the number goes up the game says <span class="msg">Your ring spins clockwise for a moment.</span></li>
<li>When the number goes down the ring spins <span class="msg">counterclockwise</span>.</li>
<li>An <span class="uncursed">uncursed</span> scroll of charging adds 1 and a <span class="blessed">blessed</span> one adds 1 to 3. A <span class="cursed">cursed</span> one takes away 1 or 2.</li>
<li>The ring explodes instead when its number is above a roll from 0 to 6, or is −5 or lower.</li>
</ul>
<p class="src">src/read.c recharge()</p>
