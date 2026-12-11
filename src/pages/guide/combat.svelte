<script module lang="ts">
  export const title = "Combat";
  export const summary = "How to-hit, damage and AC are worked out";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph=")" color="cyan">
  {#snippet lead()}How the game decides whether a blow lands and how much it hurts, for you and for the monster.{/snippet}

<h2>Whether you hit</h2>
<p>The game adds up a to-hit number and makes a roll from 1 to 20. You hit when the number is higher than the roll.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Part</th><th class="num">Amount</th></tr></thead>
<tbody>
<tr><td>Base</td><td class="num">1</td></tr>
<tr><td>Your experience level</td><td class="num">+ level</td></tr>
<tr><td>The monster&rsquo;s AC</td><td class="num">+ AC</td></tr>
<tr><td>Strength and Dexterity</td><td class="num"><a href="#/guide/character/strength">see the tables</a></td></tr>
<tr><td>Luck</td><td class="num">+1 for every 3 points of Luck, rounded up. Bad Luck takes off the same.</td></tr>
<tr><td>Rings of increase accuracy</td><td class="num">+ their enchantment</td></tr>
<tr><td>The weapon&rsquo;s enchantment and its own to-hit bonus</td><td class="num">+ both</td></tr>
<tr><td>Your skill with the weapon</td><td class="num">&minus;4 unskilled, 0 basic, +2 skilled, +3 expert</td></tr>
<tr><td>The monster is stunned, fleeing or asleep</td><td class="num">+2 each</td></tr>
<tr><td>The monster cannot move</td><td class="num">+4</td></tr>
<tr><td><span class="blessed">Blessed</span> weapon against a monster that hates blessings</td><td class="num">+2</td></tr>
<tr><td>Spear against a xorn, dragon, jabberwock, naga or giant (any <span class="g">X</span>, <span class="g">D</span>, <span class="g">J</span>, <span class="g">N</span> or <span class="g">H</span>)</td><td class="num">+2</td></tr>
<tr><td>You are Burdened, Stressed, Strained or Overtaxed</td><td class="num">&minus;1, &minus;3, &minus;5, &minus;7</td></tr>
<tr><td>You are caught in a trap</td><td class="num">&minus;3</td></tr>
</tbody>
</table>
</div>
<ul>
<li>A monster&rsquo;s AC is on its card. A lower AC is harder to hit.</li>
<li>Bare hands use their own skill, from +1 at basic to +3 at grand master. Martial arts give +3 at basic and up to +7 at grand master.</li>
<li>An artifact adds its own bonus. See <a href="#/guide/artifacts/weapons">Artifacts</a>.</li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/weapon.c hitval() · src/weapon.c weapon_hit_bonus() · src/weapon.c abon()</p>

<h2>How much damage</h2>
<p>The game adds these parts together.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Part</th><th class="num">Amount</th></tr></thead>
<tbody>
<tr><td>The weapon&rsquo;s damage die</td><td class="num">one die for small monsters and one for large, both in the <a href="#/items/weapon">weapon table</a></td></tr>
<tr><td>The weapon&rsquo;s enchantment</td><td class="num">+ enchantment</td></tr>
<tr><td>Your <a href="#/guide/character/strength">Strength bonus</a></td><td class="num">+ the bonus</td></tr>
<tr><td>A two-handed weapon in melee</td><td class="num">one and a half times the Strength bonus</td></tr>
<tr><td>Ammunition fired from a launcher</td><td class="num">no Strength bonus</td></tr>
<tr><td>Rings of increase damage</td><td class="num">+ their enchantment</td></tr>
<tr><td>Your skill with the weapon</td><td class="num">&minus;2 unskilled, 0 basic, +1 skilled, +2 expert</td></tr>
<tr><td><span class="blessed">Blessed</span> weapon against a monster that hates blessings</td><td class="num">+1d4</td></tr>
<tr><td>Axe against a wooden monster</td><td class="num">+1d4</td></tr>
<tr><td>Silver against a monster that hates silver</td><td class="num">+1d20</td></tr>
<tr><td>Each level of rust or corrosion, whichever is worse</td><td class="num">&minus;1</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Rust and corrosion leave the weapon&rsquo;s damage at 1 or more.</li>
<li>A leather or softer weapon does no damage to a thick-skinned monster.</li>
</ul>
<p class="src">src/weapon.c dmgval() · src/weapon.c weapon_dam_bonus() · src/weapon.c dbon() · src/uhitm.c for dual attacks, udaminc applies to both</p>

<h2>Two weapons</h2>
<ul>
<li><code>#twoweapon</code> (<kbd>X</kbd>) fights with your wielded weapon and your alternate weapon together. Each attack rolls for both.</li>
<li>It needs two one-handed weapons and no shield. Only some roles can do it.</li>
<li>The game uses the lower of your two-weapon combat skill and your skill with the weapon.</li>
<li>The to-hit bonus is &minus;9 at unskilled, &minus;7 at basic, &minus;5 at skilled and &minus;3 at expert.</li>
<li>The damage bonus is &minus;3 at unskilled, &minus;1 at basic, 0 at skilled and +1 at expert.</li>
<li>Each hit uses three quarters of your Strength bonus.</li>
</ul>
<p class="src">src/wield.c can_twoweapon() · src/weapon.c weapon_hit_bonus() · src/weapon.c weapon_dam_bonus() · src/uhitm.c for dual attacks, 3/4 of the strength bonus is used</p>

<h2>Riding</h2>
<ul>
<li>Riding takes 2 off your to-hit number when your riding skill is unskilled and 1 at basic. Skilled and expert riding take nothing off.</li>
<li>Fighting with two weapons while riding takes 2 more off your to-hit number.</li>
<li>Riding adds 1 damage at skilled and 2 at expert.</li>
</ul>
<p class="src">src/weapon.c weapon_hit_bonus() · src/weapon.c Riding gives some thrusting damage</p>

<h2>Your armor class</h2>
<ul>
<li>Your AC starts at 10 and goes down as you add armor. A lower AC makes you harder to hit.</li>
<li>Each piece of armor takes off its base value plus its enchantment. Rust or other damage gives back up to its base value.</li>
<li>Rings of protection take off their enchantment.</li>
<li>Protection bought from a priest and the protection spell take off their amount.</li>
<li>A monster hits you when 10 + its level + your AC is higher than a roll from 1 to 20.</li>
<li>When your AC is below zero, the sum uses a random number from &minus;1 down to your AC. At AC &minus;5 that is a number from &minus;1 to &minus;5.</li>
<li>With AC below zero, each hit that lands also does less damage. At AC &minus;5 the game takes off a roll from 1 to 5. The hit still does at least 1.</li>
<li>Breath, spells, wand rays, thrown or fired missiles and traps do their full damage at any AC. AC still decides whether a missile or a ray hits you.</li>
<li>The monster&rsquo;s sum gains 4 while you are helpless. It loses 2 when the monster cannot see you and 2 when the monster is trapped.</li>
<li>A monster with several attacks rolls from 1 to 21 for its second attack and from 1 to 22 for its third. Each later attack rolls 1 higher again.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · include/hack.h ARM_BONUS · include/hack.h AC_VALUE · src/mhitu.c Work out the armor class differential · src/mhitu.c mattacku() · src/mthrowu.c thitu() · src/zap.c zhitu()</p>
</GuidePage>
