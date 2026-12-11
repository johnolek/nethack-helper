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
<li><a href="#/items/spellbook/learning-and-casting">Learning and casting</a> covers learning a spell from its book.</li>
<li><kbd>Z</kbd> lists the spells you know with each one&rsquo;s failure rate and how much of its memory is left.</li>
<li>Each role&rsquo;s page lists its casting numbers: base, shield, armor, casting attribute and special spell.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/spell.c spellretention()</p>

<h3>Failure rate</h3>
<p>The failure rate is built from two numbers. The penalty comes from your role and what you wear. The chance comes from your casting attribute and the spell&rsquo;s difficulty.</p>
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
<li>When difficulty is above zero, the chance drops by the square root of (900 &times; difficulty + 2000). That is 53 at difficulty 1 and 74 at difficulty 4.</li>
<li>When difficulty is zero or less, the chance rises by up to 20.</li>
<li>The chance is held between 0 and 120.</li>
<li>A shield heavier than a small shield then cuts the chance to a quarter, or to half for the role&rsquo;s special spell.</li>
<li>Success % = chance &times; (20 &minus; penalty) &divide; 15 &minus; penalty, held between 0 and 100. The failure rate is 100 minus that.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/spell.c uarmhbon</p>

<h3>What a cast costs</h3>
<ul>
<li>A cast costs 5 energy (Pw on the status line) per spell level.</li>
<li>A cast also costs twice its energy in nutrition. Detect food costs no nutrition.</li>
<li>A failed cast still costs half the energy.</li>
<li>You cannot cast with nutrition at 10 or less, with Strength below 4, or while Overtaxed or worse.</li>
<li>Without enough energy the game says <span class="msg">You don&rsquo;t have enough energy to cast that spell.</span> and no turn passes.</li>
</ul>
<p class="src">src/spell.c spelleffects_check() · include/spell.h SPELL_LEV_PW</p>

<h3>Getting energy back</h3>
<ul>
<li>A character who is not a Wizard regains energy once every 24 turns at experience level 1, every 12 at level 20 and every 5 at level 30. The gap is (38 &minus; experience level) &times; 2 &divide; 3 turns, rounded down.</li>
<li>A <a href="#/role/wizard">Wizard</a> regains energy more often.</li>
<li>Each time you gain a roll from 1 to (Wisdom + Intelligence) &divide; 15 + 1.</li>
<li>Nothing comes back while you are Stressed or worse.</li>
<li>Energy regeneration gives that amount every turn.</li>
<li>Maximum energy grows at each new experience level. See <a href="#/guide/races/hit-points-and-energy">Hit points and energy</a>.</li>
</ul>
<p class="src">src/allmain.c regen_pw() · src/exper.c newpw()</p>

<h3>Spell memory</h3>
<ul>
<li>A spell is remembered for 20,000 turns from when you last read its book.</li>
<li>Casting a spell that is fading gives a warning.
<ul>
<li>With 2,000 turns or less left, the game says <span class="msg">Your recall of this spell is gradually fading.</span></li>
<li>With 1,000 or less left, it says <span class="msg">Your knowledge of this spell is growing faint.</span></li>
<li>With 500 or less left, it says <span class="msg">You have difficulty remembering the spell.</span></li>
<li>With 100 or less left, it says <span class="msg">You strain to recall the spell.</span></li>
</ul></li>
<li>Casting a forgotten spell gives <span class="msg">Your knowledge of this spell is twisted.</span> The spell backfires and drains a roll from 1 to its cost in energy.</li>
</ul>
<p class="src">src/spell.c spelleffects_check() · src/spell.c KEEN · src/spell.c spell_backfire()</p>

<h2>Wishes</h2>
<WishBuilder />
<h3>Where they come from</h3>
<ul>
<li>Zapping a wand of wishing grants a wish. One such wand is in the <a href="#/guide/endgame/the-castle">Castle</a>.</li>
<li>A djinni from a <a href="#/guide/items/things-you-meet-early">magic lamp</a> or a <a href="#/guide/items/drinking-unknown-potions">smoky potion</a> can grant one.</li>
<li>A water demon from a <a href="#/guide/dungeon/fountains">fountain</a> can grant one.</li>
<li>Sitting on a <a href="#/guide/dungeon/thrones">throne</a> can grant one.</li>
<li>Picking up the Amulet of Yendor for the first time grants one.</li>
</ul>
<p class="src">src/zap.c makewish() · src/allmain.c The Amulet is bestowing a wish upon you!</p>

<h3>What you can ask for</h3>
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
