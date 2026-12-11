<script module lang="ts">
  export const title = "Wands";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<p class="lead">Engraving with an unknown wand is covered under <a href="#/identify/wand">Identify: Wands</a>.</p>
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
<li>Each wand's entry gives the charges it gets.</li>
<li>Cursed charging: drains the wand to 0, unless the wand is blessed.</li>
<li>Each attempt can make the wand explode. The chance depends on times recharged before (the first number in <code>(3:6)</code>).</li>
<li>A wand of wishing recharged once before always explodes.</li>
<li>An exploding wand hurts you.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th class="num">Times recharged</th><th class="num">Chance it explodes</th></tr></thead>
<tbody>
<tr><td class="num">0</td><td class="num">0%</td></tr>
<tr><td class="num">1</td><td class="num">0.3%</td></tr>
<tr><td class="num">2</td><td class="num">2.3%</td></tr>
<tr><td class="num">3</td><td class="num">7.9%</td></tr>
<tr><td class="num">4</td><td class="num">18.7%</td></tr>
<tr><td class="num">5</td><td class="num">36%</td></tr>
<tr><td class="num">6</td><td class="num">63%</td></tr>
<tr><td class="num">7</td><td class="num">100%</td></tr>
</tbody>
</table>
</div>
<h3>Scroll of charging read while confused</h3>
<ul>
<li>Adds to your Pw instead: 6d4 blessed, 4d4 uncursed.</li>
<li>If that takes you past your maximum, the maximum rises to match.</li>
<li>Otherwise your Pw is set to its maximum.</li>
<li>Cursed: drops your Pw to 0.</li>
</ul>
<p class="src">src/read.c recharge() · src/read.c seffect_charging() · src/read.c stripspe()</p>

<h2>Every wand</h2>
<ItemTable itemClass="wand" />
<p class="src">include/objects.h #define WAND( · src/zap.c backfire() · src/zap.c dobuzz() · src/zap.c bhit() · src/zap.c bhito() · src/zap.c destroyable() · src/zap.c maybe_destroy_item() · src/dig.c zap_dig() · src/read.c wand_explode() · src/read.c recharge() · src/read.c stripspe() · src/mkobj.c WAND_CLASS · src/o_init.c WAN_NOTHING · src/muse.c find_offensive() · src/muse.c find_defensive() · src/muse.c find_misc()</p>
