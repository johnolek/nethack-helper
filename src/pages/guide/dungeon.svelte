<script module lang="ts">
  export const title = "The dungeon";
  export const summary = "Branches, Sokoban, altars, themed rooms";
</script>

<script lang="ts">
  import FilterTable from "../../components/FilterTable.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
  import LevelMap from "../../components/LevelMap.svelte";
  import TabPanel from "../../components/TabPanel.svelte";
  import Tabs from "../../components/Tabs.svelte";
</script>

<GuidePage {title} glyph="&gt;" color="white">
<h2>Top to bottom</h2>
<ul>
<li><strong>Dungeons of Doom:</strong> the main stack, 25 to 29 levels deep.</li>
<li><strong>Gnomish Mines</strong> (entrance on level 2, 3 or 4): a side branch of open caves. See <a href="#the-gnomish-mines">below</a>.</li>
<li><strong>The Oracle</strong> (levels 5 to 9): a central room with fountains and centaur statues.</li>
<li><strong>Sokoban:</strong> entered from the level after the Oracle. See <a href="#sokoban">below</a>.</li>
<li><strong>The Big Room</strong> (levels 10 to 12):
<ul>
<li>Present in 40% of games.</li>
<li>One huge open level with 28 random monsters.</li>
</ul></li>
<li><strong>The Quest portal</strong> (levels 11 to 16):
<ul>
<li>Leads to your role's own branch.</li>
<li>The quest leader lets you go on at experience level 14.</li>
</ul></li>
<li><strong>The Rogue level</strong> (levels 15 to 18): drawn with the symbols of the old game Rogue.</li>
<li><strong>Fort Ludios:</strong>
<ul>
<li>Reached only through a magic portal in a vault.</li>
<li>The vault must be below level 10 and above Medusa.</li>
<li>Each such vault gets the portal 1 time in 3 until one has it.</li>
<li>Holds soldiers, four dragons, Croesus and a lot of gold.</li>
</ul></li>
<li><strong>Medusa</strong> (1 to 4 levels above the Castle, level 21 to 28): her island is across water. See <a href="#medusa">below</a>.</li>
<li><strong>The Castle</strong> (the last level of the main dungeon, 25 to 29):
<ul>
<li>Holds a wand of wishing.</li>
<li>Its trap doors drop you into Gehennom.</li>
</ul></li>
<li><strong>Gehennom:</strong>
<ul>
<li>Demon lords, Vlad's Tower and the Wizard of Yendor.</li>
<li>The Amulet is in Moloch's Sanctum at the bottom.</li>
<li>Your god cannot answer prayers there: <span class="msg">Since you are in Gehennom, [your god] can't help you.</span></li>
</ul></li>
<li><strong>The way back:</strong>
<ul>
<li>Climb to the top with the Amulet.</li>
<li>Cross the Elemental Planes: Earth, Air, Fire, Water.</li>
<li>On the Astral Plane, offering the Amulet to your god wins the game.</li>
</ul></li>
</ul>
<ul>
<li><kbd>Ctrl</kbd>+<kbd>O</kbd> (<code>#overview</code>): lists the levels you have visited and what is on them.</li>
<li><code>#annotate</code>: adds your own note to a level.</li>
</ul>
<p class="src">dat/dungeon.lua · include/quest.h MIN_QUEST_LEVEL · src/mklev.c mk_knox_portal() · src/pray.c prayer_done()</p>

<h2>The Gnomish Mines</h2>
<ul>
<li>Entrance: a second down staircase on level 2, 3 or 4.</li>
<li>8 or 9 levels deep.</li>
<li>Open caves with no corridors.</li>
<li>Each ordinary Mines level:
<ul>
<li>Lit or dark with equal chance.</li>
<li>6 to 8 gnomes, a gnome lord, 2 dwarves.</li>
<li>3 more random monsters from the gnome (<span class="g c-brown">G</span>) or dwarf (<span class="g c-red">h</span>) classes.</li>
</ul></li>
<li>Peacefulness of gnomes, dwarves and hobbits:
<ul>
<li>Gnome or dwarf hero: all gnomes and dwarves peaceful.</li>
<li>Other heroes: hostile unless it shares your alignment.</li>
<li>Gnomes are neutral. Dwarves and hobbits are lawful.</li>
<li>Same alignment, still hostile: gnome half the time, dwarf 1 time in 6.</li>
</ul></li>
<li>What dwarves carry:
<ul>
<li>One dwarf in 4: a dwarvish iron helm ("hard hat"), a short sword, and either a mattock or an axe or spear with a shield.</li>
<li>Of the others, 1 in 3: a pick-axe.</li>
<li>Overall: pick-axe 1 dwarf in 4, mattock 1 in 8.</li>
</ul></li>
</ul>
<p class="src">dat/minefill.lua · src/sp_lev.c case LVLINIT_MINES: · src/makemon.c peace_minded() · src/makemon.c m_initweap()</p>
<h3>Minetown</h3>
<ul>
<li>The third or fourth level of the Mines: dungeon level 5 to 8.</li>
<li>One of 7 layouts. Six have shops and a temple with a priest. The seventh is Orcish Town.</li>
<li>Bustling Town:
<ul>
<li>The only layout with trees: two, beside one of its fountains. Ordinary Mines levels have none.</li>
<li>A candle shop, a tool shop, a general store, a food shop and a temple.</li>
<li>Placed peaceful: 2 gnomes, 2 dwarves, a hobbit, a goblin, a kobold and a dog.</li>
<li>Its other 8 gnomes, 3 gnome lords and 3 dwarves follow the usual peacefulness rule.</li>
</ul></li>
<li>Other layouts:
<ul>
<li>Only the Watch, the shopkeepers and the priest start peaceful.</li>
<li>Gnomes and dwarves follow the usual peacefulness rule.</li>
<li>Town Square, Alley Town, College Town and Bazaar Town are one big walled town with ordinary rooms placed around it. The up and down stairs are each in one of those outer rooms, joined to the rest by corridors. Arriving by stairs puts you in a small closed room, not in the town.</li>
<li>Each door of those rooms is secret 1 time in 8. A room whose walls show no doorway has secret doors; searching beside the wall finds them.</li>
</ul></li>
<li>The temple priest sells protection; see <a href="#/guide/basics/buying-protection">Buying protection</a>.</li>
<li>Items dropped on the temple altar show whether they are cursed; see <a href="#altars">Altars</a>.</li>
<li>Orcish Town, the town after orcs sacked it:
<ul>
<li>The shopkeepers are dead.</li>
<li>No priest.</li>
<li>The altar is unaligned.</li>
<li>Hostile orcs fill the level.</li>
</ul></li>
</ul>
<p class="src">Minetown · dat/dungeon.lua · dat/minetn-6.lua · dat/minetn-1.lua · dat/minetn-4.lua · src/mklev.c dodoor()</p>
<h4>The Watch</h4>
<ul>
<li>Picking a door's lock (lock pick, credit card or key) while a peaceful watchman can see you:
<ul>
<li>Each turn he notices 1 time in 3.</li>
<li>First time for that door: <span class="msg">Hey, stop picking that lock!</span></li>
<li>Next time: he arrests you and the whole Watch turns hostile.</li>
</ul></li>
<li>Kicking a door with a watchman in view:
<ul>
<li>Door breaks open: arrest at once.</li>
<li>Door stays shut: <span class="msg">Hey, stop damaging that door!</span> the first time, an arrest the next.</li>
</ul></li>
<li>Digging into a town door, wall, fountain or tree: a warning, then an arrest.</li>
<li>Zapping digging at one: arrest at once.</li>
<li>Attacking a peaceful monster where a watchman can see you: <span class="msg">Halt!  You're under arrest!</span></li>
<li>Killing hostile gnomes and dwarves gets no reaction.</li>
<li>The knock spell and a wand of opening unlock doors with no reaction.</li>
</ul>
<p class="src">src/monmove.c watch_on_duty() · src/dokick.c watchman_door_damage() · src/dig.c watch_dig() · src/mon.c peacefuls_respond()</p>
<h3>Mines' End</h3>
<ul>
<li>The bottom level of the Mines. It holds a luckstone.</li>
<li>Three layouts: the Gnome King's Wine Cellar, the Catacombs, the Mimic of the Mines.</li>
</ul>
<p class="src">Mines' End · dat/minend-2.lua luckstone · dat/minend-3.lua luckstone</p>
<Tabs label="Mines' End layouts">
<TabPanel name="Gnome King's Wine Cellar">
<h4>Gnome King's Wine Cellar</h4>
<LevelMap level="minend-2" label="Map of the Gnome King's Wine Cellar with the secret doors, the treasure, the wine cellar and the squares that change marked" />
<p class="src">dat/minend-2.lua Gnome King's wine cellar</p>
</TabPanel>
<TabPanel name="Catacombs">
<h4>Catacombs</h4>
<LevelMap level="minend-3" label="Map of the Catacombs with the five secret doors and three luckstone spots marked" />
<ul>
<li>You arrive by the up stairs in the middle of a small lit room, 9 squares by 5. Its only exits are secret doors 1 and 2 on the map.</li>
<li>Everything outside that room is a dark maze of narrow passages, with a few small rooms and two fountains.</li>
<li>Magic mapping does not work here.</li>
<li>Placed monsters: 5 mummies, an ettin mummy, 5 zombies, 2 vampires and 4 floating eyes, plus the level's ordinary random monsters.</li>
<li>Loot: 2 diamonds, 3 emeralds, 2 rubies, 2 amethysts and 7 random gems or glass; 5 scrolls, 4 spellbooks and 3 random objects.</li>
<li>The luckstone and a flint stone sit at two of three spots: the niches at A and C at one end of the level, or the small room at B at the other end. Each of those two spots also has a level teleporter. All three spots are behind secret doors: A behind 5, C behind 4, B behind 3.</li>
<li>5 secret doors in all; every other wall in the fixed rooms is solid.</li>
<li>Stepping onto a stone's spot fires its level teleporter before you can pick anything up. The trap is then gone, so the stone is there to collect when you come back.
<ul>
<li>Where it sends you: 1 time in 5, a random spot on this same level. Otherwise a random level from Dlvl 1 up to the one above this. You are confused for a few turns afterwards.</li>
<li>Magic resistance stops it (<span class="msg">You feel a wrenching sensation.</span>), but then the trap stays.</li>
<li>Teleport control lets you pick the level.</li>
</ul></li>
<li>The luckstone and the flint look alike (gray stones) and both weigh 10, so the kick test can&rsquo;t tell them apart. A shopkeeper can: a luckstone&rsquo;s base price is 60, a flint&rsquo;s is 1. The game gives no message when you pick up the luckstone.</li>
<li>The level&rsquo;s random gems can also include gray stones, a loadstone among them.</li>
<li>7 random traps. At this depth one can be a polymorph trap (see Polymorph traps under How fast it gets harder).</li>
</ul>
<p class="src">Catacombs · dat/minend-3.lua · src/sp_lev.c sel_set_door() · src/teleport.c level_tele_trap() · src/teleport.c random_teleport_level() · include/objects.h ROCK("luckstone"</p>
</TabPanel>
<TabPanel name="Mimic of the Mines">
<h4>Mimic of the Mines</h4>
<LevelMap level="minend-1" label="Map of the Mimic of the Mines with the seven secret doors and seven niches marked" />
<ul>
<li>The level:
<ul>
<li>Small closets ("niches") sit behind locked secret doors that look like ordinary wall.</li>
<li>Special levels can be flipped: the layout may be upside down or mirrored.</li>
<li>None of the level's walls can be dug.</li>
</ul></li>
<li>The 7 niches:
<ul>
<li>Contents are shuffled every game.</li>
<li>One real luckstone.</li>
<li>One real loadstone.</li>
<li>Four mimics disguised as gray stones: luckstone, loadstone, flint, touchstone.</li>
<li>One empty niche.</li>
<li>One niche is in the open with no door.</li>
<li>The other six each have one secret door. One of them has a second secret door in front of it.</li>
</ul></li>
<li>Only the real luckstone and real loadstone niches have a <strong>ruby and worthless red glass</strong>.</li>
<li>Kicking a gray stone:
<ul>
<li>A kick moves an object only if half your Strength minus its weight &divide; 40 is at least 2.</li>
<li>Loadstone (weight 500): never moves. <span class="msg">Thump!</span></li>
<li>Luckstone (weight 10): knocked away.</li>
<li>A wall or closed door right behind the stone: any stone goes <span class="msg">Thump!</span></li>
<li>A kick moves only the top object of a pile.</li>
</ul></li>
<li>Loadstones are generated cursed. A cursed loadstone cannot be dropped once picked up.</li>
<li>Searching (<kbd>s</kbd>):
<ul>
<li>Reveals a disguised mimic next to you.</li>
<li>Finds each adjacent secret door 1 time in 7 at Luck 0.</li>
<li>A count repeats it: <kbd>n</kbd><kbd>20</kbd><kbd>s</kbd> with number_pad on, <kbd>20s</kbd> without it.</li>
</ul></li>
<li>Touching a mimic sticks you to it.</li>
</ul>
<p class="src">dat/minend-1.lua Mimic of the Mines · src/dokick.c really_kick_object() · src/detect.c dosearch0() · src/detect.c mfind0()</p>
</TabPanel>
</Tabs>

<h2>Sokoban</h2>
<p>A side branch named after the Japanese box-pushing puzzle game.</p>
<ul>
<li><strong>Getting there:</strong>
<ul>
<li>The level right after the Oracle has two up staircases. The extra one leads to Sokoban.</li>
<li>The branch climbs through four levels.</li>
<li>Each level has one of two fixed layouts.</li>
</ul></li>
<li><strong>The puzzle:</strong>
<ul>
<li>Boulders pushed into the holes and pits clear the way. A filled hole becomes floor.</li>
<li>A boulder cannot be pushed diagonally.</li>
<li>You cannot squeeze diagonally between boulders.</li>
</ul></li>
<li><strong>Spare boulders:</strong>
<ul>
<li>Each level has 1 to 5 more boulders than holes and pits.</li>
<li>A boulder pushed into a corner cannot be pushed out again.</li>
</ul></li>
<li><strong>Luck penalties, &minus;1 each:</strong>
<ul>
<li>Breaking a boulder (force bolt, wand of striking).</li>
<li>Polymorphing a boulder.</li>
<li>Reading a scroll of earth.</li>
<li>Squeezing onto a boulder's square.</li>
<li>Stepping over a boulder as a giant.</li>
<li>Dismounting onto a boulder.</li>
</ul></li>
<li><strong>No flying over:</strong> levitating, flying, jumping or being thrown across a hole or pit drops you into it.</li>
<li><strong>Other rules:</strong>
<ul>
<li>No teleporting.</li>
<li>The walls cannot be dug.</li>
<li>Digging down works on every level except the entrance level, whose floor is hard. It costs no Luck and drops you to the level below.</li>
</ul></li>
<li><strong>Followers:</strong> a monster next to you when you change level comes along if it is a stalker: soldiers and the Watch, trolls, zombies, vampires, wraiths and most demons.</li>
<li><strong>Rolling boulder traps (new in 5.0):</strong>
<ul>
<li>They are in the goal corridors.</li>
<li>Triggering one rolls a boulder along the corridor.</li>
<li>They start with no boulder of their own.</li>
</ul></li>
<li><strong>Pets and those traps:</strong>
<ul>
<li>5.0.0: pets treat the traps as dangerous.</li>
<li>An unleashed pet steps onto a trap it has seen 1 time in 40. It can get stuck between two of them.</li>
<li>A leashed pet steps onto it.</li>
<li>5.0.1: monsters ignore these traps.</li>
</ul></li>
<li><strong>Loot:</strong>
<ul>
<li>Every level: 4 food items, a ring and a wand.</li>
<li>Entrance level: also 2 scrolls of earth.</li>
<li>Top level: a treasure zoo (a room full of sleeping monsters and gold) and the prize.</li>
</ul></li>
<li><strong>The prize</strong> is a bag of holding or an amulet of reflection. Each of the two top layouts gives its own prize 3 times in 4 and the other 1 time in 4.</li>
</ul>
<p class="src">Sokoban · dat/soko1-1.lua bag of holding · src/trap.c sokoban_guilt() · doc/fixes5-0-1.txt Sokoban rolling boulder</p>

<h2>The middle game (levels 10 to 25)</h2>
<h3>How fast it gets harder</h3>
<ul>
<li>Difficulty of a randomly generated monster:
<ul>
<li>At most (dungeon level + your experience level) &divide; 2.</li>
<li>At least dungeon level &divide; 6.</li>
<li>Each level descended and each level gained raises the maximum by half a point.</li>
</ul></li>
<li>Experience levels:
<ul>
<li>XL11 needs 10,000 points.</li>
<li>Each level after that needs twice as many as the one before. XL14 needs 80,000.</li>
</ul></li>
<li>Shallowest level for a trap:
<ul>
<li>Level teleporter: level 5.</li>
<li>Land mine: level 6.</li>
<li>Polymorph trap: level 8.</li>
</ul></li>
<li>Polymorph traps:
<ul>
<li>With magic resistance the trap does nothing to you.</li>
<li>Without it the trap polymorphs you and is used up. One outcome keeps your race but rerolls you (<span class="msg">You feel like a new man!</span>):
<ul>
<li>Experience level changes by &minus;2 to +2, and your peak level drops with it, so restore ability and full healing can&rsquo;t undo a loss. A dip to level 0 kills you.</li>
<li>Intrinsics tied to the lost levels go with them, each with its own message.</li>
<li>Strength, Dexterity, Constitution and Charisma each move &minus;2 to +2, maximum included. Intelligence and Wisdom stay.</li>
<li>Max HP and max Pw are rebuilt for the new level; current HP and Pw keep their proportion. Hunger is reset.</li>
<li>1 time in 10 your sex changes.</li>
</ul></li>
<li>A monster that steps on one and fails a resistance roll turns into a random monster. The trap stays. The new form is picked from almost every monster, ignoring depth and the Gehennom-only rule, so a level with a polymorph trap can fill up with things like demons and adult dragons.</li>
<li>Worn iron shoes become kicking boots and worn kicking boots become iron shoes, whether or not you resist. That uses up the trap.</li>
</ul></li>
</ul>
<p class="src">include/monst.h monmax_difficulty · src/exper.c newuexp() · src/mklev.c traptype_rnd() · src/trap.c trapeffect_poly_trap() · src/mon.c select_newcham_form() · src/polyself.c newman() · src/attrib.c redist_attr()</p>
<h3>Level teleporters</h3>
<ul>
<li>Moving onto one you have seen:
<ul>
<li>The game asks <span class="msg">Really step onto that level teleporter?</span></li>
<li>The question comes from the default <code>paranoid_confirmation:trap</code>.</li>
<li>The <kbd>m</kbd> prefix skips it.</li>
</ul></li>
<li>It is a magic trap: levitating or flying does not carry you over it.</li>
<li>With magic resistance: you feel <span class="msg">a wrenching sensation</span> and nothing happens. The trap stays.</li>
<li>Without magic resistance:
<ul>
<li>The trap is used up.</li>
<li>One time in 5 you stay where you are.</li>
<li>Otherwise the new level is picked evenly from level 1 to three levels below yours, skipping your own. From level 10: levels 1 to 13.</li>
<li>With teleport control you choose the level.</li>
<li>Without teleport control you are confused for 3 more turns afterwards.</li>
</ul></li>
</ul>
<p class="src">Level teleporter · src/teleport.c level_tele_trap() · src/teleport.c random_teleport_level() · src/trap.c floor_trigger()</p>
<h3>Mid-game threats</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Threat</th><th>Difficulty</th><th>What it does</th></tr></thead>
<tbody>
<tr><td>Soldier ant</td><td>7</td><td>Speed 18. Each turn: bite 2d4, sting 3d4 with poison.</td></tr>
<tr><td>Cockatrice, chickatrice</td><td>8, 7</td><td>Hitting one bare-handed: stoned at once. Its touch hits: it hisses 1 time in 3. A hiss starts slow stoning 1 time in 10 (every time at new moon). Cure for slow stoning: eating a lizard corpse or an acidic corpse. A lizard corpse never rots.</td></tr>
<tr><td>Mind flayer</td><td>13</td><td>Three tentacle attacks that lower Intelligence. A tentacle hit at minimum Intelligence kills you. A worn helmet blocks each tentacle hit 7 times in 8. Master mind flayer (difficulty 19): five tentacles.</td></tr>
<tr><td>Soldiers</td><td>8&ndash;14</td><td>Soldiers and sergeants come in groups. They are human: Elbereth does not scare them.</td></tr>
<tr><td>Energy vortex</td><td>9</td><td>Engulfs you. Inside: shocks you half the time unless you resist shock, drains magic energy 3 times in 4. Hitting it shocks you.</td></tr>
<tr><td>Nymphs</td><td>5</td><td>Steal one item and teleport away.</td></tr>
<tr><td>Wands</td><td>&ndash;</td><td>A hostile monster with hands that is neither an animal nor mindless can pick up and zap wands. It zaps only along a straight line to you. A death ray kills you unless you have magic resistance. Reflection bounces any ray.</td></tr>
<tr><td>Medusa</td><td>25</td><td>Her gaze turns you to stone. See <a href="#medusa">below</a>.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/uhitm.c mhitm_ad_drin() · src/mhitu.c gulpmu() · src/muse.c find_offensive()</p>
<h3>Magic resistance and reflection</h3>
<ul>
<li>Magic resistance:
<ul>
<li>Stops wands of death, polymorph traps, level teleporters, and monster spells such as destroy armor and touch of death.</li>
<li>Sources: a cloak of magic resistance, gray dragon scales or scale mail, some quest artifacts.</li>
</ul></li>
<li>Reflection:
<ul>
<li>Bounces rays, including death rays, and Medusa's gaze.</li>
<li>Sources: an amulet of reflection (one of the two Sokoban prizes), a shield of reflection, silver dragon scales or scale mail.</li>
</ul></li>
</ul>
<p class="src">Magic resistance · Reflection · src/mcastu.c mcast_destroy_armor() · src/zap.c zhitu()</p>
<h3>Medusa</h3>
<ul>
<li>Her level:
<ul>
<li>Four layouts. On all of them her island lies across water from the up stairs.</li>
<li>No teleporting on the level.</li>
<li>She starts asleep on the down stairs.</li>
</ul></li>
<li>Her gaze:
<ul>
<li>Stones you only if you can see her.</li>
<li>Being blind protects you completely.</li>
<li>Being invisible does not protect you.</li>
<li>Reflection sends it back at her. The reflected gaze stones her if she can see you.</li>
</ul></li>
<li>Telepathy (from eating a floating eye corpse) shows you every monster with a mind while you are blind.</li>
<li>A mirror applied toward her:
<ul>
<li>Stones her if she is awake.</li>
<li>Fails while you are invisible. She cannot see invisible: she <span class="msg">fails to notice your mirror</span>.</li>
<li>Works while you are blindfolded.</li>
</ul></li>
<li>Eating her corpse turns you to stone.</li>
</ul>
<p class="src">Medusa · src/mhitu.c gazemu() · src/apply.c use_mirror() · include/mondata.h flesh_petrifies</p>

<h3>Crossing the water to Medusa</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Way across</th><th>How common</th><th>Notes</th></tr></thead>
<tbody>
<tr><td class="name">Potion of levitation</td><td>4% of potions; base 200</td><td>Blessed: 251&ndash;300 turns, and <kbd>&gt;</kbd> lands you early. Uncursed: 11&ndash;150 turns. Cursed: you come down the next turn.</td></tr>
<tr><td class="name">Spell of levitation</td><td>Level 4 escape spellbook; base 400</td><td>Like an uncursed potion. Skilled in escape spells: like a blessed one.</td></tr>
<tr><td class="name">Ring of levitation</td><td>1 ring in 28; base 200</td><td>You float while you wear it. A cursed one will not come off.</td></tr>
<tr><td class="name">Levitation boots</td><td>Base 30, like fumble boots</td><td>Same as the ring. Nine in 10 randomly generated pairs are cursed.</td></tr>
<tr><td class="name">Water walking boots</td><td>Base 50, like speed and jumping boots</td><td>You walk on the water.</td></tr>
<tr><td class="name">Amulet of flying</td><td>6% of amulets; new in 5.0</td><td>You fly over the water.</td></tr>
<tr><td class="name">Wand of cold, frost horn, cone of cold</td><td>Wand: 4% of wands, base 175. Horn: base 50. Spell: level 4 attack</td><td>Each ray travels 7 to 13 squares and freezes the water it crosses. A wand or horn starts with 4 to 8 charges. The ice lasts 50 to 2,000 turns. Occasionally it never melts. Without cold resistance you slip on the ice every other step.</td></tr>
<tr><td class="name">Amulet of magical breathing</td><td>7.5% of amulets</td><td>You walk along the bottom. Eels cannot drown you. Your pack gets wet when you go in and 1 step in 5 after that: scrolls blank, potions dilute, spellbooks fade. Only an oilskin sack, ice box, large box or chest keeps its contents dry. A cursed one leaks 1 time in 3.</td></tr>
<tr><td class="name">Boulders</td><td>Boulders on the level; scrolls of earth</td><td>A boulder pushed into water fills that square 9 times in 10.</td></tr>
</tbody>
</table>
</div>
<ul>
<li><strong>Eels drown you even while you float.</strong>
<ul>
<li>Giant eels, electric eels and the kraken attack from a water square next to you.</li>
<li>One hit in 10 wraps around you.</li>
<li>Once you are wrapped, its next hit drowns you.</li>
<li>Levitation, flying, water walking and ice do not stop this.</li>
<li>Magical breathing stops the drowning.</li>
<li>An oilskin cloak, or a greased cloak or body armor if it is your outermost layer, makes them slip off. A cursed one works 2 times in 3.</li>
</ul></li>
<li>Medusa's gaze works once she wakes; see <a href="#medusa">Medusa</a>.</li>
</ul>
<p class="src">src/potion.c peffect_levitation() · src/zap.c start_melt_ice_timeout() · src/trap.c water_damage() · src/mhitu.c u_slip_free()</p>

<h3>Digging down past the water</h3>
<p>Medusa's level has no hard floor.</p>
<ul>
<li>Digging down on the up-stairs island:
<ul>
<li>A pick-axe or dwarvish mattock applied with <kbd>&gt;</kbd> as the direction, or a wand of digging zapped down.</li>
<li>You fall to the Castle level and land on its west side, near its up stairs.</li>
</ul></li>
<li>A hole dug beside water can fill up and drop you in:
<ul>
<li>One water square next to you: 1 in 2.</li>
<li>Two: 2 in 3, and so on.</li>
<li>No water on any of the eight sides: safe.</li>
</ul></li>
<li>Safe squares by layout:
<ul>
<li>Layouts 1 and 2: dozens near the up stairs.</li>
<li>Layout 3: none on the up-stairs island.</li>
<li>Layout 4: the up stairs are at a random spot in the east. Only the walled room there has any.</li>
</ul></li>
<li>Telling the layouts apart:
<ul>
<li><strong>1:</strong> you arrive on an island in the west. Her walled building is in the middle of the map.</li>
<li><strong>2:</strong> you arrive inside a dark walled hall in the west that also holds a titan and a gremlin.</li>
<li><strong>3:</strong> you arrive on a small island at the top center. Trees everywhere.</li>
<li><strong>4:</strong> you arrive in the east. Her palace with fountains is in the west. A kraken and a yellow dragon live there.</li>
</ul></li>
<li>Medusa stays alive. Climbing back up from the Castle puts you on her down stairs, where she starts asleep.</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · src/dig.c fillholetyp() · dat/castle.lua dir="down" · dat/medusa-4.lua stair-up</p>

<h3>Getting the crossing items</h3>
<ul>
<li><strong>Digging tools:</strong>
<ul>
<li>A dwarf carries a pick-axe 1 time in 4, a mattock 1 time in 8.</li>
<li>Shopkeepers will not let you in while you carry a pick-axe or mattock.</li>
</ul></li>
<li><strong>The engrave test:</strong>
<ul>
<li>Engraving with a wand of digging identifies it.</li>
<li>Wand of cold: <span class="msg">A few ice cubes drop from the wand.</span></li>
<li>A monster that zaps a cold ray at you drops the wand when you kill it.</li>
</ul></li>
<li><strong>Shop prices:</strong>
<ul>
<li>Boots at base 30: levitation or fumble.</li>
<li>Boots at base 50: water walking, speed or jumping.</li>
<li>Potions and rings at base 200 include levitation.</li>
<li>See the <a href="#/identify/price">price calculator</a>.</li>
</ul></li>
<li><strong>Curses:</strong>
<ul>
<li>An altar shows whether boots or a ring are cursed.</li>
<li>While levitating you cannot go downstairs or pick anything up.</li>
<li>Cursed levitation boots or a cursed ring of levitation will not come off.</li>
<li>Prayer counts them as major trouble.</li>
<li>Remove curse frees them.</li>
</ul></li>
<li><strong>Perseus's statue</strong> on Medusa's island holds levitation boots 1 time in 4 (3 in 4 on layout 2).</li>
</ul>
<p class="src">src/makemon.c m_initweap() · src/engrave.c ice cubes · src/pray.c TROUBLE_CURSED_LEVITATION · dat/medusa-2.lua levitation boots</p>

<h2>Altars</h2>
<ul>
<li><strong>Any altar, any alignment:</strong> items dropped on it show whether they are cursed.
<ul>
<li><span class="msg">There is a black flash</span>: cursed.</li>
<li><span class="msg">an amber flash</span>: blessed.</li>
<li>No flash: uncursed.</li>
<li>You must be able to see.</li>
</ul></li>
<li><kbd>;</kbd> or <kbd>:</kbd> on the altar shows its alignment.</li>
<li><strong>Praying on another god's altar</strong> never brings your own god's help.
<ul>
<li>On an altar of the opposite alignment (lawful against chaotic) it angers your god while your alignment record is above 0.</li>
</ul></li>
<li><strong>Converting an altar:</strong> a fresh corpse sacrificed with <code>#offer</code> on a cross-aligned altar.
<ul>
<li>Each try succeeds if <code>rn2(8 + XL) &gt; 5</code> (about 65% at XL 9).</li>
<li>Success: the altar turns to your alignment, +1 Luck.</li>
<li>Failure: &minus;1 Luck.</li>
<li>Either way a hostile minion of the altar's god can appear if your alignment record is very high.</li>
<li>Converting a temple's altar makes its priest hostile.</li>
</ul></li>
<li>With a negative alignment record, an offering on another god's altar converts <em>you</em> to that god.
<ul>
<li>It costs 3 Luck.</li>
<li>It works once per game.</li>
</ul></li>
<li><strong>Co-aligned altar:</strong> see <a href="#sacrificing-at-a-co-aligned-altar">Sacrificing at a co-aligned altar</a> and <a href="#making-holy-water">Making holy water</a>.</li>
<li><strong>Your own race:</strong> offering a corpse of your own race.
<ul>
<li>Lawful or neutral character: your god is angered, &minus;5 Luck.</li>
<li>A lawful or neutral altar becomes chaotic.</li>
<li>Chaotic character: gains alignment.</li>
<li>On a chaotic or unaligned altar a demon appears.</li>
</ul></li>
<li>Offering a former pet:
<ul>
<li>Upsets the altar's god.</li>
<li>Gives you permanent aggravate monster.</li>
</ul></li>
</ul>
<p class="src">Altar · src/do.c doaltarobj() · src/pray.c offer_different_alignment_altar() · src/pray.c sacrifice_your_race()</p>

<h3>Sacrificing at a co-aligned altar</h3>
<ul>
<li><code>#offer</code> while standing on the altar.</li>
<li>The corpse:
<ul>
<li>At most 50 turns old. Acid blobs have no age limit.</li>
<li>On the altar square or in your pack.</li>
<li>Value: the monster's difficulty + 1.</li>
<li>A partly eaten corpse is worth less.</li>
</ul></li>
<li>Unicorns:
<ul>
<li>Of the altar's own alignment: &minus;1 Wisdom and an upset god.</li>
<li>Of another alignment, on your own god's altar: +5 alignment and 3 extra value.</li>
</ul></li>
<li>Each sacrifice does the first of these that applies:
  <ul>
  <li>Your god is angry: the anger drops.</li>
  <li>Your alignment record is negative: the record rises (<span class="msg">You feel partially absolved.</span>).</li>
  <li>Your prayer timeout is above 0: the timeout drops.
    <ul>
    <li><span class="msg">You have a hopeful feeling.</span>: still above 0.</li>
    <li><span class="msg">You have a feeling of reconciliation.</span>: now 0.</li>
    </ul></li>
  <li>Otherwise you may get a gift.
    <ul>
    <li>At XL3+ with Luck 0 or more, the chance is 1 in (6 + 2 &times; gifts so far &times; artifacts in the game).</li>
    <li>A gift resets the prayer timeout.</li>
    </ul></li>
  <li>Otherwise your Luck rises.
    <ul>
    <li>Sacrifice never raises it above the corpse's value.</li>
    <li><span class="msg">You glimpse a four-leaf clover at your feet.</span>: it rose.</li>
    </ul></li>
  </ul></li>
</ul>
<p class="src">Sacrifice · src/pray.c sacrifice_value() · src/pray.c eval_offering() · src/pray.c offer_corpse()</p>

<h3>Making holy water</h3>
<ul>
<li>A successful prayer on a co-aligned altar blesses every potion of water on the altar, cursed ones included.</li>
<li>A prayer succeeds when all of these hold:
<ul>
<li>Your prayer timeout is low enough. With no trouble, "low enough" means 0.</li>
<li>Your Luck and alignment record are not negative.</li>
<li>Your god is not angry.</li>
</ul></li>
<li>Praying too soon adds to the timeout, costs 3 Luck and angers your god.</li>
<li>Dipping a stack into one holy water:
<ul>
<li>An uncursed stack of water becomes holy water. The one holy water is used up.</li>
<li>Any other uncursed stack, such as blank scrolls, becomes blessed.</li>
<li>A cursed stack becomes uncursed.</li>
</ul></li>
<li>Plain water comes from <code>#dip</code>ping potions into a fountain:
<ul>
<li>First dip: the potion is diluted.</li>
<li>Second dip: it becomes uncursed water.</li>
<li>Cursed potions become uncursed water too.</li>
</ul></li>
<li>A fountain dip that changes the potion:
<ul>
<li>Half the time nothing else happens.</li>
<li>Otherwise a 1 in 30 chance each of cursing the potion, a water demon, a water nymph and water moccasins.</li>
<li>After that the fountain dries up 1 time in 3.</li>
</ul></li>
<li>The Oracle level has four fountains.</li>
</ul>
<p class="src">Holy water · src/pray.c water_prayer() · src/potion.c H2Opotion_dip() · src/fountain.c dipfountain()</p>

<h2>Special rooms</h2>
<ul>
<li>A sleeping monster on nearly every square.</li>
<li>The message appears the first time you enter.</li>
</ul>
<FilterTable placeholder="Filter special rooms">
<table>
<thead><tr><th>Room</th><th>Message on entering</th><th>From level</th><th>What is in it</th></tr></thead>
<tbody>
<tr><td class="name">Throne room</td><td><span class="msg">You enter an opulent throne room!</span></td><td>5</td><td>Kobolds, gnomes, hobgoblins, bugbears and orcs; deeper, also centaurs, trolls, giants and dragons. A ruler with a mace sleeps on the <a href="#thrones">throne</a>. A chest, the royal coffers, holds gold and other loot.</td></tr>
<tr><td class="name">Leprechaun hall</td><td><span class="msg">You enter a leprechaun hall!</span></td><td>6</td><td>Leprechauns. Gold on every square. A leprechaun that hits you steals gold and teleports away.</td></tr>
<tr><td class="name">Treasure zoo</td><td><span class="msg">Welcome to David's treasure zoo!</span></td><td>7</td><td>Random monsters of any kind. Gold on every square.</td></tr>
<tr><td class="name">Beehive</td><td><span class="msg">You enter a giant beehive!</span></td><td>10</td><td>Killer bees. A queen bee in the middle. Lumps of royal jelly on about a third of the squares. Bees are fast. Their sting is poisonous.</td></tr>
<tr><td class="name">Graveyard</td><td><span class="msg">You have an uncanny feeling...</span> (at midnight <span class="msg">Run away!  Run away!</span>)</td><td>12</td><td>Zombies, wraiths and ghosts; deeper, vampires and the odd demon. Old corpses, graves, some chests and large boxes. Eating a wraith corpse raises your experience level.</td></tr>
<tr><td class="name">Anthole</td><td><span class="msg">You enter an anthole!</span></td><td>13</td><td>One kind of ant throughout: giant, soldier or fire. Food on about a third of the squares.</td></tr>
<tr><td class="name">Barracks</td><td><span class="msg">You enter a military barracks!</span></td><td>15</td><td>Soldiers, some sergeants, a few lieutenants, rarely a captain. A few chests and large boxes. Soldiers are human: Elbereth does not scare them.</td></tr>
<tr><td class="name">Swamp</td><td><span class="msg">It looks rather muddy down here.</span></td><td>16</td><td>Pools in a checkerboard. Some hold giant eels, piranhas or electric eels, which can wrap around you and drown you. Fungi grow on some of the dry squares.</td></tr>
<tr><td class="name">Cockatrice nest</td><td><span class="msg">You enter a disgusting nest!</span></td><td>17</td><td>Cockatrices. Statues with items inside. Touching a cockatrice with bare skin turns you to stone.</td></tr>
</tbody>
</table>
</FilterTable>
<ul>
<li>"From level" is the shallowest level the room can appear on.</li>
<li>Most levels have none.</li>
<li><strong>Waking:</strong>
<ul>
<li>Everything starts asleep.</li>
<li>Throne room, zoo, graveyard or swamp: when you enter, each monster wakes 1 time in 3. With stealth, none do.</li>
<li>Other rooms: they sleep until disturbed.</li>
</ul></li>
<li><strong>The throne room ruler</strong> depends only on depth. The game rolls 1 to the level's difficulty:
<ul>
<li>1 or 2: gnome ruler.</li>
<li>3 to 5: dwarf ruler.</li>
<li>6 to 9: elven monarch.</li>
<li>10 or more: ogre tyrant.</li>
</ul></li>
<li>The row or column of floor just inside the door is left empty.</li>
</ul>
<p class="src">Special room · src/mklev.c makelevel() · src/hack.c check_special_room() · src/mkroom.c fill_zoo()</p>

<h2>Themed rooms</h2>
<ul>
<li>New in 5.0: the level generator can give a room a theme.</li>
<li>Weights in that choice:
<ul>
<li>Plain room: 1,000.</li>
<li>Room with one of the fills below: 10.</li>
<li>Each special layout further down: 1.</li>
</ul></li>
<li>A shaped room gets one of the fills 30% of the time.</li>
</ul>
<FilterTable placeholder="Filter themed rooms">
<table>
<thead><tr><th>Room</th><th>What is in it</th></tr></thead>
<tbody>
<tr><td class="name">Garden</td><td>A lit room whose walls are replaced by trees. One sleeping wood nymph per 6 squares, each with a 30% chance of a fountain.</td></tr>
<tr><td class="name">Temple of the gods</td><td>Three altars, one of each alignment. No priest.</td></tr>
<tr><td class="name">Storeroom</td><td>"Chests" on about 30% of the floor. Three in four are mimics pretending to be chests. Searching next to a mimic reveals it.</td></tr>
<tr><td class="name">Spider nest</td><td>Webs on about 30% of the floor. On level 9 and deeper, each web has a giant spider on it 80% of the time.</td></tr>
<tr><td class="name">Trap room</td><td>About 30% of the floor is one random kind of trap: arrow, dart, falling rock, bear trap, land mine, sleeping gas, rust or anti-magic.</td></tr>
<tr><td class="name">Boulder room</td><td>Level 4 or deeper. Boulders and rolling boulder traps on about 30% of the floor.</td></tr>
<tr><td class="name">Teleportation hub</td><td>Two to four teleport traps, already visible. Each sends you to its own fixed spot on the level.</td></tr>
<tr><td class="name">Buried treasure</td><td>A chest with 3 to 12 random items buried under the floor. Somewhere on the level a burned engraving gives directions, such as <span class="msg">Dig 12 east 3 south</span>.</td></tr>
<tr><td class="name">Buried zombies</td><td>Corpses buried under half the room's area. They rise as zombies after about 1,000 turns.</td></tr>
<tr><td class="name">Massacre</td><td>5 to 25 corpses of adventurers (valkyries, wizards, monks and so on), mostly of one kind.</td></tr>
<tr><td class="name">Ghost of an adventurer</td><td>A sleeping ghost on a pile of a dead adventurer's things: often a dagger, a weapon and armor, sometimes a bow and arrows, a ring or a scroll. Nothing in the pile is blessed.</td></tr>
<tr><td class="name">Statuary</td><td>5 to 25 statues and one to three statue traps. A statue trap's statue comes to life when you step onto it, find it by searching or kick it.</td></tr>
<tr><td class="name">Light source</td><td>A dark room with a lit oil lamp on the floor.</td></tr>
<tr><td class="name">Meat</td><td>Meatballs, enormous meatballs, meat sticks and meat rings on the floor. On level 9 and deeper, usually a flesh golem too.</td></tr>
<tr><td class="name">Ice room</td><td>The floor is ice. You can slip on it. One time in 4 the ice melts later.</td></tr>
<tr><td class="name">Cloud room</td><td>Filled with fog that blocks sight. One sleeping fog cloud per 4 squares.</td></tr>
</tbody>
</table>
</FilterTable>
<p>The special layouts:</p>
<ul>
<li><strong>Shapes:</strong>
<ul>
<li>L, T, S and Z shapes, a cross, three sizes of circle, a four-leaf clover.</li>
<li>A room with a 3&times;3 block of lava in the middle. The block is wall or water 30% of the time.</li>
</ul></li>
<li><strong>Rooms in rooms:</strong>
<ul>
<li>A room inside a room.</li>
<li>Nested rooms.</li>
<li>A huge room that has another room inside 90% of the time.</li>
</ul></li>
<li><strong>Fake Delphi:</strong> a copy of the Oracle's chamber with no Oracle in it.</li>
<li><strong>Pillars:</strong> a 10&times;10 room with 2&times;2 pillars, all of one kind: wall 4 times in 7, otherwise lava, water or trees.</li>
<li><strong>Center feature:</strong> an odd-sized room with a cloud, lava, ice, water or a tree on its middle square.</li>
<li><strong>Mausoleum:</strong> a one-square closed room in the middle of a room.
<ul>
<li>Half the time it holds a mummy, vampire, lich or zombie.</li>
<li>Otherwise it holds a human corpse.</li>
<li>One time in 5 it has a secret door.</li>
</ul></li>
<li><strong>Water-surrounded vault:</strong> a 2&times;2 closed room inside a moat.
<ul>
<li>Four chests.</li>
<li>A giant zombie, ettin zombie or vampire lord.</li>
<li>One chest holds a scroll, ring or wand of teleportation, or a wand of digging.</li>
</ul></li>
<li><strong>Twin businesses</strong> (level 4 and deeper): a weapon shop and an armor shop side by side.</li>
</ul>
<p class="src">Themed room · dat/themerms.lua themeroom_fills · dat/themerms.lua frequency = 1000 · dat/themerms.lua Water-surrounded vault</p>

<h2>Fixtures</h2>
<h3>Fountains <span class="g c-blue">&#123;</span></h3>
<ul>
<li>One drink in 30 summons a water demon.
<ul>
<li>It grants a wish with a chance of 20% minus 1% per level of difficulty: 15% on level 5, zero from level 20 down.</li>
<li>Otherwise it attacks.</li>
</ul></li>
<li><code>#dip</code>ping a long sword at experience level 5 or more:
<ul>
<li>Lawful character: Excalibur 1 time in 30.</li>
<li>Knights have better odds; see <a href="#/role/knight">Knight</a>.</li>
<li>Character who is not lawful: the sword is cursed.</li>
<li>Either way the fountain disappears.</li>
</ul></li>
<li>Dipping a scroll blanks it.</li>
<li>Drying up a fountain in Minetown: a warning the first time, an angry Watch after that.</li>
</ul>
<p class="src">Fountain · src/fountain.c drinkfountain() · src/fountain.c dowaterdemon() · src/fountain.c dryup()</p>
<h3>Sinks <span class="g c-gray">#</span></h3>
<ul>
<li>A ring dropped into a sink gives a message that depends on its type; see <a href="#/identify/ring/the-sink-test">the sink test</a>.</li>
<li>Kicking a sink can bring up, once each:
<ul>
<li>A black pudding.</li>
<li>The "dish washer" (an amorous demon).</li>
<li>A ring.</li>
</ul></li>
</ul>
<p class="src">Sink · src/do.c dosinkring() · src/dokick.c The dish washer</p>
<h3>Trees <span class="g c-green">#</span></h3>
<ul>
<li><strong>Kicking one</strong> (<kbd>Ctrl</kbd>+<kbd>D</kbd>):
<ul>
<li>2 kicks in 3 hurt your foot and do nothing else.</li>
<li>Otherwise, usually: 2 to 8 fruit (apples, oranges, pears, bananas or eucalyptus leaves).</li>
<li>Sometimes: 2 to 5 angry killer bees.</li>
<li>Each tree gives fruit once and bees once.</li>
<li><span class="msg">You hear a low buzzing.</span> after a kick: that tree still has bees.</li>
</ul></li>
<li><strong>Killer bees</strong> are fast.
<ul>
<li>Without poison resistance, 1 sting in 8 poisons you.</li>
<li>Most poisonings cost 6 to 15 HP or 2 to 4 Strength.</li>
<li>One in 30 does 10 to 34 damage and lowers your maximum HP. It kills you if the damage is at least your current HP.</li>
</ul></li>
<li>Eucalyptus leaf:
<ul>
<li>Uncursed, eaten: cures illness and vomiting.</li>
<li>Applied: a tin whistle, or a magic whistle if blessed.</li>
</ul></li>
<li><strong>Cutting one down</strong> takes an axe.
<ul>
<li>The square becomes floor.</li>
<li>One time in 5 a fruit drops.</li>
</ul></li>
<li><strong>In Minetown</strong>
<ul>
<li>Chopping a tree: a warning the first time, an arrest after that.</li>
<li>Kicking trees gets no reaction from the Watch.</li>
</ul></li>
</ul>
<p class="src">Tree · src/dokick.c low buzzing · src/attrib.c poisoned() · src/dig.c You cut down the tree</p>
<h3>Thrones <span class="g c-yellow">\</span></h3>
<ul>
<li><code>#sit</code> on one.</li>
<li>Two times in three nothing happens (<span class="msg">You feel somehow out of place...</span>).</li>
<li>After every sit, the throne vanishes 1 time in 3.</li>
<li>With Luck 0 or more, the wish comes up about 1 sit in 39.</li>
</ul>
<p>Otherwise one of 13 equally likely effects:</p>
<ul>
<li>+1 to a random attribute.</li>
<li>A full heal that also cures blindness and sickness, plus 4 maximum HP if you were nearly at full.</li>
<li>A wish. With negative Luck it may give +1 Luck instead.</li>
<li>Genocide of one kind of monster.</li>
<li>Identification of some or all of your pack.</li>
<li>See invisible. If you already have it, or your Luck is negative, a map of the level instead.</li>
<li>Teleportation elsewhere on the level. With negative Luck, monsters on the level are aggravated instead.</li>
<li>An electric shock for up to 30 HP (up to 6 if shock resistant).</li>
<li>A random attribute drops by 3 to 6, plus up to 10 damage.</li>
<li>All the gold you carry disappears.</li>
<li>Up to ten throne room monsters appear around you.</li>
<li>A curse: with positive Luck, long blindness and lost Luck. Otherwise some of your items are cursed.</li>
<li>Confusion.</li>
</ul>
<p class="src">Throne · src/sit.c throne_sit_effect()</p>
<h3>Doors</h3>
<ul>
<li>A locked door opens to:
<ul>
<li>A kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>).</li>
<li>An unlocking tool: key, lock pick or credit card.</li>
<li>The knock spell or a wand of opening.</li>
</ul></li>
<li><code>#force</code> works only on boxes.</li>
<li>Breaking a shop's door: the shopkeeper demands 400 gold.</li>
<li>Diagonal moves:
<ul>
<li>Nothing can move diagonally through a doorway that has a door in it, open or closed.</li>
<li>An empty or broken doorway allows it.</li>
<li>You and monsters can attack diagonally into and out of any doorway.</li>
</ul></li>
</ul>
<p class="src">Door · src/hack.c test_move() · src/mon.c monnear() · src/lock.c doforce()</p>
<h3>Other things you will see</h3>
<ul>
<li><strong>Statues</strong> are drawn with the monster's own symbol.
<ul>
<li><kbd>;</kbd> tells a statue from a monster.</li>
<li>Some contain items. A force bolt or wand of striking breaks the statue and releases them.</li>
</ul></li>
<li><strong>Iron bars</strong> block movement. You can see through them.</li>
<li><strong>Floor writing</strong> is usually a random rumor or saying with a quarter of its letters rubbed out.
<ul>
<li><span class="msg">ad aerarium</span> ("to the treasury") is written in front of a hidden closet with a teleport trap.</li>
<li>Below level 15 the trap can be a level teleporter.</li>
</ul></li>
<li><strong>Graves:</strong> digging one up.
<ul>
<li>2 times in 5: an old corpse.</li>
<li>1 time in 5 each: a zombie, a mummy.</li>
<li>Otherwise nothing.</li>
<li>Lawful characters lose alignment.</li>
</ul></li>
</ul>
<p class="src">src/zap.c break_statue() · src/engrave.c random_engraving() · src/mklev.c makeniche() · src/dig.c dig_up_grave()</p>

<h2>Sounds</h2>
<p>Messages that begin <span class="msg">You hear</span> tell you what is on the level.</p>
<div class="table-wrap">
<table>
<thead><tr><th>You hear…</th><th>There is…</th></tr></thead>
<tbody>
<tr><td>someone cursing shoplifters; the chime of a cash register</td><td>a shop</td></tr>
<tr><td>the footsteps of a guard on patrol; someone counting gold coins; someone searching</td><td>a vault. Counting: gold is still in it. Searching: it is empty.</td></tr>
<tr><td>bubbling water; water falling on coins; the splashing of a naiad</td><td>a fountain</td></tr>
<tr><td>a slow drip; a gurgling noise</td><td>a sink</td></tr>
<tr><td>a low buzzing; an angry drone</td><td>a beehive</td></tr>
<tr><td>the tones of courtly conversation; a sceptre pounded in judgment; someone shouting "Off with his head!" (or "her")</td><td>a <a href="#special-rooms">throne room</a></td></tr>
<tr><td>someone praising or beseeching a god; an animal carcass being offered in sacrifice; a strident plea for donations</td><td>a temple with a priest</td></tr>
<tr><td>a strange wind; convulsive ravings; snoring snakes</td><td>the Oracle</td></tr>
<tr><td>mosquitoes (or you smell marsh gas)</td><td>a swamp</td></tr>
<tr><td>blades being honed; loud snoring; dice being thrown</td><td>a barracks full of soldiers</td></tr>
<tr><td>a sound reminiscent of an elephant stepping on a peanut; a sound reminiscent of a seal barking</td><td>a zoo</td></tr>
<tr><td>(not a sound) you suddenly realize it is unnaturally quiet; the hair on the back of your neck stands up</td><td>a graveyard</td></tr>
</tbody>
</table>
</div>
<p class="src">Sounds · src/sounds.c dosounds()</p>
</GuidePage>
