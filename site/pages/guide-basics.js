/* NetHack helper: the basics guide page (#/guide/basics). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/basics", { title: "Basics", route: "guide/basics", summary: "What the game is, setup, roles, the status line",
  html: String.raw`
<h1><span class="g c-white">@</span>Basics</h1>
<p class="lead">What the game is, which version you are playing, how to set it up, and how to read the screen.</p>

<h2>What NetHack is</h2>
<p>NetHack is a turn-based dungeon crawler. Its first version, 1.3d, came out in July 1987. Each level is generated at random. Nothing on the map moves until you act.</p>
<p>Death is permanent. Restoring a saved game deletes the save file. A character that dies cannot be reloaded.</p>
<p>To win, you go down through the Dungeons of Doom (25 to 29 levels) and Gehennom below them (20 to 24 levels) and take the Amulet of Yendor. You carry it back up past level 1, through the Elemental Planes, and offer it to your god on the Astral Plane. The <a href="#/guide/dungeon/top-to-bottom">Dungeon</a> page lists what is on the way.</p>
<p class="src">NetHack · doc/Guidebook.txt once a saved game is restored · dat/dungeon.lua The Dungeons of Doom · doc/Guidebook.txt Offering the Amulet of Yendor to your god</p>

<h2>Versions</h2>
<ul>
<li><strong>NetHack 5.0.0</strong> was released on May 2, 2026. Its development began in 2015 and was shared publicly as it happened, under the label NetHack 3.7. The DevTeam numbered the release 5.0 rather than 4.0 so it could not be confused with existing variants. It contains over 3,100 fixes, changes and updated features. Among them are themed rooms, reworked Gehennom levels, accessibility improvements and an optional tutorial.</li>
<li><strong>NetHack 3.6.7</strong>, released on February 16, 2023, is the previous release.</li>
<li>Many NetHack wiki pages still describe 3.6. Changes that arrived in 5.0 often appear there as notes about NetHack 3.7.0.</li>
<li>The item and monster tables on this site are generated from the 5.0 source code. They include what 5.0 added: the wand of stasis, amulets of guarding and flying, the helm of caution, shields of shock resistance and drain resistance, the silver mace, the chain lightning spell, gold dragons, displacer beasts and genetic engineers.</li>
</ul>
<p class="src">dat/history NetHack 5.0.0 was released · doc/fixes5-0-0.txt · NetHack 5.0.0 · Forum:Updating the wiki to 5.0.0</p>

<h3>Where to play</h3>
<ul>
<li><strong>nethack.alt.org</strong> hosts 5.0.0. Games saved there in 3.6.2 to 3.6.7 can still be finished.</li>
<li><strong>hardfought.org</strong> hosts 5.0.0 and many variants.</li>
<li><strong>nethack.app</strong> runs 5.0 in a browser.</li>
<li><strong>Installed locally.</strong> The official site, nethack.org, offers 5.0.0 builds for Windows, MS-DOS and Amiga. The source code builds on other systems.</li>
</ul>
<p class="src">Nethack.alt.org · Public server · NetHack 5.0.0#Availability</p>

<h2>Setup</h2>
<ul>
<li>Autopickup is off by default in 5.0. It was on by default before. <a href="#options">Options</a> shows how to turn it on for chosen kinds of item.</li>
<li>The <code>time</code> option shows the turn count on the status line. <code>showexp</code> shows your experience points. Both are off by default.</li>
<li>With the default <code>menustyle:full</code>, and with <code>partial</code> or <code>combination</code>, <kbd>,</kbd> on a pile opens a menu of every item there. With <code>menustyle:traditional</code>, <kbd>,</kbd> first asks which kinds of item to consider. The answer can include <kbd>B</kbd>, <kbd>U</kbd>, <kbd>C</kbd> and <kbd>X</kbd> for blessed, uncursed, cursed and unknown status. It then asks about each matching item in turn.</li>
</ul>
<p class="src">doc/fixes5-0-0.txt change default value of autopickup · include/optlist.h NHOPTB(time · src/pickup.c pickup() · src/pickup.c query_classes()</p>

<h2>Options</h2>
<p>Options go in the configuration file after <code>OPTIONS=</code>, such as <code>OPTIONS=mention_walls</code>. One line can hold several, separated by commas. <code>!</code> or <code>no</code> in front of a boolean option turns it off. A compound option takes its value after a colon. A persistent option set in the file applies only to games you start afterward. <kbd>O</kbd> changes options during play. The defaults below are 5.0&rsquo;s.</p>
<table>
<thead><tr><th>Option</th><th>What it does, and what it costs</th></tr></thead>
<tbody>
<tr><td><code>mention_walls</code></td><td>Says why a run stopped or why a step did nothing, such as <span class="msg">You stop in front of the door.</span> Off by default. Costs a few more messages.</td></tr>
<tr><td><code>runmode:teleport</code></td><td>Draws a run or travel only where it ends. The default, <code>run</code>, redraws every seven or so steps. You no longer see the way you went.</td></tr>
<tr><td><code>autopickup,</code><br><code>pickup_types:$?!/="+</code></td><td>Autopickup is off by default in 5.0. This turns it on for gold, scrolls, potions, wands, rings, amulets and spellbooks. Unpaid shop goods are never picked up this way. Things you threw are picked up whatever their kind (<code>pickup_thrown</code>). Things you dropped are not (<code>dropped_nopick</code>). Both of those options are on by default. Walking over a pile takes everything of the listed kinds. Each spellbook weighs 50.</td></tr>
<tr><td><code>pickup_burden:</code><br><code>unencumbered</code></td><td>Asks before a pickup that would make you Burdened or worse. The default, Stressed, asks only before a pickup that would leave you Strained or worse. Costs a question now and then.</td></tr>
<tr><td><code>paranoid_confirmation:</code><br><code>+wand-break</code></td><td>Breaking a wand with <kbd>a</kbd> needs <kbd>yes</kbd> typed out. The <code>+</code> keeps the defaults, <code>pray</code>, <code>trap</code> and <code>swim</code>. A list without <code>+</code> replaces them: <code>paranoid_confirmation:pray wand-break</code> drops the question before stepping onto a known trap and the refusal to walk into water or lava (<code>src/options.c</code>).</td></tr>
<tr><td><code>!implicit_uncursed</code></td><td>Writes &ldquo;uncursed&rdquo; on every item known to be uncursed. By default the word is left out when the rest of the name implies it. Menu colors can then match uncursed items the way they match blessed and cursed ones. Item names get longer.</td></tr>
<tr><td><code>sortloot:full</code></td><td>Sorts inventory menus too. The default, <code>loot</code>, sorts only lists without inventory letters, such as pickup and <code>#loot</code>.</td></tr>
<tr><td><code>disclose:</code><br><code>+i +a +v +g +c +o</code></td><td>When the game ends, shows your inventory (all identified), attributes, kills, genocides, conduct and dungeon overview without asking. The default asks about each, with No as the default answer.</td></tr>
<tr><td><code>autodig</code></td><td>Moving into rock or a wall while wielding a pick-axe or mattock digs. Pressing <kbd>&gt;</kbd> where there are no stairs digs down. Off by default. In Minetown a watchman who sees you dig into a wall or door warns you once. The next time, the Watch turns hostile (<code>src/dig.c</code> <code>watch_dig()</code>).</td></tr>
<tr><td><code>autoquiver</code></td><td>Firing with nothing quivered fills the quiver for you. It does not look at curses, enchantment or quality. Off by default.</td></tr>
<tr><td><code>hilite_status:</code><br><code>hitpoints/&lt;=30%/red/normal</code></td><td>Shows HP in red at 30% or below. Other fields and thresholds use the same form. Works only where the interface draws status colors.</td></tr>
<tr><td><code>number_pad:1</code></td><td>Moves with the digit keys (<kbd>8</kbd> north, <kbd>6</kbd> east and so on). <kbd>5</kbd> is the run prefix. <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> <kbd>u</kbd> become help, jump, kick, loot and untrap. A count needs <kbd>n</kbd> first: <kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd> (<code>src/cmd.c</code> <code>commands_init()</code>).</td></tr>
<tr><td><code>price_quotes</code></td><td>5.0 remembers every buy and sell price a shopkeeper has quoted for each kind of unidentified item. The discoveries list (<kbd>\</kbd>) always shows them. This option adds them wherever the item is named. Off by default. See <a href="#/identify">Identify</a> for what the prices mean.</td></tr>
<tr><td><code>autounlock</code></td><td>What happens when you walk into a locked door or <code>#loot</code> a locked box: any of <code>untrap</code>, <code>apply-key</code>, <code>kick</code> (doors only) and <code>force</code> (boxes only), joined with <code>+</code>. The default is <code>apply-key</code>. Forcing with a blade can snap it: an uncursed +0 blade survives 50 failed turns about two times in three. A cursed blade never snaps. Forcing with a blunt weapon wakes nearby monsters. One blunt success in three smashes the box. Each potion stack in it then loses one potion. Each other stack loses one item 1 time in 3 (<code>src/lock.c</code>).</td></tr>
<tr><td><code>fireassist</code>, <code>pushweapon</code></td><td><code>fireassist</code> (on by default): <kbd>f</kbd> with ammunition quivered and no launcher wielded swaps to or wields the launcher first. That takes a move and leaves the launcher in your hands. <code>pushweapon</code> (off by default): wielding something new moves the old weapon to the alternate slot, so <kbd>x</kbd> swaps back.</td></tr>
</tbody>
</table>
<p class="src">include/optlist.h · src/options.c initoptions_init() · doc/Guidebook.txt · src/pickup.c autopick_testobj()</p>

<h2>Picking a role</h2>
<p>At the start you choose a role, a race, a gender and an alignment. Each role allows only some races and alignments. There are thirteen roles: <a href="#/role/archeologist">Archeologist</a>, <a href="#/role/barbarian">Barbarian</a>, <a href="#/role/caveman">Caveman</a>, <a href="#/role/healer">Healer</a>, <a href="#/role/knight">Knight</a>, <a href="#/role/monk">Monk</a>, <a href="#/role/priest">Priest</a>, <a href="#/role/rogue">Rogue</a>, <a href="#/role/ranger">Ranger</a>, <a href="#/role/samurai">Samurai</a>, <a href="#/role/tourist">Tourist</a>, <a href="#/role/valkyrie">Valkyrie</a> and <a href="#/role/wizard">Wizard</a>. Each role&rsquo;s page lists its races, alignments, starting kit, skills and the intrinsics it gains by level.</p>
<p class="src">src/role.c const struct Role roles · src/role.c validrace() · src/role.c validalign()</p>

<h2>Buying protection</h2>
<div class="callout fix">
<p>A peaceful priest in their own temple sells protection, whatever their alignment. <code>#chat</code> to them while you carry gold and they ask a question such as <span class="msg">How much will you offer (suggested: 200 or 400)?</span> Paying the first number buys a spell of clairvoyance. Paying the second number buys protection, which lowers your AC.</p>
<p><strong>The formula</strong> (<code>src/priest.c</code>): base = highest XL reached &times; a random 150&ndash;250, re-rolled at every <code>#chat</code>. Multiplier = gold carried &divide; (3 &times; base), rounded down, at least 1. Gold inside a bag does not count. The prompt shows base &times; multiplier and twice that.</p>
<p>An offer from the second number up to just under three times the first buys protection. Each 2 &times; base of the offer adds AC: 2 to 4 points the first time you get protection, then 1 point each. From 9 points on, each further point comes only 1 time in N, where N is the points you already have. Protection stops at 20 points. An offer of three times the first number or more buys no AC.</p>
<p>Refusing a priest raises that priest&rsquo;s range by 40 for the rest of the game. A refusal is an offer of 0, or less than the first number while you carry more than twice your offer. Offering 0 to a priest of your own alignment also costs 1 point of alignment.</p>
<p>At XL 9 with a multiplier of 1, protection costs 2,700&ndash;4,500 gold. Each level adds 300&ndash;500. In 3.6.7 the price was 400 &times; your level.</p>
</div>
<p class="src">src/priest.c priest_talk() · src/hack.c money_cnt() · Aligned cleric</p>

<h2>Keys you need first</h2>
<table>
<thead><tr><th>Key</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>h</kbd><kbd>j</kbd><kbd>k</kbd><kbd>l</kbd> <kbd>y</kbd><kbd>u</kbd><kbd>b</kbd><kbd>n</kbd></td><td>Move left, down, up, right and the four diagonals. With <code>number_pad</code> on, the digit keys move instead.</td></tr>
<tr><td><kbd>;</kbd></td><td>Describes what is on a square you pick, including whether a monster is peaceful or tame.</td></tr>
<tr><td><kbd>i</kbd></td><td>Inventory.</td></tr>
<tr><td><kbd>,</kbd></td><td>Pick up.</td></tr>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>Go up or down stairs.</td></tr>
<tr><td><kbd>s</kbd></td><td>Search the squares next to you for hidden doors, traps and monsters. Takes one turn.</td></tr>
<tr><td><kbd>E</kbd></td><td>Engrave.</td></tr>
<tr><td><kbd>S</kbd></td><td>Save and quit.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd></td><td>Show previous messages.</td></tr>
</tbody>
</table>
<p>The rest are on the <a href="#/commands">Commands</a> page, which also compares running and travel under <a href="#/commands/getting-around-quickly">Getting around quickly</a>.</p>
<p class="src">dat/hh farlook · src/pager.c lookat() · src/detect.c dosearch0()</p>

<h2>Reading the status lines</h2>
<ul>
<li><strong>HP</strong> is hit points. <strong>Pw</strong> is spell power. <strong>AC</strong> is armor class. Lower AC makes you harder to hit. <strong>Xp</strong> is experience level. <strong>$</strong> is gold carried.</li>
<li>Your alignment (Lawful, Neutral or Chaotic) is shown. <kbd>Ctrl</kbd>+<kbd>X</kbd> shows it with your god and other basics. Your alignment <em>record</em> is hidden. Enlightenment and a stethoscope applied to yourself show it.</li>
<li><strong>Dlvl</strong> is your depth from the top of the dungeon. Side branches count the same way.</li>
<li>Hungry, Weak and Fainting appear as your nutrition runs low. Weak lowers Strength by 1 until you eat. Fainting makes you pass out now and then. Satiated means you are full.</li>
<li><strong>Burdened</strong>, Stressed, Strained and Overtaxed cut your speed by &frac14;, &frac12;, &frac34; and &frac78;. Overloaded means you cannot move. The game shows no item weights. The <a href="#/items">All items</a> table lists them.</li>
<li>Conf, Stun, Blind, Hallu and similar words are conditions. Those from a potion, spell or attack wear off after a number of turns.</li>
</ul>
<p class="src">src/botl.c describe_level() · src/insight.c attributes_enlightenment() · src/allmain.c u_calc_moveamt() · src/hack.c carrying_too_much()</p>

<h2>Hunger in numbers</h2>
<ul>
<li>You start with 900 nutrition. It drops by 1 each turn whether you move or wait. Each melee attack costs 1 more. Worn rings and amulets, regeneration, Hunger, Conflict and being Stressed or worse cost extra.</li>
<li>Hungry shows at 150 or less, Weak at 50 or less and Fainting at 0 or less. Satiated shows above 1000.</li>
<li>Fainting lasts 10 turns plus 1 per 10 nutrition below 0. Below &minus;(100 + 10 &times; Con) you starve.</li>
<li>Starting a meal while Satiated and passing 2000 nutrition chokes you to death. If you do not need to breathe, or 1 time in 20, you vomit instead.</li>
<li>A food ration is 800 nutrition. A prayer that fixes your hunger sets nutrition back to 900.</li>
</ul>
<p class="src">src/eat.c gethungry() · src/eat.c newuhs() · src/eat.c choke() · src/pray.c fix_worst_trouble()</p>
` });
