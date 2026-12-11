<script module lang="ts">
  export const title = "Commands";
  export const summary = "Keys and extended commands, running and travel, how skills work";
</script>

<script lang="ts">
  import FilterTable from "../components/FilterTable.svelte";
  import GuidePage from "../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="#" color="gray">
  {#snippet lead()}Extended commands start with <kbd>#</kbd>: type <kbd>#</kbd>, then the name. Many also have a single key.{/snippet}

<ul>
<li><kbd>M-</kbd> before a key means the Meta key held with that key.</li>
<li>On Windows, Alt works as Meta.</li>
<li>On other systems, the <code>altmeta</code> option lets Alt work as Meta when the terminal sends Alt+key as Escape followed by the key.</li>
</ul>
<p class="src">Extended command · src/cmd.c extcmdlist[] · doc/Guidebook.mn Here are the default key bindings · doc/Guidebook.mn If your keyboard has a meta key</p>

<h2>Looking and information</h2>
<FilterTable placeholder="Filter these commands">
<table data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>;</kbd></td><td>Say what a map symbol is. For a monster, also whether it is peaceful or tame.</td></tr>
<tr><td><kbd>:</kbd></td><td>What is on the floor where you stand, including engravings.</td></tr>
<tr><td><kbd>i</kbd></td><td>Inventory.</td></tr>
<tr><td><kbd>\</kbd></td><td>The object types you have discovered this game.</td></tr>
<tr><td><code>#overview</code> <kbd>Ctrl</kbd>+<kbd>O</kbd></td><td>Levels visited and features seen there, such as shops, altars and fountains, with your annotations.</td></tr>
<tr><td><code>#annotate</code> <kbd>M-A</kbd></td><td>Add a note to the current level. Shows in <code>#overview</code>.</td></tr>
<tr><td><code>#terrain</code></td><td>The map's terrain without monsters and objects.</td></tr>
<tr><td><code>#enhance</code> <kbd>M-e</kbd></td><td>Show your skills and advance any that are ready. See <a href="#how-skills-work">How skills work</a>.</td></tr>
<tr><td><code>#attributes</code> <kbd>Ctrl</kbd>+<kbd>X</kbd></td><td>Your role, race, alignment, god and basic status.</td></tr>
<tr><td><code>#chronicle</code> <kbd>v</kbd></td><td>A log of major events in this game.</td></tr>
<tr><td><code>#conduct</code> <kbd>M-C</kbd></td><td>Voluntary challenges you have kept, such as vegetarian.</td></tr>
<tr><td><code>#vanquished</code> <kbd>M-V</kbd></td><td>Monsters you have killed.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd></td><td>Previous messages.</td></tr>
<tr><td><kbd>O</kbd></td><td>Options.</td></tr>
</tbody>
</table>
</FilterTable>
<p class="src">src/cmd.c extcmdlist[] · src/pager.c lookat() · src/dungeon.c dooverview() · src/insight.c do_gamelog()</p>

<h2>Moving</h2>
<FilterTable placeholder="Filter these commands">
<table data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>h</kbd><kbd>j</kbd><kbd>k</kbd><kbd>l</kbd> <kbd>y</kbd><kbd>u</kbd><kbd>b</kbd><kbd>n</kbd></td><td>Move one square, or attack a monster you see or remember there.</td></tr>
<tr><td><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> <kbd>Y</kbd><kbd>U</kbd><kbd>B</kbd><kbd>N</kbd></td><td>Shift + direction runs until something blocks the way. A run follows corridor bends. See <a href="#getting-around-quickly">Getting around quickly</a>.</td></tr>
<tr><td><kbd>G</kbd> + direction, or <kbd>Ctrl</kbd>+direction</td><td>Run, and also stop beside a hostile monster, a doorway, stairs or a fountain.</td></tr>
<tr><td><kbd>g</kbd> + direction</td><td>Rush. A rush is like <kbd>G</kbd>, but it does not follow bends and it stops where a corridor branches.</td></tr>
<tr><td><kbd>_</kbd> or a click</td><td>Travel to a spot by the shortest route you know. Travel never attacks. See <a href="#what-stops-each-kind-of-run">What stops each kind of run</a> and <a href="#picking-a-travel-spot">Picking a travel spot</a>.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>_</kbd> <code>#retravel</code></td><td>Go on to the last travel spot after something stopped you short of it. <kbd>_</kbd> then <kbd>.</kbd> does the same.</td></tr>
<tr><td><kbd>m</kbd> + direction</td><td>Move without attacking or picking up. Before a run (<kbd>m</kbd><kbd>G</kbd><kbd>l</kbd>), it makes the run walk over objects without stopping. Before <kbd>_</kbd>, it opens a menu of places in view.</td></tr>
<tr><td><kbd>F</kbd> + direction</td><td>Fight in that direction even if you see nothing there.</td></tr>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>Go up or down stairs or a ladder.</td></tr>
<tr><td><kbd>s</kbd></td><td>Search the squares next to you for one turn. With a count (<kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>) it repeats until a hostile monster comes into view.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>D</kbd> <code>#kick</code></td><td>Kick something, such as a locked door or box. A shopkeeper charges for a broken shop door. A kicked sink can bring up a black pudding, an amorous demon or a ring, each at most once per sink.</td></tr>
<tr><td><code>#jump</code> <kbd>M-j</kbd></td><td>Jump. Needs the jumping intrinsic, jumping boots or the jumping spell.</td></tr>
<tr><td><code>#ride</code> <kbd>M-R</kbd></td><td>Mount or dismount a saddled steed.</td></tr>
<tr><td><code>#sit</code> <kbd>M-s</kbd></td><td>Sit down. A throne has a random effect.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>A</kbd></td><td>Repeat your last command.</td></tr>
</tbody>
</table>
</FilterTable>
<p>The <code>number_pad</code> option changes these keys.</p>
<ul>
<li>Digits move you instead of letters: <kbd>8</kbd> north, <kbd>6</kbd> east, <kbd>7</kbd> <kbd>9</kbd> <kbd>1</kbd> <kbd>3</kbd> the diagonals.</li>
<li><kbd>G</kbd> + digit still runs.</li>
<li>At setting 1, <kbd>5</kbd> + digit runs too.</li>
<li>Shift and Ctrl with a digit do not run.</li>
<li><kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> become help, jump, kick and loot.</li>
<li>A count needs <kbd>n</kbd> first (<kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>).</li>
<li>In the travel cursor, <kbd>G</kbd> then a digit jumps eight squares.</li>
</ul>
<p class="src">doc/Guidebook.mn Prefix:  move until something interesting is found · src/cmd.c reset_commands() · src/dokick.c dokick() · src/apply.c dojump()</p>

<h2>Items</h2>
<FilterTable placeholder="Filter these commands">
<table data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>,</kbd></td><td>Pick up.</td></tr>
<tr><td><kbd>d</kbd> / <kbd>D</kbd></td><td>Drop one item / drop several. <kbd>D</kbd> can pick by class and by known <span class="blessed">blessed</span>, uncursed, <span class="cursed">cursed</span> or unknown (B, U, C, X).</td></tr>
<tr><td><kbd>@</kbd></td><td>Turn autopickup on or off.</td></tr>
<tr><td><kbd>e</kbd></td><td>Eat.</td></tr>
<tr><td><kbd>q</kbd></td><td>Quaff (drink) a potion.</td></tr>
<tr><td><kbd>r</kbd></td><td>Read a scroll or spellbook.</td></tr>
<tr><td><kbd>z</kbd></td><td>Zap a wand.</td></tr>
<tr><td><kbd>Z</kbd></td><td>Cast a spell.</td></tr>
<tr><td><kbd>a</kbd></td><td>Apply (use) a tool.</td></tr>
<tr><td><kbd>w</kbd></td><td>Wield a weapon. <kbd>w</kbd> then <kbd>-</kbd> for bare hands.</td></tr>
<tr><td><kbd>W</kbd> / <kbd>T</kbd></td><td>Wear / take off armor. <kbd>A</kbd> takes off several things.</td></tr>
<tr><td><kbd>P</kbd> / <kbd>R</kbd></td><td>Put on / remove a ring, amulet or blindfold.</td></tr>
<tr><td><kbd>t</kbd></td><td>Throw.</td></tr>
<tr><td><kbd>Q</kbd> / <kbd>f</kbd></td><td>Choose what is in your quiver / fire it.</td></tr>
<tr><td><kbd>E</kbd></td><td>Engrave. <kbd>-</kbd> writes in the dust with your fingers. Engraving with a wand uses one charge. Many wands give a message that shows what they are.</td></tr>
<tr><td><kbd>p</kbd></td><td>Pay a shopkeeper.</td></tr>
<tr><td><code>#name</code> <kbd>M-n</kbd> or <kbd>C</kbd></td><td>Name a monster, an individual item or an object type, or annotate the current level.</td></tr>
<tr><td><code>#adjust</code> <kbd>M-a</kbd></td><td>Change an item's inventory letter, or merge and split stacks.</td></tr>
<tr><td><code>#dip</code> <kbd>M-d</kbd></td><td>Dip an item into a potion, fountain or pool. <a href="#/items/potion">Potions</a> lists what dipping does.</td></tr>
<tr><td><code>#loot</code> <kbd>M-l</kbd></td><td>Open a box or chest on the floor.</td></tr>
<tr><td><code>#tip</code> <kbd>M-T</kbd></td><td>Tip out a container's contents.</td></tr>
<tr><td><code>#force</code> <kbd>M-f</kbd></td><td>Force the lock of a box on the floor with your wielded weapon. A blade pries it and can break. A blunt weapon bashes it and destroys the box 33% of the time.</td></tr>
<tr><td><code>#untrap</code> <kbd>M-u</kbd></td><td>Try to disarm a trap, or a trapped door or box.</td></tr>
<tr><td><code>#rub</code> <kbd>M-r</kbd></td><td>Rub a lamp or a stone.</td></tr>
<tr><td><code>#invoke</code> <kbd>M-i</kbd></td><td>Use an object's special power.</td></tr>
</tbody>
</table>
</FilterTable>
<p class="src">src/cmd.c extcmdlist[] · doc/Guidebook.mn drop all objects known to be blessed · src/lock.c forcelock() · src/engrave.c doengrave()</p>

<h2>Religion and talking</h2>
<div class="table-wrap">
<table data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>#pray</code> <kbd>M-p</kbd></td><td>Ask your god for help. <a href="#/guide/survival/prayer">Prayer</a> says when it works.</td></tr>
<tr><td><code>#offer</code> <kbd>M-o</kbd></td><td>Sacrifice a corpse on an altar. A corpse more than 50 turns old is worth nothing. An acid blob corpse has no age limit.</td></tr>
<tr><td><code>#turn</code> <kbd>M-t</kbd></td><td>Turn undead. Priests and Knights can. Anyone else needs the turn undead spell.</td></tr>
<tr><td><code>#chat</code> <kbd>M-c</kbd></td><td>Talk to an adjacent monster. A temple priest asks for a donation. The Oracle offers a consultation. A shopkeeper tells you your bill, debt or credit.</td></tr>
<tr><td><code>#monster</code> <kbd>M-m</kbd></td><td>Use the special ability of a form you have polymorphed into.</td></tr>
<tr><td><code>#wipe</code> <kbd>M-w</kbd></td><td>Wipe your face.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/pray.c dosacrifice() · src/pray.c doturn() · src/sounds.c dochat() · src/shk.c shk_chat()</p>

<h2>Getting around quickly</h2>
<ul>
<li>Running and travel take one move per square.</li>
<li>Monsters act between your moves.</li>
</ul>
<p class="src">Travel · src/hack.c lookaround() · src/hack.c domove_core()</p>

<h3>What stops each kind of run</h3>
<div class="table-wrap">
<table>
<thead><tr><th>On the way</th><th>Shift+direction</th><th><kbd>G</kbd> or <kbd>Ctrl</kbd>+direction</th><th><kbd>g</kbd>+direction</th><th>Travel <kbd>_</kbd></th></tr></thead>
<tbody>
<tr><td>A bend in a corridor</td><td>Turns</td><td>Turns</td><td>Stops</td><td>Follows its route</td></tr>
<tr><td>A branch in a corridor</td><td>Carries on if it can</td><td>Carries on if it can</td><td>Stops</td><td>Follows its route</td></tr>
<tr><td>A doorway, stairs, fountain, altar or sink beside you</td><td>Carries on</td><td>Stops</td><td>Stops</td><td>Carries on</td></tr>
<tr><td>Stepping onto a doorway, stairs or other furniture</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Carries on</td></tr>
<tr><td>Stepping onto objects</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Carries on</td></tr>
<tr><td>A closed door</td><td>Stops at it</td><td>Stops beside it</td><td>Stops beside it</td><td>Stops at it</td></tr>
<tr><td>A boulder in the way</td><td>Pushes it one square, then stops</td><td>Stops in front</td><td>Stops in front</td><td>Prefers another route. If it comes this way, it stops in front. In Sokoban the route never goes through one.</td></tr>
<tr><td>A trap you know about, ahead</td><td>Steps onto it. By default the game asks first.</td><td>Stops in front</td><td>Stops in front</td><td>Never routes across it</td></tr>
<tr><td>A hostile monster beside you</td><td>Stops only if it is in the way</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
<tr><td>A hostile monster in view but not beside you</td><td>Carries on</td><td>Carries on</td><td>Carries on</td><td>Carries on</td></tr>
<tr><td>Being hit or shot at</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
<tr><td>Reading an engraving underfoot</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
</tbody>
</table>
</div>
<ul>
<li>While you are blind, the checks on what is beside you are skipped.</li>
<li>Searching or waiting with a count (<kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>) stops when a hostile monster that can attack comes into view within about nine squares.</li>
</ul>
<p class="src">src/hack.c lookaround() · src/hack.c findtravelpath() · src/pickup.c pickup() · src/monmove.c dochugw()</p>

<h3>Picking a travel spot</h3>
<p>After <kbd>_</kbd> the cursor starts on you. If you never reached your last travel spot, it starts there.</p>
<div class="table-wrap">
<table data-index="cmd">
<thead><tr><th>Key</th><th>Moves the cursor to</th></tr></thead>
<tbody>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>The up or down stairs or ladder. Other map symbols work the same way, such as <kbd>_</kbd> for an altar or <kbd>&#123;</kbd> for a fountain. Pressing the key again goes to the next match, right and down from the cursor, wrapping around.</td></tr>
<tr><td><kbd>x</kbd> / <kbd>X</kbd></td><td>The next or previous floor, corridor or doorway square that borders unexplored map.</td></tr>
<tr><td><kbd>d</kbd> / <kbd>D</kbd></td><td>The next or previous door or doorway.</td></tr>
<tr><td><kbd>o</kbd> / <kbd>O</kbd></td><td>The next or previous object, skipping boulders and rocks.</td></tr>
<tr><td><kbd>m</kbd> / <kbd>M</kbd></td><td>The next or previous monster.</td></tr>
<tr><td><kbd>a</kbd> / <kbd>A</kbd></td><td>The next or previous door or anything else that is not plain terrain such as floor, corridor, wall or water: stairs, fountains, traps, objects, monsters.</td></tr>
<tr><td><kbd>@</kbd></td><td>Yourself.</td></tr>
<tr><td><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> <kbd>Y</kbd><kbd>U</kbd><kbd>B</kbd><kbd>N</kbd></td><td>Eight squares in that direction.</td></tr>
<tr><td><kbd>.</kbd> or <kbd>,</kbd></td><td>Go there. <kbd>Esc</kbd> cancels.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>For <kbd>x</kbd>, <kbd>d</kbd>, <kbd>o</kbd>, <kbd>m</kbd> and <kbd>a</kbd>, &ldquo;next&rdquo; counts squares outward from you. A diagonal step counts as one.</li>
<li>Walking distance is not counted.</li>
<li>With the <code>autodescribe</code> option on (the default), the top line adds &ldquo;(no travel path)&rdquo; when you know no route to the spot.</li>
<li>With no route, travel heads for the square in your line of sight closest to the spot.</li>
<li>Travel swaps places with a pet in its way.</li>
</ul>
<p class="src">src/getpos.c getpos() · src/getpos.c gather_locs_interesting() · src/cmd.c dotravel() · src/hack.c findtravelpath()</p>

<h3>Your speed</h3>
<p>An unpolymorphed hero has speed 12: one move a turn.</p>
<div class="table-wrap">
<table>
<thead><tr><th>State</th><th>Moves per turn, on average</th></tr></thead>
<tbody>
<tr><td>Normal</td><td>1</td></tr>
<tr><td>Fast (intrinsic speed)</td><td>About 1&#8531;: an extra move on 33% of turns</td></tr>
<tr><td>Very fast (speed boots, the potion, the spell, the wand)</td><td>About 1&#8532;: an extra move on 67% of turns</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Carrying too much cuts your movement: Burdened by a quarter, Stressed by half, Strained by three quarters, Overtaxed by seven eighths.</li>
<li>A Fast hero who is Burdened averages one move a turn.</li>
</ul>
<p class="src">Speed · src/allmain.c u_calc_moveamt()</p>
<h4>Where speed comes from</h4>
<ul>
<li>Some roles start Fast or become Fast at an experience level. The intrinsics list on each role page says which.</li>
<li><strong>A wand of speed monster</strong> zapped at yourself makes you very fast for 50&ndash;74 turns. It gives no intrinsic speed.</li>
<li><strong>Speed boots</strong> make you very fast while worn.</li>
<li><strong>Haste self</strong> (the spell) makes you very fast for 100&ndash;109 turns, or 160&ndash;169 with escape spell skill at Skilled or better. It gives no intrinsic speed.</li>
<li><strong>A quantum mechanic corpse</strong> gives you intrinsic speed if you lacked it and takes it away if you had it.</li>
</ul>
<h4>Potion of speed</h4>
<ul>
<li>A potion that is not cursed gives permanent intrinsic speed (<span class="msg">Your quickness feels very natural.</span>).</li>
<li>It also makes you very fast for 100&ndash;109 turns, or 160&ndash;169 if <span class="blessed">blessed</span>.</li>
<li>A <span class="cursed">cursed</span> potion makes you very fast for 40&ndash;49 turns and gives nothing permanent.</li>
<li>With wounded legs, a potion that is not cursed only heals them, unless you are riding.</li>
</ul>
<p class="src">src/potion.c peffect_speed() · src/zap.c zapyourself() · src/spell.c spelleffects() · src/eat.c cpostfx()</p>

<h3>Options for running</h3>
<ul>
<li><code>runmode</code> sets how often the map is redrawn during a run or travel. It changes the display only. It can be set in the game with <kbd>O</kbd>.
<ul>
<li><code>teleport</code> redraws only where you end up.</li>
<li><code>run</code> (the default) redraws every seventh turn.</li>
<li><code>walk</code> redraws every step.</li>
<li><code>crawl</code> redraws every step, with a pause.</li>
</ul></li>
<li><code>mention_walls</code> (off by default) says why a run stopped, such as <span class="msg">You stop in front of the door.</span>, <span class="msg">The corridor widens here.</span> or <span class="msg">A boulder blocks your path.</span></li>
<li><code>paranoid_confirmation</code> has <code>trap</code> and <code>swim</code> on by default.
<ul>
<li><code>trap</code> asks before you move onto a known trap that could hurt you.</li>
<li><code>swim</code> refuses to walk you into water or lava without the <kbd>m</kbd> prefix.</li>
</ul></li>
<li><code>autoopen</code> (on by default) makes walking into a closed door open it. Runs and travel stop at doors without opening them.</li>
<li><code>travel</code> (on by default) lets a mouse click on the map start travel. <kbd>_</kbd> works either way.</li>
</ul>
<p class="src">include/optlist.h NHOPTC(runmode · src/hack.c runmode_delay_output() · src/options.c flags.paranoia_bits = PARANOID_PRAY · src/cmd.c dotravel()</p>

<h2>How skills work</h2>
<h3>Practice</h3>
<ul>
<li>A hit with a weapon, bare hands or martial arts gives 1 practice in that skill.</li>
<li>A hit whose base damage is only 1 does not count.</li>
<li>A successful cast adds the spell's level to the practice of its school.</li>
<li>Riding gives 1 practice for every 100 turns you move on a steed.</li>
<li>Misses add nothing.</li>
</ul>
<h3>Advancing</h3>
<ul>
<li>Advancing a skill takes enough practice and enough free skill slots.</li>
<li>Each experience level gained gives one slot.</li>
<li>Each level lost takes one away.</li>
<li>When you have both you see <span class="msg">You feel more confident in your weapon skills.</span> (or "spell casting skills", or "fighting skills").</li>
<li>Skills do not advance until you type <code>#enhance</code> and pick the skill.</li>
<li>The levels are Unskilled, Basic, Skilled and Expert, then Master and Grand Master for bare-handed combat and martial arts.</li>
<li>Leaving Unskilled, Basic, Skilled, Expert and Master takes 20, 80, 180, 320 and 500 practice in total.</li>
<li><strong>Restricted</strong> skills cannot be trained and do not appear in <code>#enhance</code>.</li>
<li>Each role has a maximum level for every skill.</li>
</ul>
<h3>Slots to advance</h3>
<ul>
<li>Weapon skills and two-weapon combat take 1 slot to reach Basic, 2 for Skilled and 3 for Expert.</li>
<li>Every other skill (spell schools, bare-handed combat, martial arts, riding) takes 1 slot to reach Basic, 1 for Skilled, 2 for Expert, 2 for Master and 3 for Grand Master.</li>
</ul>
<h3>Scroll of amnesia</h3>
<ul>
<li>A scroll of amnesia lowers 1 to 5 of your advanced skills by one level each, or 1 to 3 if <span class="blessed">blessed</span>.</li>
<li>Their slots come back.</li>
<li>Each one's practice drops to fit its new level.</li>
</ul>
<p class="src">src/weapon.c use_skill() · src/weapon.c can_advance() · src/weapon.c slots_required() · src/weapon.c drain_weapon_skill()</p>
</GuidePage>
