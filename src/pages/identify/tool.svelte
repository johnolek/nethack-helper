<script module lang="ts">
  export const title = "Identify: Tools";
</script>

<script lang="ts">
  import Lookalikes from "../../components/Lookalikes.svelte";
  import PriceCalculator from "../../components/PriceCalculator.svelte";
</script>

<p class="lead">Tool looks are not shuffled. Several tools share one name until identified: every bag is a "bag" and every lamp a "lamp".</p>

<h2>Same look, different tool</h2>
<Lookalikes itemClass="tool" />
<p class="src">include/objects.h CONTAINER("sack"</p>

<h2>Other tests</h2>
<h3>Bags</h3>
<h4><code>#loot</code> a bag lying on the floor</h4>
<ul>
<li>A bag of tricks gives <span class="msg">It develops a huge set of teeth and bites you!</span> It deals 1 to 10 damage and is identified.</li>
<li>A bag that opens normally is a sack (base 2), an oilskin sack or a bag of holding (both base 100).</li>
<li>Bags of holding are generated four times as often as oilskin sacks.</li>
</ul>
<h4>Bag of tricks</h4>
<ul>
<li>A bag of tricks starts with 3 to 20 charges.</li>
<li>Applying a carried one uses a charge and creates a monster next to you. 4.3% of the time it creates 2 to 8.</li>
<li><code>#tip</code>ping it uses up every charge at once and creates one monster per charge.</li>
<li>With no charges left it gives <span class="msg">Nothing happens.</span></li>
</ul>
<h4>Bag of holding</h4>
<ul>
<li>A bag of holding blows up when one of these is put into it: a bag of holding, a charged bag of tricks, a charged wand of cancellation.</li>
<li>The bag and the item put in are destroyed.</li>
<li>Each item that was inside is lost 7.7% of the time and otherwise scattered around you.</li>
</ul>
<h4><code>#dip</code>ping a bag into a fountain</h4>
<ul>
<li>An oilskin sack gives <span class="msg">The water cannot get into your bag.</span> It is identified.</li>
<li>A <span class="cursed">cursed</span> oilskin sack lets the water in 33% of the time.</li>
<li>Water that gets into a bag gives <span class="msg">Some water gets into your bag!</span> It can blank the scrolls and spellbooks inside and dilute the potions.</li>
<li>50% of the time the dip then has a fountain effect.</li>
<li>The fountain effect curses the bag 3.3% of the time. The fountain then dries up 33% of the time.</li>
</ul>
<p class="src">src/pickup.c do_loot_cont() · src/makemon.c bagotricks() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion() · src/fountain.c dipfountain() · src/trap.c water_damage()</p>

<h3>Lamps and candles</h3>
<ul>
<li>An oil lamp is base 10. It burns down and flickers as it runs low.</li>
<li>A magic lamp is base 50. It never burns down.</li>
<li>A tallow candle is base 10.</li>
<li>A wax candle is base 20.</li>
</ul>
<p class="src">include/objects.h TOOL("oil lamp" · src/timeout.c begin_burn() · src/timeout.c see_lamp_flicker()</p>

<h3>Whistles</h3>
<ul>
<li>Both whistles are base 10.</li>
<li>A magic whistle brings your pets next to you.</li>
</ul>
<h4>Applying one</h4>
<ul>
<li>A tin whistle gives <span class="msg">You produce a high whistling sound.</span></li>
<li>A <span class="cursed">cursed</span> tin whistle gives <span class="msg">shrill</span> in place of high.</li>
<li>A magic whistle gives <span class="msg">You produce a strange whistling sound.</span></li>
</ul>
<p class="src">src/apply.c use_whistle() · src/apply.c use_magic_whistle()</p>

<h3>Horns, flutes, harps and drums</h3>
<ul>
<li>Applying a horn, flute or harp asks <span class="msg">Improvise?</span></li>
<li>Answering <kbd>y</kbd> with a charged frost horn or fire horn asks for a direction and fires a ray.</li>
<li>A tooled horn makes a frightful sound that scares nearby monsters.</li>
<li>A horn of plenty asks nothing. With charges left, it produces food or a potion.</li>
<li>A magic flute puts nearby monsters to sleep.</li>
<li>A magic harp tames nearby monsters.</li>
<li>A drum of earthquake opens pits around you and wakes every monster on the level.</li>
<li>Each use of a magic flute, magic harp or drum of earthquake takes a charge.</li>
<li>With no charges left, each one plays like the plain instrument.</li>
</ul>
<p class="src">src/music.c do_play_instrument() · src/music.c do_improvisation() · src/mkobj.c hornoplenty()</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="tool" />
<p class="src">include/objects.h TOOL("tallow candle"</p>
