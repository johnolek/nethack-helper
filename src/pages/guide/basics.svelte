<script module lang="ts">
  export const title = "Basics";
  export const summary = "What the game is, setup, roles, the status line";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="@" color="white">
<h2>What NetHack is</h2>
<ul>
<li>A turn-based dungeon crawler.</li>
<li>First version: 1.3d, July 1987.</li>
<li>Each level is generated at random.</li>
<li>Nothing on the map moves until you act.</li>
<li>Death is permanent.
<ul>
<li>Restoring a saved game deletes the save file.</li>
<li>A character that dies cannot be reloaded.</li>
</ul></li>
</ul>
<h3>To win</h3>
<ul>
<li>Go down through the Dungeons of Doom (25 to 29 levels) and Gehennom below them (20 to 24 levels).</li>
<li>Take the Amulet of Yendor.</li>
<li>Carry it back up past level 1 and through the Elemental Planes.</li>
<li>Offer it to your god on the Astral Plane.</li>
<li>The <a href="#/guide/dungeon/top-to-bottom">Dungeon</a> page lists what is on the way.</li>
</ul>
<p class="src">NetHack · doc/Guidebook.txt once a saved game is restored · dat/dungeon.lua The Dungeons of Doom · doc/Guidebook.txt Offering the Amulet of Yendor to your god</p>

<h2>Versions</h2>
<ul>
<li><strong>NetHack 3.6.7</strong>: the previous release, February 16, 2023.</li>
<li>Many NetHack wiki pages still describe 3.6.</li>
<li>5.0 changes often appear there as notes about NetHack 3.7.0.</li>
<li>The item and monster tables on this site are generated from the 5.0 source code.</li>
</ul>
<h3>NetHack 5.0.0</h3>
<ul>
<li>Released May 2, 2026.</li>
<li>Development began in 2015 and was shared publicly as it happened, under the label NetHack 3.7.</li>
<li>The DevTeam skipped 4.0 and numbered it 5.0 so it could not be confused with existing variants.</li>
<li>Over 3,100 fixes, changes and updated features.</li>
<li>Among them: themed rooms, reworked Gehennom levels, accessibility improvements, an optional tutorial.</li>
<li>Added in 5.0: the wand of stasis, amulets of guarding and flying, the helm of caution, shields of shock resistance and drain resistance, the silver mace, the chain lightning spell, gold dragons, displacer beasts and genetic engineers.</li>
</ul>
<p class="src">dat/history NetHack 5.0.0 was released · doc/fixes5-0-0.txt · NetHack 5.0.0 · Forum:Updating the wiki to 5.0.0</p>

<h3>Where to play</h3>
<ul>
<li><strong>nethack.alt.org</strong> hosts 5.0.0. Games saved there in 3.6.2 to 3.6.7 can still be finished.</li>
<li><strong>hardfought.org</strong> hosts 5.0.0 and many variants.</li>
<li><strong>nethack.app</strong> runs 5.0 in a browser.</li>
<li><strong>Installed locally.</strong> The official site, nethack.org, has 5.0.0 builds for Windows, MS-DOS and Amiga. The source code builds on other systems.</li>
</ul>
<p class="src">Nethack.alt.org · Public server · NetHack 5.0.0#Availability</p>

<h2>Setup</h2>
<ul>
<li>Autopickup is off by default in 5.0. It was on by default before.</li>
<li><a href="#options">Options</a> shows how to turn it on for chosen kinds of item.</li>
<li><code>time</code>: shows the turn count on the status line. Off by default.</li>
<li><code>showexp</code>: shows your experience points. Off by default.</li>
</ul>
<h3>Picking up from a pile</h3>
<ul>
<li><code>menustyle:full</code> (the default), <code>partial</code> or <code>combination</code>: <kbd>,</kbd> opens a menu of every item there.</li>
<li><code>menustyle:traditional</code>: <kbd>,</kbd> first asks which kinds of item to consider.</li>
<li>The answer can include <kbd>B</kbd>, <kbd>U</kbd>, <kbd>C</kbd> and <kbd>X</kbd> for blessed, uncursed, cursed and unknown status.</li>
<li>It then asks about each matching item in turn.</li>
</ul>
<p class="src">doc/fixes5-0-0.txt change default value of autopickup · include/optlist.h NHOPTB(time · src/pickup.c pickup() · src/pickup.c query_classes()</p>

<h2>Options</h2>
<ul>
<li>Options go in the configuration file after <code>OPTIONS=</code>, such as <code>OPTIONS=mention_walls</code>.</li>
<li>One line can hold several, separated by commas.</li>
<li><code>!</code> or <code>no</code> in front of a boolean option turns it off.</li>
<li>A compound option takes its value after a colon.</li>
<li>A persistent option set in the file applies only to games started afterward.</li>
<li><kbd>O</kbd> changes options during play.</li>
<li>The defaults below are 5.0&rsquo;s.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Option</th><th>What it does, and what it costs</th></tr></thead>
<tbody>
<tr><td><code>mention_walls</code></td><td>Says why a run stopped or why a step did nothing, such as <span class="msg">You stop in front of the door.</span> Off by default. Costs a few more messages.</td></tr>
<tr><td><code>runmode:teleport</code></td><td>Draws a run or travel only where it ends. The default, <code>run</code>, redraws every seven or so steps. Costs seeing the way you went.</td></tr>
<tr><td><code>autopickup,</code><br><code>pickup_types:$?!/="+</code></td><td>Turns autopickup on for gold, scrolls, potions, wands, rings, amulets and spellbooks. Unpaid shop goods are never picked up this way. Things you threw are picked up whatever their kind (<code>pickup_thrown</code>). Things you dropped are not (<code>dropped_nopick</code>). Both options are on by default. Walking over a pile takes everything of the listed kinds. Each spellbook weighs 50.</td></tr>
<tr><td><code>pickup_burden:</code><br><code>unencumbered</code></td><td>Asks before a pickup that would make you Burdened or worse. The default, Stressed, asks only before a pickup that would leave you Strained or worse. Costs a question now and then.</td></tr>
<tr><td><code>paranoid_confirmation:</code><br><code>+wand-break</code></td><td>Breaking a wand with <kbd>a</kbd> needs <kbd>yes</kbd> typed out. The <code>+</code> keeps the defaults, <code>pray</code>, <code>trap</code> and <code>swim</code>. A list without <code>+</code> replaces them: <code>paranoid_confirmation:pray wand-break</code> drops the question before stepping onto a known trap and the refusal to walk into water or lava (<code>src/options.c</code>).</td></tr>
<tr><td><code>!implicit_uncursed</code></td><td>Writes &ldquo;uncursed&rdquo; on every item known to be uncursed. By default the word is left out when the rest of the name implies it. Menu colors can then match uncursed items the way they match blessed and cursed ones. Item names get longer.</td></tr>
<tr><td><code>sortloot:full</code></td><td>Sorts inventory menus too. The default, <code>loot</code>, sorts only lists without inventory letters, such as pickup and <code>#loot</code>.</td></tr>
<tr><td><code>disclose:</code><br><code>+i +a +v +g +c +o</code></td><td>When the game ends, shows your inventory (all identified), attributes, kills, genocides, conduct and dungeon overview without asking. The default asks about each, with No as the default answer.</td></tr>
<tr><td><code>autodig</code></td><td>Moving into rock or a wall while wielding a pick-axe or mattock digs. Pressing <kbd>&gt;</kbd> where there are no stairs digs down. Off by default. In Minetown a watchman who sees you dig into a wall or door warns you once. The next time, the Watch turns hostile (<code>src/dig.c</code> <code>watch_dig()</code>).</td></tr>
<tr><td><code>autoquiver</code></td><td>Firing with nothing quivered fills the quiver for you. It does not look at curses, enchantment or quality. Off by default.</td></tr>
<tr><td><code>hilite_status:</code><br><code>hitpoints/&lt;=30%/red/normal</code></td><td>Shows HP in red at 30% or below. Other fields and thresholds use the same form. Works only where the interface draws status colors.</td></tr>
<tr><td><code>number_pad:1</code></td><td>Moves with the digit keys (<kbd>8</kbd> north, <kbd>6</kbd> east and so on). <kbd>5</kbd> is the run prefix. <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> <kbd>u</kbd> become help, jump, kick, loot and untrap. A count needs <kbd>n</kbd> first: <kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd> (<code>src/cmd.c</code> <code>commands_init()</code>).</td></tr>
<tr><td><code>price_quotes</code></td><td>5.0 remembers every buy and sell price a shopkeeper has quoted for each kind of unidentified item. The discoveries list (<kbd>\</kbd>) always shows them. This option adds them wherever the item is named. Off by default. <a href="#/identify">Identify</a> says what the prices mean.</td></tr>
<tr><td><code>autounlock</code></td><td>What happens when you walk into a locked door or <code>#loot</code> a locked box: any of <code>untrap</code>, <code>apply-key</code>, <code>kick</code> (doors only) and <code>force</code> (boxes only), joined with <code>+</code>. The default is <code>apply-key</code>. Forcing with a blade can snap it: an uncursed +0 blade survives 50 failed turns about two times in three. A cursed blade never snaps. Forcing with a blunt weapon wakes nearby monsters. One blunt success in three smashes the box. Each potion stack in it then loses one potion. Each other stack loses one item 1 time in 3 (<code>src/lock.c</code>).</td></tr>
<tr><td><code>fireassist</code>, <code>pushweapon</code></td><td><code>fireassist</code> (on by default): <kbd>f</kbd> with ammunition quivered and no launcher wielded swaps to or wields the launcher first. That takes a move and leaves the launcher in your hands. <code>pushweapon</code> (off by default): wielding something new moves the old weapon to the alternate slot. <kbd>x</kbd> swaps back.</td></tr>
</tbody>
</table>
</div>
<p class="src">include/optlist.h · src/options.c initoptions_init() · doc/Guidebook.txt · src/pickup.c autopick_testobj()</p>

<h2>Picking a role</h2>
<ul>
<li>At the start you choose a role, a race, a gender and an alignment.</li>
<li>Each role allows only some races and alignments.</li>
<li><a href="#/guide/races">Races</a> says what each race changes.</li>
<li>The thirteen roles:<a href="#/role/archeologist">Archeologist</a>, <a href="#/role/barbarian">Barbarian</a>, <a href="#/role/caveman">Caveman</a>, <a href="#/role/healer">Healer</a>, <a href="#/role/knight">Knight</a>, <a href="#/role/monk">Monk</a>, <a href="#/role/priest">Priest</a>, <a href="#/role/rogue">Rogue</a>, <a href="#/role/ranger">Ranger</a>, <a href="#/role/samurai">Samurai</a>, <a href="#/role/tourist">Tourist</a>, <a href="#/role/valkyrie">Valkyrie</a> and <a href="#/role/wizard">Wizard</a>.</li>
<li>Each role&rsquo;s page lists its races, alignments, starting kit, skills and the intrinsics it gains by level.</li>
</ul>
<p class="src">src/role.c const struct Role roles · src/role.c validrace() · src/role.c validalign()</p>

<h2>Buying protection</h2>
<div class="callout fix">
<ul>
<li>A peaceful priest in their own temple sells protection, whatever their alignment.</li>
<li><code>#chat</code> to them while you carry gold and they ask a question such as <span class="msg">How much will you offer (suggested: 200 or 400)?</span></li>
<li>Paying the first number buys a spell of clairvoyance.</li>
<li>Paying the second number buys protection, which lowers your AC.</li>
<li><strong>The formula</strong> (<code>src/priest.c</code>):
<ul>
<li>Base = highest XL reached &times; a random 150&ndash;250, re-rolled at every <code>#chat</code>.</li>
<li>Multiplier = gold carried &divide; (3 &times; base), rounded down, at least 1.</li>
<li>Gold inside a bag does not count.</li>
<li>The prompt shows base &times; multiplier and twice that.</li>
</ul></li>
<li>What an offer buys:
<ul>
<li>From the second number up to just under three times the first: protection.</li>
<li>Each 2 &times; base of the offer adds AC: 2 to 4 points the first time you get protection, then 1 point each.</li>
<li>From 9 points on, each further point comes only 1 time in N, where N is the points you already have.</li>
<li>Protection stops at 20 points.</li>
<li>Three times the first number or more: no AC.</li>
</ul></li>
<li>Refusing a priest raises that priest&rsquo;s range by 40 for the rest of the game.
<ul>
<li>A refusal is an offer of 0, or less than the first number while you carry more than twice your offer.</li>
<li>Offering 0 to a priest of your own alignment also costs 1 point of alignment.</li>
</ul></li>
<li>At XL 9 with a multiplier of 1, protection costs 2,700&ndash;4,500 gold.</li>
<li>Each level adds 300&ndash;500.</li>
<li>In 3.6.7 the price was 400 &times; your level.</li>
</ul>
</div>
<p class="src">src/priest.c priest_talk() · src/hack.c money_cnt() · Aligned cleric</p>

<h2>Keys you need first</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Key</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>h</kbd><kbd>j</kbd><kbd>k</kbd><kbd>l</kbd> <kbd>y</kbd><kbd>u</kbd><kbd>b</kbd><kbd>n</kbd></td><td>Move left, down, up, right and the four diagonals. With <code>number_pad</code> on, the digit keys move instead.</td></tr>
<tr><td><kbd>;</kbd></td><td>Describes what is on a square you pick, including whether a monster is peaceful or tame.</td></tr>
<tr><td><kbd>i</kbd></td><td>Inventory.</td></tr>
<tr><td><kbd>,</kbd></td><td>Pick up.</td></tr>
<tr><td><kbd>F</kbd> then a direction</td><td>Attacks that square even if you see nothing there.</td></tr>
<tr><td><kbd>m</kbd> then a direction</td><td>Moves without attacking.</td></tr>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>Go up or down stairs.</td></tr>
<tr><td><kbd>s</kbd></td><td>Search the squares next to you for hidden doors, traps and monsters. Takes one turn.</td></tr>
<tr><td><kbd>E</kbd></td><td>Engrave.</td></tr>
<tr><td><kbd>S</kbd></td><td>Save and quit.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd></td><td>Show previous messages.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>The rest are on the <a href="#/commands">Commands</a> page.</li>
<li><a href="#/commands/getting-around-quickly">Getting around quickly</a> compares running and travel.</li>
</ul>
<p class="src">dat/hh farlook · src/pager.c lookat() · src/detect.c dosearch0()</p>

<h2>Starting out</h2>
<h3>Looking around</h3>
<ul>
<li><kbd>i</kbd> lists your inventory.</li>
<li><kbd>;</kbd> then a map position names what is shown there and whether a monster is peaceful or tame.</li>
<li>5.0 offers a short tutorial when a new game starts.</li>
</ul>
<p class="src">src/pager.c doquickwhatis() · src/allmain.c maybe_do_tutorial()</p>
<h3>Level layout</h3>
<ul>
<li><span class="g c-gray">#</span> is a corridor.</li>
<li><span class="g c-brown">+</span> is a door or a spellbook.</li>
<li><span class="g c-white">&gt;</span> is a staircase down.</li>
<li>An object lying on the stairs hides the <span class="g c-white">&gt;</span>.</li>
<li>Secret doors and secret corridors look like wall or rock until searching finds them.</li>
<li>The Gnomish Mines branch off from dungeon level 2, 3 or 4. That level has a second staircase down.</li>
<li><kbd>Ctrl</kbd>+<kbd>D</kbd> kicks.</li>
<li>A kick can break open a locked door.</li>
<li>Breaking a shop door makes the shopkeeper demand payment.</li>
<li>A shopkeeper you cannot pay, or refuse to pay, gets angry.</li>
<li>A count before <kbd>s</kbd> searches for that many turns: <kbd>2</kbd><kbd>0</kbd><kbd>s</kbd> searches for 20 turns.</li>
<li>With <code>number_pad</code> on: <kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>.</li>
</ul>
<p class="src">dat/dungeon.lua The Gnomish Mines · src/dokick.c kick_door() · src/shk.c pay_for_damage()</p>

<h2>Reading the status lines</h2>
<ul>
<li><strong>HP</strong>: hit points.</li>
<li><strong>Pw</strong>: spell power.</li>
<li><strong>AC</strong>: armor class. Lower AC makes you harder to hit. Below 0 it also cuts damage:
<ul>
<li>Each melee hit you take loses a random 1 to |AC| damage, but always does at least 1. At AC &minus;9 that is 1&ndash;9 off every hit.</li>
<li>Below 0, AC also counts for a random 1 to |AC| when a monster rolls to hit you, rather than its full value.</li>
<li>Breath, spells, wand rays, thrown or fired missiles and traps get no damage reduction. AC only affects whether missiles and rays hit.</li>
</ul></li>
<li><strong>Xp</strong>: experience level.</li>
<li><strong>$</strong>: gold carried.</li>
<li>Your alignment (Lawful, Neutral or Chaotic) is shown.
<ul>
<li><kbd>Ctrl</kbd>+<kbd>X</kbd> shows it with your god and other basics.</li>
<li>Your alignment <em>record</em> is hidden.</li>
<li>Enlightenment and a stethoscope applied to yourself show the record.</li>
</ul></li>
<li><strong>Dlvl</strong>: depth from the top of the dungeon. Side branches count the same way.</li>
<li>Hungry, Weak and Fainting appear as your nutrition runs low.
<ul>
<li>Weak: Strength is 1 lower until you eat.</li>
<li>Fainting: you pass out now and then.</li>
<li>Satiated: you are full.</li>
</ul></li>
<li><strong>Burdened</strong>, Stressed, Strained and Overtaxed cut your speed by &frac14;, &frac12;, &frac34; and &frac78;.</li>
<li>Overloaded: you cannot move.</li>
<li>The game shows no item weights. The <a href="#/items">All items</a> table lists them.</li>
<li>Conf, Stun, Blind, Hallu and similar words are conditions.</li>
<li>Conditions from a potion, spell or attack wear off after a number of turns.</li>
</ul>
<p class="src">src/botl.c describe_level() · src/insight.c attributes_enlightenment() · src/allmain.c u_calc_moveamt() · src/hack.c carrying_too_much()</p>

<h2>Hunger in numbers</h2>
<ul>
<li>You start with 900 nutrition.</li>
<li>It drops by 1 each turn, moving or waiting.</li>
<li>Each melee attack costs 1 more.</li>
<li>Worn rings and amulets, regeneration, Hunger, Conflict and being Stressed or worse cost extra.</li>
<li>Fainting lasts 10 turns plus 1 per 10 nutrition below 0.</li>
<li>Below &minus;(100 + 10 &times; Con) you starve.</li>
<li>Starting a meal while Satiated and passing 2000 nutrition chokes you to death.</li>
<li>If you do not need to breathe, or 1 time in 20, you vomit instead.</li>
<li>A food ration is 800 nutrition.</li>
<li>A prayer that fixes your hunger sets nutrition back to 900.</li>
</ul>
<h3>What the status line shows</h3>
<ul>
<li>Hungry: 150 or less.</li>
<li>Weak: 50 or less.</li>
<li>Fainting: 0 or less.</li>
<li>Satiated: above 1000.</li>
</ul>
<p class="src">src/eat.c gethungry() · src/eat.c newuhs() · src/eat.c choke() · src/pray.c fix_worst_trouble()</p>
</GuidePage>
