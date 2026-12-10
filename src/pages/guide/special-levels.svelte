<script module lang="ts">
  export const title = "Special levels";
  export const summary = "The Gnomish Mines, Minetown, Mines' End, Sokoban, the Big Room, Fort Ludios, Medusa";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import LevelMap from "../../components/LevelMap.svelte";
  import TabPanel from "../../components/TabPanel.svelte";
  import Tabs from "../../components/Tabs.svelte";
</script>

<GuidePage {title} glyph="^" color="magenta">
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
<h2>Minetown</h2>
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
<li>Items dropped on the temple altar show whether they are cursed; see <a href="#/guide/dungeon/altars">Altars</a>.</li>
<li>Orcish Town, the town after orcs sacked it:
<ul>
<li>The shopkeepers are dead.</li>
<li>No priest.</li>
<li>The altar is unaligned.</li>
<li>Hostile orcs fill the level.</li>
</ul></li>
</ul>
<p class="src">Minetown · dat/dungeon.lua · dat/minetn-6.lua · dat/minetn-1.lua · dat/minetn-4.lua · src/mklev.c dodoor()</p>
<p>Three of the layouts are drawn from a fixed map. Town Square, Alley Town, College Town and Bazaar Town are built from rooms and have no map here.</p>
<Tabs label="Minetown layouts">
<TabPanel name="Orcish Town">
<h4>Orcish Town</h4>
<LevelMap level="minetn-1" label="Map of Orcish Town with its altar, fountains, doors and iron bars marked" />
<p class="src">dat/minetn-1.lua des.map</p>
</TabPanel>
<TabPanel name="Grotto Town">
<h4>Grotto Town</h4>
<LevelMap level="minetn-5" label="Map of Grotto Town with its shops, temple and fountains marked" />
<p class="src">dat/minetn-5.lua des.map</p>
</TabPanel>
<TabPanel name="Bustling Town">
<h4>Bustling Town</h4>
<LevelMap level="minetn-6" label="Map of Bustling Town with its shops, temple and fountains marked" />
<p class="src">dat/minetn-6.lua des.map</p>
</TabPanel>
</Tabs>
<h3>The Watch</h3>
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
<h2>Mines' End</h2>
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

<h2>The Big Room</h2>
<ul>
<li>One huge open level, on dungeon level 10 to 12, in 40% of games.</li>
<li>Thirteen layouts. Twelve are drawn from a map. The other is a maze of wide corridors scattered with boulders.</li>
<li>Monsters, items and traps are placed at random on all of them.</li>
</ul>
<p class="src">Big Room · dat/dungeon.lua name = "bigrm" · dat/bigrm-11.lua Boulder "maze" with wide corridors</p>
<Tabs label="Big Room layouts">
<TabPanel name="Layout 1">
<h4>Layout 1</h4>
<LevelMap level="bigrm-1" label="Map of the Big Room, layout 1" />
<p class="src">dat/bigrm-1.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 2">
<h4>Layout 2</h4>
<LevelMap level="bigrm-2" label="Map of the Big Room, layout 2" />
<p class="src">dat/bigrm-2.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 3">
<h4>Layout 3</h4>
<LevelMap level="bigrm-3" label="Map of the Big Room, layout 3" />
<p class="src">dat/bigrm-3.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 4">
<h4>Layout 4</h4>
<LevelMap level="bigrm-4" label="Map of the Big Room, layout 4" />
<p class="src">dat/bigrm-4.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 5">
<h4>Layout 5</h4>
<LevelMap level="bigrm-5" label="Map of the Big Room, layout 5" />
<p class="src">dat/bigrm-5.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 6">
<h4>Layout 6</h4>
<LevelMap level="bigrm-6" label="Map of the Big Room, layout 6" />
<p class="src">dat/bigrm-6.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 7">
<h4>Layout 7</h4>
<LevelMap level="bigrm-7" label="Map of the Big Room, layout 7" />
<p class="src">dat/bigrm-7.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 8">
<h4>Layout 8</h4>
<LevelMap level="bigrm-8" label="Map of the Big Room, layout 8" />
<p class="src">dat/bigrm-8.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 9">
<h4>Layout 9</h4>
<LevelMap level="bigrm-9" label="Map of the Big Room, layout 9" />
<p class="src">dat/bigrm-9.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 10">
<h4>Layout 10</h4>
<LevelMap level="bigrm-10" label="Map of the Big Room, layout 10" />
<p class="src">dat/bigrm-10.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 12">
<h4>Layout 12</h4>
<LevelMap level="bigrm-12" label="Map of the Big Room, layout 12" />
<p class="src">dat/bigrm-12.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 13">
<h4>Layout 13</h4>
<LevelMap level="bigrm-13" label="Map of the Big Room, layout 13" />
<p class="src">dat/bigrm-13.lua des.map</p>
</TabPanel>
</Tabs>

<h2>Fort Ludios</h2>
<ul>
<li>An optional level reached only by a magic portal. Nothing in it is needed to win.</li>
<li>The portal is inside a vault: a closed 2 by 2 room of gold with no door.
<ul>
<li>Only a vault in the main dungeon deeper than level 10 and above Medusa can hold it.</li>
<li>Each such vault has a 1 in 3 chance, until one gets it.</li>
<li>A level that already has a branch, or the Quest portal, is skipped.</li>
</ul></li>
<li>The level is the same every game apart from three squares. It can be flipped.</li>
</ul>
<LevelMap level="knox" label="Map of Fort Ludios with the arrival portal, the secret doors, the moat, the towers and the squares that change marked" />
<ul>
<li>You cannot teleport within the level, and none of its walls can be dug.</li>
<li>Placed monsters: Croesus, 16 soldiers, a lieutenant, 4 dragons, 4 giant eels and a stone giant.</li>
<li>The room west of the fort is a treasure zoo: sleeping monsters, each on a pile of gold.</li>
<li>The room in the east is a barracks full of soldiers.</li>
<li>The vault west of the throne room has gold on all 60 squares, 600 to 900 on each.</li>
<li>1 vault square in 3 is trapped: a land mine 2 times in 3, otherwise a spiked pit.</li>
<li>No monster is generated inside the vault or the towers.</li>
</ul>
<p class="src">Fort Ludios · dat/knox.lua Fort's entry is via a secret door · src/mklev.c mk_knox_portal() · src/mklev.c The portal to Ludios is special</p>

<h2>Medusa</h2>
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
<Tabs label="Medusa layouts">
<TabPanel name="Layout 1">
<h4>Layout 1</h4>
<LevelMap level="medusa-1" label="Map of Medusa's level, layout 1, with the stairs, doors and Medusa's place marked" />
<p class="src">dat/medusa-1.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 2">
<h4>Layout 2</h4>
<LevelMap level="medusa-2" label="Map of Medusa's level, layout 2, with the stairs, doors and Medusa's place marked" />
<p class="src">dat/medusa-2.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 3">
<h4>Layout 3</h4>
<LevelMap level="medusa-3" label="Map of Medusa's level, layout 3, with the stairs, doors and Medusa's place marked" />
<p class="src">dat/medusa-3.lua des.map</p>
</TabPanel>
<TabPanel name="Layout 4">
<h4>Layout 4</h4>
<LevelMap level="medusa-4" label="Map of Medusa's level, layout 4, with the stairs, doors and Medusa's place marked" />
<p class="src">dat/medusa-4.lua des.map</p>
</TabPanel>
</Tabs>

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
</GuidePage>
