<script module lang="ts">
  export const title = "Combat";
  export const summary = "How to-hit, damage and armor class are worked out";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph=")" color="cyan">
  {#snippet lead()}How the game decides whether a blow lands and how much it hurts, for you and for the monster.{/snippet}

<h2>Whether you hit</h2>
<p>The game adds up a number and rolls a 20-sided die. You hit when the number is higher than the roll.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Part</th><th class="num">Amount</th></tr></thead>
<tbody>
<tr><td>Base</td><td class="num">1</td></tr>
<tr><td>Your experience level</td><td class="num">+ level</td></tr>
<tr><td>The monster&rsquo;s armor class</td><td class="num">+ AC</td></tr>
<tr><td>Strength and Dexterity</td><td class="num"><a href="#/guide/character/strength">see the tables</a></td></tr>
<tr><td>Luck</td><td class="num">+1 for every 3 points, rounded up; minus the same for bad Luck</td></tr>
<tr><td>Rings of increase accuracy</td><td class="num">+ their enchantment</td></tr>
<tr><td>The weapon&rsquo;s enchantment and its own to-hit bonus</td><td class="num">+ both</td></tr>
<tr><td>Your skill with the weapon</td><td class="num">&minus;4 unskilled, 0 basic, +2 skilled, +3 expert</td></tr>
<tr><td>Monster is stunned, fleeing or asleep</td><td class="num">+2 each</td></tr>
<tr><td>Monster cannot move</td><td class="num">+4</td></tr>
<tr><td>Blessed weapon against a monster that hates blessings</td><td class="num">+2</td></tr>
<tr><td>Spear against a monster it skewers well</td><td class="num">+2</td></tr>
<tr><td>You are Burdened, Stressed, Strained, Overtaxed</td><td class="num">&minus;1, &minus;3, &minus;5, &minus;7</td></tr>
<tr><td>You are caught in a trap</td><td class="num">&minus;3</td></tr>
</tbody>
</table>
</div>
<ul>
<li>A monster&rsquo;s AC is on its card. A lower AC is harder to hit.</li>
<li>Bare hands use their own skill: +1 at basic up to +3 at grand master. Martial arts: +3 at basic up to +7 at grand master.</li>
<li>An artifact adds its own bonus. See <a href="#/guide/artifacts/weapons">Artifacts</a>.</li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/weapon.c hitval() · src/weapon.c weapon_hit_bonus() · src/weapon.c abon()</p>

<h2>How much damage</h2>
<ul>
<li>The weapon&rsquo;s die. Each weapon has one for small monsters and one for large. Both are in the <a href="#/items/weapon">weapon table</a>.</li>
<li>Plus the weapon&rsquo;s enchantment.</li>
<li>Plus your <a href="#/guide/character/strength">Strength bonus</a>. A two-handed weapon in melee uses one and a half times the bonus. Ammunition fired from a launcher gets none.</li>
<li>Plus rings of increase damage.</li>
<li>Plus skill: &minus;2 unskilled, 0 basic, +1 skilled, +2 expert.</li>
<li>Plus d4 for a blessed weapon against a monster that hates blessings.</li>
<li>Plus d4 for an axe against a wooden monster.</li>
<li>Plus d20 for silver against a monster that hates silver.</li>
<li>Minus 1 for each level of rust or corrosion, whichever is worse. The result is at least 1.</li>
<li>A leather or softer weapon does nothing to a thick-skinned monster.</li>
</ul>
<p class="src">src/weapon.c dmgval() · src/weapon.c weapon_dam_bonus() · src/weapon.c dbon() · src/uhitm.c for dual attacks, udaminc applies to both</p>

<h2>Two weapons</h2>
<ul>
<li><code>#twoweapon</code> (<kbd>X</kbd>) fights with your wielded weapon and your alternate weapon together. Each attack rolls for both.</li>
<li>It needs two one-handed weapons and no shield. Only some roles can do it.</li>
<li>The skill used is the lower of two-weapon combat and the weapon&rsquo;s own.</li>
<li>To hit: &minus;9 unskilled, &minus;7 basic, &minus;5 skilled, &minus;3 expert.</li>
<li>Damage: &minus;3 unskilled, &minus;1 basic, 0 skilled, +1 expert.</li>
<li>Each hit uses three quarters of your Strength bonus.</li>
</ul>
<p class="src">src/wield.c can_twoweapon() · src/weapon.c weapon_hit_bonus() · src/weapon.c weapon_dam_bonus() · src/uhitm.c for dual attacks, 3/4 of the strength bonus is used</p>

<h2>Riding</h2>
<ul>
<li>To hit while riding: &minus;2 with riding unskilled, &minus;1 at basic, no change at skilled or expert.</li>
<li>Fighting with two weapons while riding costs another &minus;2 to hit.</li>
<li>Damage while riding: +1 at skilled, +2 at expert.</li>
</ul>
<p class="src">src/weapon.c weapon_hit_bonus() · src/weapon.c Riding gives some thrusting damage</p>

<h2>Your armor class</h2>
<ul>
<li>AC starts at 10 and goes down as you add armor. Lower is better.</li>
<li>Each piece of armor takes off its base value plus its enchantment. Rust or other damage gives back up to its base value.</li>
<li>Rings of protection take off their enchantment.</li>
<li>Protection bought from a priest and the protection spell take off their amount.</li>
<li>A monster hits you when 10 + its level + your AC is higher than a roll of a 20-sided die.</li>
<li>When your AC is below zero, that sum uses a random number from &minus;1 down to your AC in its place.</li>
<li>With AC below zero, each hit that lands also does less damage: 1 up to the size of your AC, and never less than 1 in total.</li>
<li>Breath, spells, wand rays, thrown or fired missiles and traps get no damage reduction. AC only affects whether missiles and rays hit.</li>
<li>The monster gets +4 while you are helpless and &minus;2 when it cannot see you or is trapped.</li>
<li>A monster with several attacks rolls a larger die for each one after the first.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · include/hack.h ARM_BONUS · include/hack.h AC_VALUE · src/mhitu.c Work out the armor class differential · src/mhitu.c mattacku() · src/mthrowu.c thitu() · src/zap.c zhitu()</p>
</GuidePage>
