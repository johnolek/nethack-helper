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
  {#snippet lead()}What is on each special level from the Gnomish Mines down to Medusa, and the rules each one has.{/snippet}

<h2>The Gnomish Mines</h2>
<ul>
<li>The entrance is a second down staircase on dungeon level 2, 3 or 4.</li>
<li>The Mines are 8 or 9 levels deep.</li>
<li>Their levels are open caves with no corridors.</li>
</ul>
<h3>Each ordinary Mines level</h3>
<ul>
<li>The level is lit 50% of the time and dark the rest.</li>
<li>It starts with 6 to 8 gnomes, a gnome lord and 2 dwarves.</li>
<li>It also starts with 3 random monsters from the gnome (<span class="g c-brown">G</span>) or dwarf (<span class="g c-red">h</span>) classes.</li>
</ul>
<h3>Peacefulness of gnomes, dwarves and hobbits</h3>
<ul>
<li>When you are a gnome or a dwarf, all gnomes and dwarves are peaceful.</li>
<li>Otherwise each one is hostile unless it shares your alignment.</li>
<li>Gnomes are neutral. Dwarves and hobbits are lawful.</li>
<li>A gnome that shares your alignment is still hostile 50% of the time, and a dwarf 17% of the time.</li>
</ul>
<h3>What dwarves carry</h3>
<ul>
<li>25% of dwarves carry a dwarvish iron helm ("hard hat"), a short sword, and either a mattock or an axe or spear with a shield.</li>
<li>33% of the other dwarves carry a pick-axe.</li>
<li>Overall, 25% of dwarves carry a pick-axe and 13% carry a mattock.</li>
</ul>
<p class="src">dat/minefill.lua · src/sp_lev.c case LVLINIT_MINES: · src/makemon.c peace_minded() · src/makemon.c m_initweap()</p>
<h2>Minetown</h2>
<ul>
<li>Minetown is the third or fourth level of the Mines, on dungeon level 5 to 8.</li>
<li>It has one of 7 layouts. Six have shops and a temple with a priest. The seventh is Orcish Town.</li>
<li>The temple priest sells protection. See <a href="#/guide/dungeon/buying-protection">Buying protection</a>.</li>
<li>Items dropped on the temple altar show whether they are <span class="cursed">cursed</span>. See <a href="#/guide/dungeon/altars">Altars</a>.</li>
</ul>
<h3>Bustling Town</h3>
<ul>
<li>Bustling Town is the only layout with trees. It has two, beside one of its fountains. Ordinary Mines levels have none.</li>
<li>It has a candle shop, a tool shop, a general store, a food shop and a temple.</li>
<li>It starts with 2 gnomes, 2 dwarves, a hobbit, a goblin, a kobold and a dog that are all peaceful.</li>
<li>Its other 8 gnomes, 3 gnome lords and 3 dwarves follow the rule in <a href="#/guide/special-levels/peacefulness-of-gnomes-dwarves-and-hobbits">Peacefulness of gnomes, dwarves and hobbits</a>.</li>
</ul>
<h3>Other layouts</h3>
<ul>
<li>Only the Watch, the shopkeepers and the priest start peaceful.</li>
<li>Gnomes and dwarves follow the rule in <a href="#/guide/special-levels/peacefulness-of-gnomes-dwarves-and-hobbits">Peacefulness of gnomes, dwarves and hobbits</a>.</li>
<li>Town Square, Alley Town, College Town and Bazaar Town are one big walled town with ordinary rooms placed around it. The up and down stairs are each in one of those outer rooms, joined to the rest by corridors.</li>
<li>Each door of those rooms is secret 13% of the time. A room whose walls show no doorway has secret doors. Searching beside the wall finds them.</li>
</ul>
<h3>Orcish Town</h3>
<ul>
<li>Orcish Town is the town after orcs sacked it.</li>
<li>The shopkeepers are dead, there is no priest and the altar is unaligned.</li>
<li>Hostile orcs fill the level.</li>
</ul>
<p class="src">Minetown · dat/dungeon.lua · dat/minetn-6.lua · dat/minetn-1.lua · dat/minetn-4.lua · src/mklev.c dodoor()</p>
<h3>The Watch</h3>
<ul>
<li>Digging into a town door, wall, fountain or tree brings a warning the first time and an arrest the next.</li>
<li>A zap of digging at one brings an arrest at once.</li>
<li>Attacking a peaceful monster where a watchman can see you brings <span class="msg">Halt!  You're under arrest!</span></li>
<li>Killing hostile gnomes and dwarves gets no reaction.</li>
<li>The knock spell and a wand of opening unlock doors with no reaction.</li>
</ul>
<h4>Picking a door's lock while a peaceful watchman can see you</h4>
<ul>
<li>A lock pick, a credit card and a key all count.</li>
<li>Each turn he notices 33% of the time.</li>
<li>The first time he notices at that door he says <span class="msg">Hey, stop picking that lock!</span></li>
<li>The next time he arrests you and the whole Watch turns hostile.</li>
<li>Locking a door draws no warning.</li>
</ul>
<h4>Kicking a door with a watchman in view</h4>
<ul>
<li>A door that breaks open brings an arrest at once.</li>
<li>A door that stays shut brings <span class="msg">Hey, stop damaging that door!</span> the first time and an arrest the next.</li>
</ul>
<p class="src">src/monmove.c watch_on_duty() · src/dokick.c watchman_door_damage() · src/dig.c watch_dig() · src/mon.c peacefuls_respond()</p>
<h3>Maps of Minetown</h3>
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
<h2>Mines' End</h2>
<ul>
<li>Mines' End is the bottom level of the Mines. It holds a luckstone.</li>
<li>It has three layouts: the Gnome King's Wine Cellar, the Catacombs and the Mimic of the Mines.</li>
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
<li>The level starts with 5 mummies, an ettin mummy, 5 zombies, 2 vampires and 4 floating eyes, plus its ordinary random monsters.</li>
<li>Its loot is 2 diamonds, 3 emeralds, 2 rubies, 2 amethysts, 7 random gems or glass, 5 scrolls, 4 spellbooks and 3 random objects.</li>
<li>The luckstone and a flint stone sit at two of three spots: the niches at A and C at one end of the level, or the small room at B at the other end. Each of those two spots also has a level teleporter. All three spots are behind secret doors: A behind 5, C behind 4, B behind 3.</li>
<li>There are 5 secret doors in all. Every other wall in the fixed rooms is solid.</li>
<li>Stepping onto a stone's spot fires its level teleporter before you can pick anything up. The trap is then gone.</li>
<li>20% of the time the teleporter does nothing more than <span class="msg">You shudder for a moment.</span> Otherwise it sends you to a random level from dungeon level 1 up to the one above this one. You are confused for a few turns afterward.</li>
<li>Magic resistance stops the teleporter with <span class="msg">You feel a wrenching sensation.</span> The trap then stays.</li>
<li>Teleport control lets you pick the level.</li>
<li>The luckstone and the flint are both gray stones that weigh 10, and both slide when kicked. A shop&rsquo;s price tells them apart: a luckstone&rsquo;s base price is 60 and a flint&rsquo;s is 1. The game gives no message when you pick up the luckstone.</li>
<li>The level&rsquo;s random gems can also include gray stones, a loadstone among them.</li>
<li>7 random traps. At this depth one can be a polymorph trap. See <a href="#/guide/traps/polymorph-traps">Polymorph traps</a>.</li>
</ul>
<p class="src">Catacombs · dat/minend-3.lua · src/sp_lev.c sel_set_door() · src/teleport.c level_tele_trap() · src/teleport.c random_teleport_level() · include/objects.h ROCK("luckstone"</p>
</TabPanel>
<TabPanel name="Mimic of the Mines">
<h4>Mimic of the Mines</h4>
<LevelMap level="minend-1" label="Map of the Mimic of the Mines with the seven secret doors and seven niches marked" />
<ul>
<li>Small closets ("niches") sit behind locked secret doors that look like ordinary wall.</li>
<li>The level can be flipped left to right or top to bottom.</li>
<li>None of the level's walls can be dug.</li>
<li>The contents of the 7 niches are shuffled every game. One holds the real luckstone and one the real loadstone. Four hold mimics disguised as gray stones: a luckstone, a loadstone, a flint and a touchstone. One is empty.</li>
<li>One niche is in the open with no door. The other six each have one secret door. One of them has a second secret door in front of it.</li>
<li>Only the real luckstone and real loadstone niches have a ruby and worthless red glass.</li>
<li>A kick moves an object only if half your Strength minus its weight &divide; 40 is at least 2.</li>
<li>A kicked loadstone (weight 500) never moves and gives <span class="msg">Thump!</span> A kicked luckstone (weight 10) is knocked away.</li>
<li>Any stone with a wall or closed door right behind it gives <span class="msg">Thump!</span></li>
<li>A kick moves only the top object of a pile.</li>
<li>Every randomly generated loadstone is <span class="cursed">cursed</span>. A <span class="cursed">cursed</span> loadstone cannot be dropped once picked up.</li>
<li>Searching with <kbd>s</kbd> reveals a disguised mimic next to you. It finds each adjacent secret door 14% of the time at Luck 0.</li>
<li>A count repeats the search: <kbd>n</kbd><kbd>20</kbd><kbd>s</kbd> with <code>number_pad</code> on, <kbd>20s</kbd> without it.</li>
<li>Touching a mimic sticks you to it.</li>
</ul>
<p class="src">dat/minend-1.lua Mimic of the Mines · src/dokick.c really_kick_object() · src/detect.c dosearch0() · src/detect.c mfind0()</p>
</TabPanel>
</Tabs>

<h2>Sokoban</h2>
<p>A side branch named after the Japanese box-pushing puzzle game.</p>
<h3>Getting there</h3>
<ul>
<li>The level right after the Oracle has two up staircases. The extra one leads to Sokoban.</li>
<li>The branch climbs through four levels.</li>
<li>Each level has one of two fixed layouts.</li>
</ul>
<h3>The puzzle</h3>
<ul>
<li>Boulders pushed into the holes and pits clear the way. A filled hole becomes floor.</li>
<li>A boulder cannot be pushed diagonally.</li>
<li>You cannot squeeze diagonally between boulders.</li>
<li>Levitating, flying, jumping or being thrown across a hole or pit drops you into it.</li>
</ul>
<h3>Spare boulders</h3>
<ul>
<li>Each level has 1 to 5 more boulders than holes and pits.</li>
<li>A boulder pushed into a corner cannot be pushed out again.</li>
</ul>
<h3>Luck penalties, &minus;1 each</h3>
<ul>
<li>Breaking a boulder, as force bolt and a wand of striking do.</li>
<li>Polymorphing a boulder.</li>
<li>Reading a scroll of earth.</li>
<li>Squeezing onto a boulder's square.</li>
<li>Stepping over a boulder as a giant.</li>
<li>Dismounting onto a boulder.</li>
</ul>
<h3>Other rules</h3>
<ul>
<li>You cannot teleport.</li>
<li>The walls cannot be dug.</li>
<li>Digging down works on every level except the entrance level, whose floor is hard. It costs no Luck and drops you to the level below.</li>
</ul>
<h3>Rolling boulder traps (new in 5.0)</h3>
<ul>
<li>They are in the goal corridors.</li>
<li>Triggering one rolls a boulder along the corridor.</li>
<li>They start with no boulder of their own.</li>
</ul>
<h3>Pets and rolling boulder traps</h3>
<ul>
<li>In 5.0.0 pets treat these traps as dangerous. An unleashed pet steps onto one it has seen 2.5% of the time, and it can get stuck between two of them. A leashed pet steps onto one.</li>
<li>In 5.0.1 monsters, pets among them, are not scared of these traps.</li>
</ul>
<h3>Loot</h3>
<ul>
<li>Every level has 4 food items, a ring and a wand.</li>
<li>The entrance level also has 2 scrolls of earth.</li>
<li>The top level has a treasure zoo (a room full of sleeping monsters and gold) and the prize.</li>
<li><strong>The prize</strong> is a bag of holding or an amulet of reflection. Each of the two top layouts gives its own prize 75% of the time and the other prize 25% of the time.</li>
</ul>
<p class="src">Sokoban · dat/soko1-1.lua bag of holding · dat/soko1-1.lua noteleport · src/trap.c sokoban_guilt() · doc/fixes5-0-1.txt Sokoban rolling boulder</p>

<h2>The Big Room</h2>
<ul>
<li>The Big Room is one huge open level, on dungeon level 10 to 12, in 40% of games.</li>
<li>It has thirteen layouts. Twelve are drawn from a map. The other is a maze of wide corridors scattered with boulders.</li>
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
<li>Fort Ludios is an optional level reached only by a magic portal. Nothing in it is needed to win.</li>
<li>The portal is inside a vault, a closed 2 by 2 room of gold with no door.</li>
<li>Only a vault in the main dungeon deeper than dungeon level 10 and above Medusa can hold it.</li>
<li>Each such vault has a 33% chance, until one gets it.</li>
<li>A level that already has a branch, or the Quest portal, is skipped.</li>
<li>The level is the same every game apart from three squares. It can be flipped.</li>
</ul>
<LevelMap level="knox" label="Map of Fort Ludios with the arrival portal, the secret doors, the moat, the towers and the squares that change marked" />
<ul>
<li>You cannot teleport within the level, and none of its walls can be dug.</li>
<li>The level starts with Croesus, 16 soldiers, a lieutenant, 4 dragons, 4 giant eels and a stone giant.</li>
<li>The room west of the fort is a treasure zoo: sleeping monsters, each on a pile of gold.</li>
<li>The room in the east is a barracks full of soldiers.</li>
<li>The vault west of the throne room has gold on all 60 squares, 600 to 900 on each.</li>
<li>33% of vault squares are trapped. A trapped square has a land mine 67% of the time and a spiked pit the rest.</li>
<li>No monster is created inside the vault or the towers.</li>
</ul>
<p class="src">Fort Ludios · dat/knox.lua Fort's entry is via a secret door · src/mklev.c mk_knox_portal() · src/mklev.c The portal to Ludios is special</p>

<h2>Medusa</h2>
<h3>Her gaze</h3>
<ul>
<li>Her gaze turns you to stone only if you can see her.</li>
<li>Being blind protects you completely.</li>
<li>Being invisible does not protect you.</li>
<li>Reflection sends it back at her. The reflected gaze turns her to stone if she can see you.</li>
<li>Telepathy (from eating a floating eye corpse) shows you every monster with a mind while you are blind.</li>
</ul>
<h3>A mirror applied toward her</h3>
<ul>
<li>The mirror turns her to stone if she is awake.</li>
<li>It fails while you are invisible. She cannot see invisible, and she <span class="msg">fails to notice your mirror</span>.</li>
<li>It works while you are blindfolded.</li>
</ul>
<h3>Her level</h3>
<ul>
<li>The level has four layouts. On all of them her island lies across water from the up stairs.</li>
<li>You cannot teleport on the level.</li>
<li>She starts asleep on the down stairs.</li>
<li>Eating her corpse turns you to stone.</li>
</ul>
<p class="src">Medusa · src/mhitu.c gazemu() · src/apply.c use_mirror() · include/mondata.h flesh_petrifies</p>
<h3>Maps of Medusa's level</h3>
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
<tr><td class="name">Potion of levitation</td><td>4% of potions. Base 200.</td><td>A <span class="blessed">blessed</span> potion lasts 251&ndash;300 turns, and <kbd>&gt;</kbd> lands you early. An uncursed potion lasts 11&ndash;150 turns. After a <span class="cursed">cursed</span> potion you come down the next turn.</td></tr>
<tr><td class="name">Spell of levitation</td><td>Level 4 escape spellbook. Base 400.</td><td>The spell works like an uncursed potion. When you are Skilled in escape spells it works like a <span class="blessed">blessed</span> one.</td></tr>
<tr><td class="name">Ring of levitation</td><td>3.6% of rings. Base 200.</td><td>You float while you wear it. A <span class="cursed">cursed</span> one will not come off.</td></tr>
<tr><td class="name">Levitation boots</td><td>Base 30, like fumble boots</td><td>They work like the ring. 90% of randomly generated pairs are <span class="cursed">cursed</span>.</td></tr>
<tr><td class="name">Water walking boots</td><td>Base 50, like speed and jumping boots</td><td>You walk on the water.</td></tr>
<tr><td class="name">Amulet of flying</td><td>6% of amulets. New in 5.0.</td><td>You fly over the water.</td></tr>
<tr><td class="name">Wand of cold, frost horn, cone of cold</td><td>The wand is 4% of wands, base 175. The horn is base 50. The spell is a level 4 attack spell.</td><td>Each ray travels 7 to 13 squares and freezes the water it crosses. A wand or horn starts with 4 to 8 charges. The ice lasts 50 to 2,000 turns. Occasionally it never melts. Without cold resistance you slip on the ice every other step.</td></tr>
<tr><td class="name">Amulet of magical breathing</td><td>7.5% of amulets</td><td>You walk along the bottom. Eels cannot drown you. Your pack gets wet when you go in and on 20% of your steps after that. Scrolls blank, potions dilute and spellbooks fade. Only an oilskin sack, ice box, large box or chest keeps its contents dry. A <span class="cursed">cursed</span> one leaks 33% of the time.</td></tr>
<tr><td class="name">Boulders</td><td>Boulders on the level. Scrolls of earth.</td><td>A boulder pushed into water fills that square 90% of the time.</td></tr>
</tbody>
</table>
</div>
<p>Medusa's gaze works once she wakes. See <a href="#medusa">Medusa</a>.</p>
<h4>Eels</h4>
<ul>
<li>Eels drown you even while you float.</li>
<li>Giant eels, electric eels and the kraken attack from a water square next to you.</li>
<li>10% of their hits wrap around you.</li>
<li>Once one is wrapped around you, its next hit drowns you.</li>
<li>Levitation, flying, water walking and ice do not stop this.</li>
<li>Magical breathing stops the drowning.</li>
<li>An oilskin cloak, or a greased cloak or body armor if it is your outermost layer, makes them slip off. A <span class="cursed">cursed</span> one works 67% of the time.</li>
</ul>
<p class="src">src/potion.c peffect_levitation() · src/zap.c start_melt_ice_timeout() · src/trap.c water_damage() · src/mhitu.c u_slip_free()</p>

<h3>Digging down past the water</h3>
<p>Medusa's level has no hard floor. Digging down leaves Medusa alive. Climbing back up from the Castle puts you on her down stairs, where she starts asleep.</p>
<h4>Digging down on the up-stairs island</h4>
<ul>
<li>A pick-axe or dwarvish mattock applied with <kbd>&gt;</kbd> as the direction digs a hole. So does a wand of digging zapped down.</li>
<li>You fall to the Castle level and land on its west side, near its up stairs.</li>
</ul>
<h4>A hole dug beside water</h4>
<ul>
<li>The hole can fill with water and drop you in.</li>
<li>With one water square next to you the chance is 50%. With two it is 67%, and each further water square raises it.</li>
<li>With no water on any of the eight sides the hole stays dry.</li>
</ul>
<h4>Safe squares by layout</h4>
<ul>
<li>Layouts 1 and 2 have dozens near the up stairs.</li>
<li>Layout 3 has none on the up-stairs island.</li>
<li>On layout 4 the up stairs are at a random spot in the east. Only the walled room there has any.</li>
</ul>
<h4>Telling the layouts apart</h4>
<ul>
<li><strong>Layout 1.</strong> You arrive on an island in the west. Her walled building is in the middle of the map.</li>
<li><strong>Layout 2.</strong> You arrive inside a dark walled hall in the west that also holds a titan and a gremlin.</li>
<li><strong>Layout 3.</strong> You arrive on a small island at the top center. Trees cover the level.</li>
<li><strong>Layout 4.</strong> You arrive in the east. Her palace with fountains is in the west. A kraken and a yellow dragon live there.</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · src/dig.c fillholetyp() · dat/castle.lua dir="down" · dat/medusa-4.lua stair-up</p>

<h3>Getting the crossing items</h3>
<ul>
<li><strong>Perseus's statue</strong> on Medusa's island holds levitation boots 25% of the time (75% on layout 2).</li>
<li>Dwarves carry pick-axes and mattocks. See <a href="#/guide/special-levels/what-dwarves-carry">What dwarves carry</a>.</li>
<li><a href="#/identify/wand">Wands</a> has the engraving messages of a wand of digging and a wand of cold.</li>
<li>A shop&rsquo;s price narrows down which boots, potions and rings are levitation. See <a href="#/identify/price">Price identification</a>.</li>
<li>An altar shows whether boots or a ring are <span class="cursed">cursed</span>. See <a href="#/guide/dungeon/altars">Altars</a>.</li>
<li>While levitating you cannot go downstairs or pick anything up.</li>
<li><span class="cursed">Cursed</span> levitation boots or a <span class="cursed">cursed</span> ring of levitation will not come off.</li>
<li>Prayer counts them as major trouble.</li>
</ul>
<p class="src">dat/medusa-2.lua levitation boots · src/pray.c TROUBLE_CURSED_LEVITATION</p>
</GuidePage>
