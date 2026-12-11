<script module lang="ts">
  export const title = "The dungeon";
  export const summary = "Branches, altars, special rooms, themed rooms";
</script>

<script lang="ts">
  import DungeonOverview from "../../components/DungeonOverview.svelte";
  import FilterTable from "../../components/FilterTable.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
  import Tile from "../../components/Tile.svelte";
  import { TILES } from "../../lib/levelmap";
</script>

<GuidePage {title} glyph="&gt;" color="white">
<h2>Top to bottom</h2>
<DungeonOverview />
<ul>
<li><strong>Dungeons of Doom:</strong> the main stack, 25 to 29 levels deep.</li>
<li><strong>Gnomish Mines</strong> (entrance on level 2, 3 or 4): a side branch of open caves. See <a href="#/guide/special-levels/the-gnomish-mines">The Gnomish Mines</a>.</li>
<li><strong>The Oracle</strong> (levels 5 to 9): a central room with fountains and centaur statues.</li>
<li><strong>Sokoban:</strong> entered from the level after the Oracle. See <a href="#/guide/special-levels/sokoban">Sokoban</a>.</li>
<li><strong><a href="#/guide/special-levels/the-big-room">The Big Room</a></strong> (levels 10 to 12):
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
<li><strong>Medusa</strong> (1 to 4 levels above the Castle, level 21 to 28): her island is across water. See <a href="#/guide/special-levels/medusa">Medusa</a>.</li>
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

<h2>The middle game (levels 10 to 25)</h2>
<h3>How fast it gets harder</h3>
<h4>Difficulty of a randomly generated monster</h4>
<ul>
<li>At most (dungeon level + your experience level) &divide; 2.</li>
<li>At least dungeon level &divide; 6.</li>
<li>Each level descended and each level gained raises the maximum by half a point.</li>
</ul>
<h4>Experience levels</h4>
<ul>
<li>XL11 needs 10,000 points.</li>
<li>Each level after that needs twice as many as the one before. XL14 needs 80,000.</li>
</ul>
<h4>Shallowest level for a trap</h4>
<ul>
<li>Level teleporter: level 5.</li>
<li>Land mine: level 6.</li>
<li>Polymorph trap: level 8.</li>
</ul>
<h4>Polymorph traps</h4>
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
</ul>
<p class="src">include/monst.h monmax_difficulty · src/exper.c newuexp() · src/mklev.c traptype_rnd() · src/trap.c trapeffect_poly_trap() · src/mon.c select_newcham_form() · src/polyself.c newman() · src/attrib.c redist_attr()</p>
<h3>Level teleporters</h3>
<ul>
<li>It is a magic trap: levitating or flying does not carry you over it.</li>
<li>With magic resistance: you feel <span class="msg">a wrenching sensation</span> and nothing happens. The trap stays.</li>
</ul>
<h4>Moving onto one you have seen</h4>
<ul>
<li>The game asks <span class="msg">Really step onto that level teleporter?</span></li>
<li>The question comes from the default <code>paranoid_confirmation:trap</code>.</li>
<li>The <kbd>m</kbd> prefix skips it.</li>
</ul>
<h4>Without magic resistance</h4>
<ul>
<li>The trap is used up.</li>
<li>One time in 5 you stay where you are.</li>
<li>Otherwise the new level is picked evenly from level 1 to three levels below yours, skipping your own. From level 10: levels 1 to 13.</li>
<li>With teleport control you choose the level.</li>
<li>Without teleport control you are confused for 3 more turns afterwards.</li>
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
<tr><td>Medusa</td><td>25</td><td>Her gaze turns you to stone. See <a href="#/guide/special-levels/medusa">Medusa</a>.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/uhitm.c mhitm_ad_drin() · src/mhitu.c gulpmu() · src/muse.c find_offensive()</p>
<h3>Magic resistance and reflection</h3>
<h4>Magic resistance</h4>
<ul>
<li>Stops wands of death, polymorph traps, level teleporters, and monster spells such as destroy armor and touch of death.</li>
<li>Sources: a cloak of magic resistance, gray dragon scales or scale mail, some quest artifacts.</li>
</ul>
<h4>Reflection</h4>
<ul>
<li>Bounces rays, including death rays, and Medusa's gaze.</li>
<li>Sources: an amulet of reflection (one of the two Sokoban prizes), a shield of reflection, silver dragon scales or scale mail.</li>
</ul>
<p class="src">Magic resistance · Reflection · src/mcastu.c mcast_destroy_armor() · src/zap.c zhitu()</p>
<h2>Altars</h2>
<ul>
<li><kbd>;</kbd> or <kbd>:</kbd> on the altar shows its alignment.</li>
<li><strong>Co-aligned altar:</strong> see <a href="#sacrificing-at-a-co-aligned-altar">Sacrificing at a co-aligned altar</a> and <a href="#making-holy-water">Making holy water</a>.</li>
</ul>
<h3>Any altar, any alignment</h3>
<ul>
<li>Items dropped on it show whether they are cursed.</li>
<li><span class="msg">There is a black flash</span>: cursed.</li>
<li><span class="msg">an amber flash</span>: blessed.</li>
<li>No flash: uncursed.</li>
<li>You must be able to see.</li>
</ul>
<h3>Praying on another god's altar</h3>
<ul>
<li>Praying on another god's altar never brings your own god's help.</li>
<li>On an altar of the opposite alignment (lawful against chaotic) it angers your god while your alignment record is above 0.</li>
</ul>
<h3>Converting an altar</h3>
<ul>
<li>A fresh corpse sacrificed with <code>#offer</code> on a cross-aligned altar.</li>
<li>Each try succeeds if <code>rn2(8 + XL) &gt; 5</code> (about 65% at XL 9).</li>
<li>Success: the altar turns to your alignment, +1 Luck.</li>
<li>Failure: &minus;1 Luck.</li>
<li>Either way a hostile minion of the altar's god can appear if your alignment record is very high.</li>
<li>Converting a temple's altar makes its priest hostile.</li>
<li>With a negative alignment record, an offering on another god's altar converts <em>you</em> to that god.
<ul>
<li>It costs 3 Luck.</li>
<li>It works once per game.</li>
</ul></li>
</ul>
<h3>Offering your own race</h3>
<ul>
<li>Offering a corpse of your own race.</li>
<li>Lawful or neutral character: your god is angered, &minus;5 Luck.</li>
<li>A lawful or neutral altar becomes chaotic.</li>
<li>Chaotic character: gains alignment.</li>
<li>On a chaotic or unaligned altar a demon appears.</li>
</ul>
<h3>Offering a former pet</h3>
<ul>
<li>Upsets the altar's god.</li>
<li>Gives you permanent aggravate monster.</li>
</ul>
<p class="src">Altar · src/do.c doaltarobj() · src/pray.c offer_different_alignment_altar() · src/pray.c sacrifice_your_race()</p>

<h3>Sacrificing at a co-aligned altar</h3>
<ul>
<li><code>#offer</code> while standing on the altar.</li>
</ul>
<h4>The corpse</h4>
<ul>
<li>At most 50 turns old. Acid blobs have no age limit.</li>
<li>On the altar square or in your pack.</li>
<li>Value: the monster's difficulty + 1.</li>
<li>A partly eaten corpse is worth less.</li>
</ul>
<h4>Unicorns</h4>
<ul>
<li>Of the altar's own alignment: &minus;1 Wisdom and an upset god.</li>
<li>Of another alignment, on your own god's altar: +5 alignment and 3 extra value.</li>
</ul>
<h4>What a sacrifice does</h4>
<ul>
<li>Each sacrifice does the first of these that applies.</li>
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
</ul>
<h4>Dipping a stack into one holy water</h4>
<ul>
<li>An uncursed stack of water becomes holy water. The one holy water is used up.</li>
<li>Any other uncursed stack, such as blank scrolls, becomes blessed.</li>
<li>A cursed stack becomes uncursed.</li>
</ul>
<h4>Plain water from a fountain</h4>
<ul>
<li>First dip: the potion is diluted.</li>
<li>Second dip: it becomes uncursed water.</li>
<li>Cursed potions become uncursed water too.</li>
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
<li>The row or column of floor just inside the door is left empty.</li>
</ul>
<h3>Waking</h3>
<ul>
<li>Everything starts asleep.</li>
<li>Throne room, zoo, graveyard or swamp: when you enter, each monster wakes 1 time in 3. With stealth, none do.</li>
<li>Other rooms: they sleep until disturbed.</li>
</ul>
<h3>The throne room ruler</h3>
<ul>
<li>It depends only on depth. The game rolls 1 to the level's difficulty.</li>
<li>1 or 2: gnome ruler.</li>
<li>3 to 5: dwarf ruler.</li>
<li>6 to 9: elven monarch.</li>
<li>10 or more: ogre tyrant.</li>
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
<li><strong>Fake Delphi:</strong> a copy of the Oracle's chamber with no Oracle in it.</li>
<li><strong>Pillars:</strong> a 10&times;10 room with 2&times;2 pillars, all of one kind: wall 4 times in 7, otherwise lava, water or trees.</li>
<li><strong>Center feature:</strong> an odd-sized room with a cloud, lava, ice, water or a tree on its middle square.</li>
<li><strong>Twin businesses</strong> (level 4 and deeper): a weapon shop and an armor shop side by side.</li>
</ul>
<h3>Shapes</h3>
<ul>
<li>L, T, S and Z shapes, a cross, three sizes of circle, a four-leaf clover.</li>
<li>A room with a 3&times;3 block of lava in the middle. The block is wall or water 30% of the time.</li>
</ul>
<h3>Rooms in rooms</h3>
<ul>
<li>A room inside a room.</li>
<li>Nested rooms.</li>
<li>A huge room that has another room inside 90% of the time.</li>
</ul>
<h3>Mausoleum</h3>
<ul>
<li>A one-square closed room in the middle of a room.</li>
<li>Half the time it holds a mummy, vampire, lich or zombie.</li>
<li>Otherwise it holds a human corpse.</li>
<li>One time in 5 it has a secret door.</li>
</ul>
<h3>Water-surrounded vault</h3>
<ul>
<li>A 2&times;2 closed room inside a moat.</li>
<li>Four chests.</li>
<li>A giant zombie, ettin zombie or vampire lord.</li>
<li>One chest holds a scroll, ring or wand of teleportation, or a wand of digging.</li>
</ul>
<p class="src">Themed room · dat/themerms.lua themeroom_fills · dat/themerms.lua frequency = 1000 · dat/themerms.lua Water-surrounded vault</p>

<h2>Fixtures</h2>
<h3><Tile tile={TILES.fountain} size={32} /> Fountains <span class="g c-blue">&#123;</span></h3>
<p>Each drink from a fountain rolls 1 to 30.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Roll</th><th>Result</th></tr></thead>
<tbody>
<tr><td>1&ndash;9</td><td>The water refreshes you slightly.</td></tr>
<tr><td>10&ndash;18</td><td>Nothing.</td></tr>
<tr><td>19</td><td>Self-knowledge.</td></tr>
<tr><td>20</td><td>Foul water. You vomit.</td></tr>
<tr><td>21</td><td>Contaminated water. Costs Strength and HP unless you resist poison.</td></tr>
<tr><td>22</td><td>Water moccasins.</td></tr>
<tr><td>23</td><td>A water demon.</td></tr>
<tr><td>24</td><td>Each uncursed item in your pack is cursed with chance 1 in 5.</td></tr>
<tr><td>25</td><td>See invisible.</td></tr>
<tr><td>26</td><td>Monster detection.</td></tr>
<tr><td>27</td><td>A gem, or a water nymph if the fountain has already given its gem.</td></tr>
<tr><td>28</td><td>A water nymph.</td></tr>
<tr><td>29</td><td>Nearby monsters flee.</td></tr>
<tr><td>30</td><td>Water gushes out around you.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>The water demon grants a wish with chance (20 &minus; level difficulty) in 100: 19 in 100 on dungeon level 1, none from level 20 down.
<ul>
<li>Otherwise it attacks.</li>
</ul></li>
<li>A magic fountain, on a roll of 10 or more with Luck 0 or more, restores your attributes and raises one.</li>
<li>Dipping a scroll blanks it.</li>
<li>Drying up a fountain in Minetown: a warning the first time, an angry Watch after that.</li>
</ul>
<h4><code>#dip</code>ping a long sword at experience level 5 or more</h4>
<ul>
<li>Lawful character: Excalibur 1 time in 30.</li>
<li>Knights have better odds; see <a href="#/role/knight">Knight</a>.</li>
<li>Character who is not lawful: the sword is cursed.</li>
<li>Either way the fountain disappears.</li>
</ul>
<p class="src">Fountain · src/fountain.c drinkfountain() · src/fountain.c dowaterdemon() · src/fountain.c dryup()</p>
<h3><Tile tile={TILES.sink} size={32} /> Sinks <span class="g c-gray">#</span></h3>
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
<h3><Tile tile={TILES.tree} size={32} /> Trees <span class="g c-green">#</span></h3>
<h4>Kicking one (<kbd>Ctrl</kbd>+<kbd>D</kbd>)</h4>
<ul>
<li>2 kicks in 3 hurt your foot and do nothing else.</li>
<li>Otherwise, usually: 2 to 8 fruit (apples, oranges, pears, bananas or eucalyptus leaves).</li>
<li>Sometimes: 2 to 5 angry killer bees.</li>
<li>Each tree gives fruit once and bees once.</li>
<li><span class="msg">You hear a low buzzing.</span> after a kick: that tree still has bees.</li>
</ul>
<h4>Killer bees</h4>
<ul>
<li>Killer bees are fast.</li>
<li>Without poison resistance, 1 sting in 8 poisons you.</li>
<li>Most poisonings cost 6 to 15 HP or 2 to 4 Strength.</li>
<li>One in 30 does 10 to 34 damage and lowers your maximum HP. It kills you if the damage is at least your current HP.</li>
</ul>
<h4>Eucalyptus leaf</h4>
<ul>
<li>Uncursed, eaten: cures illness and vomiting.</li>
<li>Applied: a tin whistle, or a magic whistle if blessed.</li>
</ul>
<h4>Cutting one down</h4>
<ul>
<li>Cutting one down takes an axe.</li>
<li>The square becomes floor.</li>
<li>One time in 5 a fruit drops.</li>
</ul>
<h4>In Minetown</h4>
<ul>
<li>Chopping a tree: a warning the first time, an arrest after that.</li>
<li>Kicking trees gets no reaction from the Watch.</li>
</ul>
<p class="src">Tree · src/dokick.c low buzzing · src/attrib.c poisoned() · src/dig.c You cut down the tree</p>
<h3><Tile tile={TILES.throne} size={32} /> Thrones <span class="g c-yellow">\</span></h3>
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
<h4>Opening a locked door</h4>
<ul>
<li>A kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>).</li>
<li>An unlocking tool: key, lock pick or credit card.</li>
<li>The knock spell or a wand of opening.</li>
<li><code>#force</code> works only on boxes.</li>
<li>Breaking a shop's door: the shopkeeper demands 400 gold.</li>
</ul>
<h4>Diagonal moves</h4>
<ul>
<li>Nothing can move diagonally through a doorway that has a door in it, open or closed.</li>
<li>An empty or broken doorway allows it.</li>
<li>You and monsters can attack diagonally into and out of any doorway.</li>
</ul>
<p class="src">Door · src/hack.c test_move() · src/mon.c monnear() · src/lock.c doforce()</p>
<h3>Other things you will see</h3>
<ul>
<li><strong>Iron bars</strong> block movement. You can see through them.</li>
</ul>
<h4>Statues</h4>
<ul>
<li>Statues are drawn with the monster's own symbol.</li>
<li><kbd>;</kbd> tells a statue from a monster.</li>
<li>Some contain items. A force bolt or wand of striking breaks the statue and releases them.</li>
</ul>
<h4>Floor writing</h4>
<ul>
<li>Floor writing is usually a random rumor or saying with a quarter of its letters rubbed out.</li>
<li><span class="msg">ad aerarium</span> ("to the treasury") is written in front of a hidden closet with a teleport trap.</li>
<li>Below level 15 the trap can be a level teleporter.</li>
</ul>
<h4>Graves</h4>
<ul>
<li>Digging one up.</li>
<li>2 times in 5: an old corpse.</li>
<li>1 time in 5 each: a zombie, a mummy.</li>
<li>Otherwise nothing.</li>
<li>Lawful characters lose alignment.</li>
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
