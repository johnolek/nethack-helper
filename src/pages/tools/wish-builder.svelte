<script module lang="ts">
  export const title = "Wish builder";
</script>

<script lang="ts">
  import WishBuilder from "../../components/WishBuilder.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="/" color="cyan">
<WishBuilder />

<h2>What you can ask for</h2>
<ul>
<li>You type the item as the game would name it: <code>2 blessed scrolls of charging</code>, <code>blessed +2 gray dragon scale mail</code>.</li>
<li>The game gives you five tries to type something it can read. Typing <code>nothing</code> gives up the wish without using an item.</li>
<li><strong>Blessed or cursed:</strong> you get what you ask for when Luck is 0 or more. With negative Luck, &ldquo;blessed&rdquo; and &ldquo;uncursed&rdquo; both come out <span class="cursed">cursed</span>.</li>
<li>For an <strong>enchantment</strong> on a weapon, armor or a charged ring the game makes a roll from 1 to 5. Asking for more than the roll gives +0. A wish for +2 works 80% of the time, +3 works 60% and +5 works 20%.</li>
<li>The item keeps the number you asked for, whatever the roll, when its own random enchantment was already that high. A +6 or higher is given only that way.</li>
<li>With negative Luck, a granted +3 or more comes out as the same number below zero.</li>
<li>For a <strong>quantity</strong> of an item that stacks the game makes a roll from 1 to 6. Asking for fewer than the roll gives that many. Otherwise you get the number that kind of item normally comes in.</li>
<li>Up to 7 candles, or up to 20 arrows, darts, rocks and other missiles, are always given.</li>
<li><strong>Rustproof, fireproof and the other proofings</strong> are granted when Luck is 0 or more, on a weapon or armor whose material can rust, burn, corrode or rot.</li>
<li><strong>Poisoned</strong> is granted when Luck is 0 or more, on arrows, crossbow bolts, darts and shuriken.</li>
<li>A wished-for wand of wishing has no charges. It is <code>(1:-1)</code> 90% of the time and <code>(1:0)</code> the rest. It counts as recharged once, and a wand of wishing explodes when recharged a second time.</li>
<li><a href="#/guide/artifacts/wishing-and-naming">Wishing and naming</a> covers wishes for artifacts.</li>
<li>The Amulet of Yendor comes out as a cheap plastic imitation. The Candelabrum comes out as a candle, the Bell of Opening as a plain bell, the Book of the Dead as a blank spellbook and a magic lamp as an oil lamp.</li>
</ul>
<p class="src">src/objnam.c readobjnam() · src/objnam.c explicitly asking for 1 might · src/objnam.c d.spe > rnd(5) · src/objnam.c d.typ = FAKE_AMULET_OF_YENDOR · src/objnam.c case WAN_WISHING: · src/read.c recharge() · src/zap.c MAXWISHTRY</p>
</GuidePage>
