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
<li><kbd>a</kbd> breaks a wand in two. That takes Strength 10, or 5 for a balsa or glass wand.</li>
<li>1 wand in 34 is generated cursed and 1 in 34 blessed.</li>
</ul>
<h3>Charges</h3>
<ul>
<li>On an identified wand they show as <code>(0:5)</code>: times recharged, then charges left.</li>
<li>A wand at 0 charges still works 1 in 121.</li>
<li>That zap uses a last wrested charge. The wand then turns to dust.</li>
</ul>
<p class="src">src/zap.c zappable() · src/zap.c weffects() · src/apply.c do_break_wand() · src/mkobj.c blessorcurse(otmp, 17)</p>

<h2>Recharging</h2>
<ul>
<li>A scroll of charging (base 300, 16 ink to write) asks which item to charge.</li>
<li>A magic marker can be recharged once.</li>
</ul>
<h3>New charge count</h3>
<ul>
<li>Directional wands (fire, cold, digging, striking&hellip;) roll 4&ndash;8.</li>
<li>Non-directional wands (light, create monster&hellip;) roll 11&ndash;15.</li>
<li>Blessed charging: that roll.</li>
<li>Uncursed charging: a random number from 1 up to the roll.</li>
<li>A wand that already has at least that many charges gets 1 more instead.</li>
<li>Cursed charging: drains the wand to 0, unless the wand is blessed.</li>
<li>Each attempt can make the wand explode. The chance depends on times recharged before (the first number in <code>(3:6)</code>): never 0%, once 0.3%, twice 2.3%, three times 7.9%, four 18.7%, five 36%, six 63%, seven always.</li>
<li>An exploding wand hurts you.</li>
</ul>
<h3>Wand of wishing</h3>
<ul>
<li>Generated with 1 charge.</li>
<li>Charging sets it to 1 charge, or adds 1 if it still has charges.</li>
<li>Blessed and uncursed scrolls give the same result.</li>
<li>Recharged once already: explodes when charged again.</li>
</ul>
<h3>Scroll of charging read while confused</h3>
<ul>
<li>Adds to your Pw instead: 6d4 blessed, 4d4 uncursed.</li>
<li>If that takes you past your maximum, the maximum rises to match.</li>
<li>Otherwise your Pw is set to its maximum.</li>
<li>Cursed: drops your Pw to 0.</li>
</ul>
<p class="src">src/read.c recharge() · src/read.c seffect_charging() · src/read.c stripspe() · src/mkobj.c WAN_WISHING</p>

<h2>Every wand</h2>
<ItemTable itemClass="wand" />
<p class="src">include/objects.h #define WAND( · src/zap.c backfire() · src/zap.c dobuzz() · src/zap.c bhit() · src/zap.c bhito() · src/zap.c destroyable() · src/zap.c maybe_destroy_item() · src/dig.c zap_dig() · src/read.c wand_explode() · src/read.c recharge() · src/read.c stripspe() · src/mkobj.c WAND_CLASS · src/o_init.c WAN_NOTHING · src/muse.c find_offensive() · src/muse.c find_defensive() · src/muse.c find_misc()</p>
