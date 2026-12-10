<script module lang="ts">
  export const title = "Wands";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">The engrave test: <a href="#/identify/wand">Identify</a>.</p>
<h2>Using wands</h2>
<ul>
<li><kbd>z</kbd> zaps.</li>
<li>For wands that ask a direction, <kbd>.</kbd> aims at yourself, <kbd>&lt;</kbd> up and <kbd>&gt;</kbd> down.</li>
<li>Rays (fire, cold, sleep, death, lightning, magic missile):
<ul>
<li>Travel in a line and <strong>bounce off walls</strong>.</li>
<li>A ray fired at a nearby wall can come back through your square.</li>
<li>Digging does not bounce. It digs through walls and rock.</li>
</ul></li>
<li>Charges:
<ul>
<li>On an identified wand they show as <code>(0:5)</code>: times recharged, then charges left.</li>
<li>A wand at 0 charges still works 1 in 121.</li>
<li>That zap uses a last wrested charge. The wand then turns to dust.</li>
</ul></li>
<li>Monsters zap wands they carry:
<ul>
<li>At you: striking, sleep, fire, cold, lightning, magic missile, death, teleportation.</li>
<li>To escape: digging, teleportation, create monster.</li>
</ul></li>
<li>A wand of cancellation with charges left, put into a bag of holding, makes the bag explode.</li>
</ul>
<p class="src">src/zap.c zappable() · src/zap.c weffects() · src/muse.c find_offensive() · src/pickup.c mbag_explodes()</p>

<h2>Recharging</h2>
<ul>
<li>A scroll of charging (base 300, 16 ink to write) asks which item to charge.</li>
<li>New charge count:
<ul>
<li>Directional wands (fire, cold, digging, striking&hellip;) roll 4&ndash;8.</li>
<li>Non-directional wands (light, create monster&hellip;) roll 11&ndash;15.</li>
<li>Blessed charging: that roll.</li>
<li>Uncursed charging: a random number from 1 up to the roll.</li>
<li>A wand that already has at least that many charges gets 1 more instead.</li>
<li>Cursed charging: drains the wand to 0, unless the wand is blessed.</li>
</ul></li>
<li>Each attempt can make the wand explode. The chance depends on times recharged before (the first number in <code>(3:6)</code>): never 0%, once 0.3%, twice 2.3%, three times 7.9%, four 18.7%, five 36%, six 63%, seven always.</li>
<li>An exploding wand hurts you.</li>
<li>Wand of wishing:
<ul>
<li>Generated with 1 charge.</li>
<li>Charging sets it to 1 charge, or adds 1 if it still has charges.</li>
<li>Blessed and uncursed scrolls give the same result.</li>
<li>Recharged once already: explodes when charged again.</li>
</ul></li>
<li>Scroll of charging read while confused:
<ul>
<li>Adds to your Pw instead: 6d4 blessed, 4d4 uncursed.</li>
<li>If that takes you past your maximum, the maximum rises to match.</li>
<li>Otherwise your Pw is set to its maximum.</li>
<li>Cursed: drops your Pw to 0.</li>
</ul></li>
<li>A magic marker can be recharged once.</li>
</ul>
<p class="src">src/read.c recharge() · src/read.c seffect_charging() · src/read.c stripspe() · src/mkobj.c WAN_WISHING</p>

<h2>Every wand</h2>
<ItemTable itemClass="wand" />
<p class="src">include/objects.h #define WAND(</p>
