/* NetHack helper — the commands page. */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("commands", { title: "Commands", route: "commands", summary: "Keys and extended commands, running and travel, how skills work",
  html: String.raw`
<h1><span class="g c-gray">#</span>Commands</h1>
<p class="lead">Extended commands start with <kbd>#</kbd>: type <kbd>#</kbd> and then the name. Many commands also have a single key.</p>
<p><kbd>M-</kbd> means the Meta key held with that key. On Windows the Alt key works as Meta. On other systems, the <code>altmeta</code> option lets Alt work as Meta when your terminal sends Alt+key as Escape followed by the key.</p>
<p class="src">Extended command · src/cmd.c extcmdlist[] · doc/Guidebook.mn Here are the default key bindings · doc/Guidebook.mn If your keyboard has a meta key</p>

<h2>Looking and information</h2>
<table data-filter="Filter these commands" data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>;</kbd></td><td>Say what a symbol on the map is. For a monster it also says whether it is peaceful or tame.</td></tr>
<tr><td><kbd>:</kbd></td><td>Look at what is on the floor where you stand, including engravings.</td></tr>
<tr><td><kbd>i</kbd></td><td>Inventory.</td></tr>
<tr><td><kbd>\</kbd></td><td>The object types you have discovered this game.</td></tr>
<tr><td><code>#overview</code> <kbd>Ctrl</kbd>+<kbd>O</kbd></td><td>Levels you have visited and the features you saw on them, such as shops, altars and fountains, with your annotations.</td></tr>
<tr><td><code>#annotate</code> <kbd>M-A</kbd></td><td>Add your own note to the current level. It shows in <code>#overview</code>.</td></tr>
<tr><td><code>#terrain</code></td><td>Show the map's terrain without monsters and objects in the way.</td></tr>
<tr><td><code>#enhance</code> <kbd>M-e</kbd></td><td>Show your skills and advance any that are ready. Skills do not advance until you use this command. See <a href="#how-skills-work">How skills work</a>.</td></tr>
<tr><td><code>#attributes</code> <kbd>Ctrl</kbd>+<kbd>X</kbd></td><td>Your role, race, alignment, god and basic status.</td></tr>
<tr><td><code>#chronicle</code> <kbd>v</kbd></td><td>A log of major events in this game.</td></tr>
<tr><td><code>#conduct</code> <kbd>M-C</kbd></td><td>Which voluntary challenges you have kept, such as vegetarian.</td></tr>
<tr><td><code>#vanquished</code> <kbd>M-V</kbd></td><td>Monsters you have killed so far.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd></td><td>Previous messages.</td></tr>
<tr><td><kbd>O</kbd></td><td>Options.</td></tr>
</tbody>
</table>
<p class="src">src/cmd.c extcmdlist[] · src/pager.c lookat() · src/dungeon.c dooverview() · src/insight.c do_gamelog()</p>

<h2>Moving</h2>
<table data-filter="Filter these commands" data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>h</kbd><kbd>j</kbd><kbd>k</kbd><kbd>l</kbd> <kbd>y</kbd><kbd>u</kbd><kbd>b</kbd><kbd>n</kbd></td><td>Move one square, or attack a monster you see or remember there.</td></tr>
<tr><td><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> <kbd>Y</kbd><kbd>U</kbd><kbd>B</kbd><kbd>N</kbd></td><td>Shift plus a direction: run until something blocks the way. It follows bends in corridors. <a href="#getting-around-quickly">Getting around quickly</a> compares the kinds of run.</td></tr>
<tr><td><kbd>G</kbd> + direction, or <kbd>Ctrl</kbd>+direction</td><td>Run, and also stop when something is beside you: a monster that is not peaceful, a doorway, stairs, a fountain.</td></tr>
<tr><td><kbd>g</kbd> + direction</td><td>Rush: like <kbd>G</kbd>, but it does not follow bends and stops where a corridor branches.</td></tr>
<tr><td><kbd>_</kbd> or a click</td><td>Travel to a spot by the shortest route you know. It stops when a monster that is not peaceful is next to you or something attacks you. It never attacks and never routes across a known trap. In the cursor, <kbd>&lt;</kbd> and <kbd>&gt;</kbd> jump to known stairs. More keys are under <a href="#picking-a-travel-spot">Picking a travel spot</a>.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>_</kbd> <code>#retravel</code></td><td>Go on to the last travel spot after something stopped you short of it. <kbd>_</kbd> then <kbd>.</kbd> does the same, because the cursor starts there.</td></tr>
<tr><td><kbd>m</kbd> + direction</td><td>Move without attacking or picking up. Put before a run (<kbd>m</kbd><kbd>G</kbd><kbd>l</kbd>), the run walks over objects without stopping. Put before <kbd>_</kbd>, it offers a menu of places in view.</td></tr>
<tr><td><kbd>F</kbd> + direction</td><td>Fight in that direction even if you see nothing there.</td></tr>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>Go up or down stairs or a ladder.</td></tr>
<tr><td><kbd>s</kbd></td><td>Search the squares next to you for one turn. With a count (<kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>) it repeats, and stops when a hostile monster comes into view.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>D</kbd> <code>#kick</code></td><td>Kick something, such as a locked door or box. A shopkeeper charges you for breaking the shop door. A kicked sink can bring up a black pudding, an amorous demon or a ring, each at most once per sink.</td></tr>
<tr><td><code>#jump</code> <kbd>M-j</kbd></td><td>Jump. It needs the jumping intrinsic, jumping boots or the jumping spell.</td></tr>
<tr><td><code>#ride</code> <kbd>M-R</kbd></td><td>Mount or dismount a saddled steed.</td></tr>
<tr><td><code>#sit</code> <kbd>M-s</kbd></td><td>Sit down. Sitting on a throne has a random effect.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>A</kbd></td><td>Repeat your last command.</td></tr>
</tbody>
</table>
<p>With the <code>number_pad</code> option on, the digits move you instead of the letters: <kbd>8</kbd> north, <kbd>6</kbd> east, <kbd>7</kbd> <kbd>9</kbd> <kbd>1</kbd> <kbd>3</kbd> the diagonals. <kbd>G</kbd> + digit still runs. At setting 1, <kbd>5</kbd> + digit runs too. Shift and Ctrl with a digit do not run. <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> become help, jump, kick and loot. Counts need <kbd>n</kbd> first (<kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>). In the travel cursor, <kbd>G</kbd> then a digit jumps eight squares.</p>
<p class="src">doc/Guidebook.mn Prefix:  move until something interesting is found · src/cmd.c reset_commands() · src/dokick.c dokick() · src/apply.c dojump()</p>

<h2>Items</h2>
<table data-filter="Filter these commands" data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><kbd>,</kbd></td><td>Pick up.</td></tr>
<tr><td><kbd>d</kbd> / <kbd>D</kbd></td><td>Drop one item / drop several. <kbd>D</kbd> can pick by class and by known blessed, uncursed, cursed or unknown (B, U, C, X).</td></tr>
<tr><td><kbd>@</kbd></td><td>Toggle autopickup.</td></tr>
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
<tr><td><kbd>E</kbd></td><td>Engrave. <kbd>-</kbd> writes in the dust with your fingers. Engraving with a wand uses one of its charges, and many wands give a message that shows what they are.</td></tr>
<tr><td><kbd>p</kbd></td><td>Pay a shopkeeper.</td></tr>
<tr><td><code>#name</code> <kbd>M-n</kbd> or <kbd>C</kbd></td><td>Name a monster, an individual item or an object type, or annotate the current level.</td></tr>
<tr><td><code>#adjust</code> <kbd>M-a</kbd></td><td>Change an item's inventory letter, or merge and split stacks.</td></tr>
<tr><td><code>#dip</code> <kbd>M-d</kbd></td><td>Dip an item into a potion, a fountain or a pool. <a href="#/items/potion">Potions</a> lists what dipping does.</td></tr>
<tr><td><code>#loot</code> <kbd>M-l</kbd></td><td>Open a box or chest on the floor.</td></tr>
<tr><td><code>#tip</code> <kbd>M-T</kbd></td><td>Tip out the contents of a container.</td></tr>
<tr><td><code>#force</code> <kbd>M-f</kbd></td><td>Force the lock of a box on the floor with your wielded weapon. A blade pries it and can break. A blunt weapon bashes it and destroys the box 1 time in 3.</td></tr>
<tr><td><code>#untrap</code> <kbd>M-u</kbd></td><td>Try to disarm a trap, or a trapped door or box.</td></tr>
<tr><td><code>#rub</code> <kbd>M-r</kbd></td><td>Rub a lamp or a stone.</td></tr>
<tr><td><code>#invoke</code> <kbd>M-i</kbd></td><td>Use an object's special power.</td></tr>
</tbody>
</table>
<p class="src">src/cmd.c extcmdlist[] · doc/Guidebook.mn drop all objects known to be blessed · src/lock.c forcelock() · src/engrave.c doengrave()</p>

<h2>Religion and talking</h2>
<table data-index="cmd">
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>#pray</code> <kbd>M-p</kbd></td><td>Ask your god for help. See <a href="#/guide/survival/prayer">Prayer</a> for when it works.</td></tr>
<tr><td><code>#offer</code> <kbd>M-o</kbd></td><td>Sacrifice a corpse on an altar. A corpse more than 50 turns old is worth nothing. An acid blob corpse has no age limit.</td></tr>
<tr><td><code>#turn</code> <kbd>M-t</kbd></td><td>Turn undead. Priests and Knights can do it. Anyone else needs to know the turn undead spell.</td></tr>
<tr><td><code>#chat</code> <kbd>M-c</kbd></td><td>Talk to an adjacent monster. A temple priest asks for a donation. The Oracle offers a consultation. A shopkeeper tells you your bill, debt or credit.</td></tr>
<tr><td><code>#monster</code> <kbd>M-m</kbd></td><td>Use the special ability of a form you have polymorphed into.</td></tr>
<tr><td><code>#wipe</code> <kbd>M-w</kbd></td><td>Wipe your face.</td></tr>
</tbody>
</table>
<p class="src">src/pray.c dosacrifice() · src/pray.c doturn() · src/sounds.c dochat() · src/shk.c shk_chat()</p>

<h2>Getting around quickly</h2>
<p>Running and travel take one move per square. Monsters act between your moves. The kinds of run differ in what makes them stop.</p>
<p class="src">Travel · src/hack.c lookaround() · src/hack.c domove_core()</p>

<h3>What stops each kind of run</h3>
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
<tr><td>A monster that is not peaceful, beside you</td><td>Stops only if it is in the way</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
<tr><td>A hostile monster in view but not next to you</td><td>Carries on</td><td>Carries on</td><td>Carries on</td><td>Carries on</td></tr>
<tr><td>Being hit or shot at</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
<tr><td>Reading an engraving underfoot</td><td>Stops</td><td>Stops</td><td>Stops</td><td>Stops</td></tr>
</tbody>
</table>
<p>While you are blind, the checks on what is beside you are skipped. Searching or waiting with a count (<kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>) works differently. It stops as soon as a hostile monster that can attack comes into view within about nine squares.</p>
<p class="src">src/hack.c lookaround() · src/hack.c findtravelpath() · src/pickup.c pickup() · src/monmove.c dochugw()</p>

<h3>Picking a travel spot</h3>
<p>After <kbd>_</kbd> the cursor starts on your last travel spot if you never reached it, and on you otherwise. These keys move it:</p>
<table data-index="cmd">
<thead><tr><th>Key</th><th>Moves the cursor to</th></tr></thead>
<tbody>
<tr><td><kbd>&lt;</kbd> <kbd>&gt;</kbd></td><td>The up or down stairs or ladder. Other map symbols work the same way, such as <kbd>_</kbd> for an altar or <kbd>{</kbd> for a fountain. Pressing the key again goes to the next match, searching right and down from the cursor and wrapping around.</td></tr>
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
<p>For <kbd>x</kbd>, <kbd>d</kbd>, <kbd>o</kbd>, <kbd>m</kbd> and <kbd>a</kbd>, &ldquo;next&rdquo; counts outward from you in squares, with a diagonal step counting as one. Walking distance plays no part. With the <code>autodescribe</code> option on (the default), the top line adds &ldquo;(no travel path)&rdquo; when you know no route to the spot. Travel then heads for the square in your line of sight that is closest to the spot. Travel swaps places with a pet in its way.</p>
<p class="src">src/getpos.c getpos() · src/getpos.c gather_locs_interesting() · src/cmd.c dotravel() · src/hack.c findtravelpath()</p>

<h3>Your speed</h3>
<p>How often you act depends on your speed. An unpolymorphed hero has speed 12, one move a turn.</p>
<table>
<thead><tr><th>State</th><th>Moves per turn, on average</th></tr></thead>
<tbody>
<tr><td>Normal</td><td>1</td></tr>
<tr><td>Fast (intrinsic speed)</td><td>About 1&#8531;: an extra move on 1 turn in 3</td></tr>
<tr><td>Very fast (speed boots, the potion, the spell, the wand)</td><td>About 1&#8532;: an extra move on 2 turns in 3</td></tr>
</tbody>
</table>
<p>Carrying too much takes its share after that: Burdened loses a quarter of your movement, Stressed half, Strained three quarters, Overtaxed seven eighths. A Fast hero who is Burdened averages one move a turn.</p>
<p class="src">Speed · src/allmain.c u_calc_moveamt()</p>
<p>Where speed comes from:</p>
<ul>
<li>Some roles start Fast or become Fast at an experience level. The intrinsics list on each role page says which.</li>
<li><strong>Potion of speed:</strong> uncursed or blessed, it gives intrinsic speed for good (<span class="msg">Your quickness feels very natural.</span>). It also makes you very fast for 100&ndash;109 turns, or 160&ndash;169 blessed. Cursed, it gives 40&ndash;49 turns and nothing permanent. If your legs are wounded, an uncursed or blessed one only heals them, unless you are riding.</li>
<li><strong>Wand of speed monster</strong> zapped at yourself: very fast for 50&ndash;74 turns. It does not give intrinsic speed.</li>
<li><strong>Speed boots:</strong> very fast while worn.</li>
<li><strong>Haste self</strong> (the spell): very fast for 100&ndash;109 turns, or 160&ndash;169 when your escape spell skill is Skilled or better. It does not give intrinsic speed.</li>
<li><strong>A quantum mechanic corpse</strong> flips intrinsic speed: you gain it if you lacked it and lose it if you had it.</li>
</ul>
<p class="src">src/potion.c peffect_speed() · src/zap.c zapyourself() · src/spell.c spelleffects() · src/eat.c cpostfx()</p>

<h3>Options for running</h3>
<ul>
<li><code>runmode</code>: how often the map is redrawn during a run or travel. <code>teleport</code> draws only where you end up. <code>run</code> (the default) draws every seventh turn. <code>walk</code> draws every step. <code>crawl</code> draws every step with a pause. It changes the display only. It can be set in the game with <kbd>O</kbd>.</li>
<li><code>mention_walls</code> (off by default): says why a run stopped, such as <span class="msg">You stop in front of the door.</span>, <span class="msg">The corridor widens here.</span> or <span class="msg">A boulder blocks your path.</span></li>
<li><code>paranoid_confirmation</code>: its <code>trap</code> and <code>swim</code> settings are on by default. <code>trap</code> asks before you move onto a known trap that could hurt you. <code>swim</code> refuses to walk you into water or lava unless you use the <kbd>m</kbd> prefix.</li>
<li><code>autoopen</code> (on by default): walking into a closed door opens it. Runs and travel do not open doors. They stop at them.</li>
<li><code>travel</code> (on by default): lets a mouse click on the map start travel. <kbd>_</kbd> works either way.</li>
</ul>
<p class="src">include/optlist.h NHOPTC(runmode · src/hack.c runmode_delay_output() · src/options.c flags.paranoia_bits = PARANOID_PRAY · src/cmd.c dotravel()</p>

<h2>How skills work</h2>
<ul>
<li><strong>Practice comes from successful use.</strong> A hit with a weapon, or with bare hands or martial arts, adds 1 practice to that skill. A hit whose base damage is only 1 does not count. A successful cast adds the spell's level to its school. Riding adds 1 to riding for every 100 turns you move on a steed. Misses add nothing.</li>
<li><strong>Advancing needs two things:</strong> enough practice, and enough free skill slots. You gain one slot for each experience level you gain. You lose one for each level you lose.</li>
<li>When both are met you see <span class="msg">You feel more confident in your weapon skills.</span> (or "spell casting skills", or "fighting skills"). Then type <code>#enhance</code> and pick the skill. Skills do not advance until you do.</li>
<li>Levels: Unskilled, Basic, Skilled, Expert, then Master and Grand Master for bare-handed combat and martial arts.</li>
<li>The total practice needed to leave Unskilled, Basic, Skilled, Expert and Master is 20, 80, 180, 320 and 500.</li>
<li>Weapon skills and two-weapon combat cost 1 slot to reach Basic, 2 for Skilled and 3 for Expert. Every other skill (spell schools, bare-handed combat, martial arts, riding) costs 1 slot to reach Basic, 1 for Skilled, 2 for Expert, 2 for Master and 3 for Grand Master.</li>
<li><strong>Restricted</strong> skills cannot be trained and do not appear in <code>#enhance</code>. Each role has a maximum level for every skill.</li>
<li>A scroll of amnesia lowers 1 to 5 of your advanced skills by one level each, or 1 to 3 if the scroll is blessed. Their slots come back. Each one's practice drops to fit its new level.</li>
</ul>
<p class="src">src/weapon.c use_skill() · src/weapon.c can_advance() · src/weapon.c slots_required() · src/weapon.c drain_weapon_skill()</p>
` });
