<script module lang="ts">
  export const title = "Magic";
  export const summary = "Spell failure rate, energy, spell memory, wishes";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import WishBuilder from "../../components/WishBuilder.svelte";
</script>

<GuidePage {title} glyph="+" color="magenta">
  {#snippet lead()}How casting a spell works, and what a wish can give you.{/snippet}

<h2>Spellcasting</h2>
<ul>
<li>Learning a spell from its book is covered under <a href="#/items/spellbook/learning-and-casting">Learning and casting</a>.</li>
<li><kbd>Z</kbd> lists the spells you know with each one&rsquo;s failure rate and how much of its memory is left.</li>
<li>Each role&rsquo;s page lists its casting numbers: base, shield, armor, casting attribute and special spell.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/spell.c spellretention()</p>

<h3>Failure rate</h3>
<p>The game works out a penalty, then a chance, then combines them.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Penalty from</th><th class="num">Amount</th></tr></thead>
<tbody>
<tr><td>Your role</td><td class="num">+ the role&rsquo;s base</td></tr>
<tr><td>Metal body armor</td><td class="num">+ the role&rsquo;s armor number, or half of it under a robe</td></tr>
<tr><td>A robe with no metal body armor</td><td class="num">&minus; the role&rsquo;s armor number</td></tr>
<tr><td>Any shield</td><td class="num">+ the role&rsquo;s shield number</td></tr>
<tr><td>Metal helmet</td><td class="num">+4</td></tr>
<tr><td>Metal gloves</td><td class="num">+6</td></tr>
<tr><td>Metal boots</td><td class="num">+2</td></tr>
<tr><td>Wielded quarterstaff</td><td class="num">&minus;3</td></tr>
<tr><td>The role&rsquo;s special spell</td><td class="num">+ the role&rsquo;s special number, which is negative</td></tr>
<tr><td>Healing, extra healing, cure blindness, cure sickness, restore ability, remove curse</td><td class="num">+ the role&rsquo;s healing number</td></tr>
</tbody>
</table>
</div>
<ul>
<li>The penalty is capped at 20.</li>
<li>The chance starts at 5.5 &times; your casting attribute.</li>
<li>Difficulty = 4 &times; (spell level &minus; 1) &minus; 6 &times; skill &minus; experience level &divide; 3 &minus; 1. Skill counts 0 for unskilled, 1 for basic, 2 for skilled, 3 for expert.</li>
<li>Difficulty above zero: the chance drops by the square root of (900 &times; difficulty + 2000). That is 53 at difficulty 1 and 74 at difficulty 4.</li>
<li>Difficulty at or below zero: the chance rises by up to 20.</li>
<li>The chance is held between 0 and 120.</li>
<li>A shield heavier than a small shield then cuts the chance to a quarter, or to half for the role&rsquo;s special spell.</li>
<li>Success % = chance &times; (20 &minus; penalty) &divide; 15 &minus; penalty, held between 0 and 100. The failure rate is 100 minus that.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/spell.c uarmhbon</p>

<h3>What a cast costs</h3>
<ul>
<li>Energy: 5 per spell level.</li>
<li>Nutrition: twice the energy. Detect food costs none.</li>
<li>A failed cast still costs half the energy.</li>
<li>You cannot cast with nutrition at 10 or less, with Strength below 4, or while Overtaxed or worse.</li>
<li>Without enough energy: <span class="msg">You don&rsquo;t have enough energy to cast that spell.</span> No turn passes.</li>
</ul>
<p class="src">src/spell.c spelleffects_check() · include/spell.h SPELL_LEV_PW</p>

<h3>Getting energy back</h3>
<ul>
<li>You regain energy once every (38 &minus; experience level) &times; 2 &divide; 3 turns: every 24 turns at level 1, every 12 at level 20, every 5 at level 30.</li>
<li>Each time you gain 1 up to (Wisdom + Intelligence) &divide; 15 + 1.</li>
<li>Nothing comes back while you are Stressed or worse.</li>
<li>Energy regeneration gives that amount every turn.</li>
<li>Maximum energy grows at each new experience level. See <a href="#/guide/races/hit-points-and-energy">Hit points and energy</a>.</li>
</ul>
<p class="src">src/allmain.c regen_pw() · src/exper.c newpw()</p>

<h3>Spell memory</h3>
<ul>
<li>A spell is remembered for 20,000 turns from when you last read its book.</li>
<li>Casting gives a warning as it fades:
<ul>
<li>2,000 turns or less: <span class="msg">Your recall of this spell is gradually fading.</span></li>
<li>1,000 or less: <span class="msg">Your knowledge of this spell is growing faint.</span></li>
<li>500 or less: <span class="msg">You have difficulty remembering the spell.</span></li>
<li>100 or less: <span class="msg">You strain to recall the spell.</span></li>
</ul></li>
<li>Casting a forgotten spell gives <span class="msg">Your knowledge of this spell is twisted.</span> It backfires and drains 1 up to the spell&rsquo;s cost in energy.</li>
</ul>
<p class="src">src/spell.c spelleffects_check() · src/spell.c KEEN · src/spell.c spell_backfire()</p>

<h2>Wishes</h2>
<WishBuilder />
<h3>Where they come from</h3>
<ul>
<li>A wand of wishing. One is in the <a href="#/guide/endgame/the-castle">Castle</a>.</li>
<li>A djinni from a <a href="#/guide/items/things-you-meet-early">magic lamp</a> or a <a href="#/guide/items/drinking-unknown-potions">smoky potion</a>.</li>
<li>A water demon from a <a href="#/guide/dungeon/fountains">fountain</a>.</li>
<li>Sitting on a <a href="#/guide/dungeon/thrones">throne</a>.</li>
<li>Picking up the Amulet of Yendor for the first time.</li>
</ul>
<p class="src">src/zap.c makewish() · src/allmain.c The Amulet is bestowing a wish upon you!</p>

<h3>What you can ask for</h3>
<ul>
<li>You type the item as the game would name it: <code>2 blessed scrolls of charging</code>, <code>blessed +2 gray dragon scale mail</code>.</li>
<li>Text the game cannot read gets another try, five in all. Typing <code>nothing</code> gives up the wish without using an item.</li>
<li><strong>Blessed or cursed:</strong> you get what you ask for when Luck is 0 or more. With negative Luck, &ldquo;blessed&rdquo; and &ldquo;uncursed&rdquo; both come out cursed.</li>
<li><strong>Enchantment</strong> on weapons, armor and charged rings: the game rolls 1 to 5. Asking for more than the roll gives +0. So +2 works 4 times in 5, +3 works 3 in 5 and +5 works 1 in 5.</li>
<li>The number is kept whatever the roll when the item&rsquo;s own random enchantment was already that high. That is the one way +6 or more is given.</li>
<li>With negative Luck, a granted +3 or more comes out as the same number below zero.</li>
<li><strong>Quantity</strong> on items that stack: the game rolls 1 to 6. Asking for fewer than the roll gives that many. Otherwise you get what one item of that kind normally comes as.</li>
<li>Up to 7 candles, or up to 20 arrows, darts, rocks and other missiles, are always given.</li>
<li><strong>Rustproof</strong> and its like are granted when Luck is 0 or more, on a weapon or armor whose material can rust, burn, corrode or rot.</li>
<li><strong>Poisoned</strong> is granted when Luck is 0 or more, on arrows, crossbow bolts, darts and shuriken.</li>
<li>A wished-for wand of wishing has no charges: <code>(1:-1)</code> 9 times in 10, <code>(1:0)</code> otherwise. It counts as recharged once, and a wand of wishing explodes when recharged a second time.</li>
<li><strong>Artifacts:</strong> see <a href="#/guide/artifacts/wishing-and-naming">Wishing and naming</a>.</li>
<li>The Amulet of Yendor comes out as a cheap plastic imitation. The Candelabrum comes out as a candle, the Bell of Opening as a plain bell, the Book of the Dead as a blank spellbook and a magic lamp as an oil lamp.</li>
</ul>
<p class="src">src/objnam.c readobjnam() · src/objnam.c explicitly asking for 1 might · src/objnam.c d.spe > rnd(5) · src/objnam.c d.typ = FAKE_AMULET_OF_YENDOR · src/objnam.c case WAN_WISHING: · src/read.c recharge() · src/zap.c MAXWISHTRY</p>
</GuidePage>
