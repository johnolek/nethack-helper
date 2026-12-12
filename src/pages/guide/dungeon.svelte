<script module lang="ts">
  export const title = "The dungeon";
  export const summary = "Branches, altars, buying protection, special rooms, themed rooms, fixtures";
</script>

<script lang="ts">
  import FilterTable from "../../components/FilterTable.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
  import Tile from "../../components/Tile.svelte";
  import { TILES } from "../../lib/levelmap";
</script>

<GuidePage {title} glyph="&gt;" color="white">
  {#snippet lead()}Where each branch and special level is, and what the rooms, altars and fixtures on a level do.{/snippet}

<h2>Top to bottom</h2>
<p><a href="#/tools/dungeon-map">Dungeon map</a> shows which levels each branch and special level can be on.</p>
<ul>
<li><strong>The Dungeons of Doom</strong> are the main stack, 25 to 29 levels deep.</li>
<li><strong>The Gnomish Mines</strong> are a side branch of open caves. The entrance is on level 2, 3 or 4. See <a href="#/guide/special-levels/the-gnomish-mines">The Gnomish Mines</a>.</li>
<li><strong>The Oracle</strong> is on one of levels 5 to 9, in a central room with fountains and centaur statues.</li>
<li><strong>Sokoban</strong> is entered from the level after the Oracle. See <a href="#/guide/special-levels/sokoban">Sokoban</a>.</li>
<li><strong><a href="#/guide/special-levels/the-big-room">The Big Room</a></strong> is on one of levels 10 to 12.
<ul>
<li>It is present in 40% of games.</li>
<li>It is one huge open level with 28 random monsters.</li>
</ul></li>
<li><strong>The Quest portal</strong> is on one of levels 11 to 16.
<ul>
<li>It leads to your role's own branch.</li>
<li>The quest leader lets you go on at experience level 14.</li>
</ul></li>
<li><strong>The Rogue level</strong> is on one of levels 15 to 18. It is drawn with the symbols of the old game Rogue.</li>
<li><strong>Fort Ludios</strong> is reached only through a magic portal in a vault. See <a href="#/guide/special-levels/fort-ludios">Fort Ludios</a>.
<ul>
<li>It holds soldiers, four dragons, Croesus and a lot of gold.</li>
</ul></li>
<li><strong>Medusa</strong> is 1 to 4 levels above the Castle, on one of levels 21 to 28. Her island is across water. See <a href="#/guide/special-levels/medusa">Medusa</a>.</li>
<li><strong>The Castle</strong> is the last level of the main dungeon, on one of levels 25 to 29.
<ul>
<li>It holds a wand of wishing.</li>
<li>Its trap doors drop you into Gehennom.</li>
</ul></li>
<li><strong>Gehennom</strong> holds demon lords, Vlad's Tower and the Wizard of Yendor.
<ul>
<li>The Amulet is in Moloch's Sanctum at the bottom.</li>
<li>Your god cannot answer prayers there: <span class="msg">Since you are in Gehennom, [your god] can't help you.</span></li>
</ul></li>
<li><strong>The way back</strong> starts with a climb to the top with the Amulet.
<ul>
<li>It then crosses the Elemental Planes: Earth, Air, Fire, Water.</li>
<li>On the Astral Plane, offering the Amulet to your god wins the game.</li>
</ul></li>
</ul>
<ul>
<li><kbd>Ctrl</kbd>+<kbd>O</kbd> (<code>#overview</code>) lists the levels you have visited and what is on them.</li>
<li><code>#annotate</code> adds your own note to a level.</li>
</ul>
<p class="src">dat/dungeon.lua · include/quest.h MIN_QUEST_LEVEL · src/pray.c prayer_done()</p>

<h2>Altars</h2>
<ul>
<li><kbd>;</kbd> or <kbd>:</kbd> on the altar shows its alignment.</li>
<li>For an altar of your own alignment, see <a href="#/guide/dungeon/sacrificing-at-a-co-aligned-altar">Sacrificing at a co-aligned altar</a> and <a href="#/guide/dungeon/making-holy-water">Making holy water</a>.</li>
</ul>
<h3>Any altar, any alignment</h3>
<ul>
<li>Items dropped on an altar show whether they are <span class="cursed">cursed</span>.</li>
<li><span class="msg">There is a black flash</span> means <span class="cursed">cursed</span>.</li>
<li><span class="msg">an amber flash</span> means <span class="blessed">blessed</span>.</li>
<li>No flash means uncursed.</li>
<li>You must be able to see the flash.</li>
</ul>
<h3>Praying on another god's altar</h3>
<ul>
<li>Praying on another god's altar never brings your own god's help.</li>
<li>On an altar of the opposite alignment (lawful against chaotic) the prayer angers your god while your alignment record is above 0.</li>
</ul>
<h3>Converting an altar</h3>
<ul>
<li>Sacrificing a fresh corpse with <code>#offer</code> on an altar of another alignment can convert the altar.</li>
<li>Each try succeeds 33% of the time at experience level 1, 65% at experience level 9 and 80% at experience level 22.</li>
<li>On a success the altar turns to your alignment and you gain 1 Luck.</li>
<li>A failure costs 1 Luck.</li>
<li>Either way a hostile minion of the altar's god can be created if your alignment record is very high.</li>
<li>Converting a temple's altar makes its priest hostile.</li>
<li>With a negative alignment record, an offering on another god's altar converts <em>you</em> to that god.
<ul>
<li>The conversion costs 3 Luck.</li>
<li>It happens only once per game.</li>
</ul></li>
</ul>
<h3>Offering your own race</h3>
<ul>
<li>A lawful or neutral character angers their god and loses 5 Luck.</li>
<li>A lawful or neutral altar becomes chaotic.</li>
<li>A chaotic character&rsquo;s alignment record rises.</li>
<li>On a chaotic or unaligned altar the offering summons a demon.</li>
</ul>
<h3>Offering a former pet</h3>
<ul>
<li>Offering a former pet upsets the altar's god.</li>
<li>It gives you permanent aggravate monster.</li>
</ul>
<p class="src">Altar · src/do.c doaltarobj() · src/pray.c offer_different_alignment_altar() · src/pray.c sacrifice_your_race()</p>

<h3>Sacrificing at a co-aligned altar</h3>
<h4>The corpse</h4>
<ul>
<li><code>#offer</code> takes a corpse from the altar square or from your pack.</li>
<li>The corpse must be at most 50 turns old. Acid blob corpses have no age limit.</li>
<li>Its value is the monster's difficulty + 1.</li>
<li>A partly eaten corpse is worth less.</li>
</ul>
<h4>Unicorns</h4>
<ul>
<li>A unicorn of the altar's own alignment costs 1 Wisdom and upsets the god.</li>
<li>A unicorn of another alignment, on your own god's altar, raises your alignment record by 5 and gives 3 extra value.</li>
</ul>
<h4>What a sacrifice does</h4>
<ul>
<li>Each sacrifice does the first of these that applies.</li>
<li>If your god is angry, the anger drops.</li>
<li>If your alignment record is negative, the record rises (<span class="msg">You feel partially absolved.</span>).</li>
<li>If your prayer timeout is above 0, the timeout drops.
  <ul>
  <li><span class="msg">You have a hopeful feeling.</span> means it is still above 0.</li>
  <li><span class="msg">You have a feeling of reconciliation.</span> means it is now 0.</li>
  </ul></li>
<li>Otherwise you may get a gift.
  <ul>
  <li>A gift takes experience level 3 or more and Luck 0 or more.</li>
  <li>The chance of a first gift is 17%. After one gift with one artifact in the game it is 13%. After two gifts with two artifacts it is 7.1%.</li>
  <li>A gift resets the prayer timeout.</li>
  </ul></li>
<li>If you get no gift, your Luck rises.
  <ul>
  <li><span class="msg">You glimpse a four-leaf clover at your feet.</span> means it rose.</li>
  <li><a href="#/guide/survival/raising-luck">Raising Luck</a> has how much.</li>
  </ul></li>
</ul>
<p class="src">Sacrifice · src/pray.c sacrifice_value() · src/pray.c eval_offering() · src/pray.c offer_corpse()</p>

<h3>Making holy water</h3>
<ul>
<li>A successful prayer on a co-aligned altar blesses every potion of water on the altar, <span class="cursed">cursed</span> ones included.</li>
<li>A prayer succeeds when all of these hold:
<ul>
<li>Your prayer timeout is low enough. With no trouble it must be 0.</li>
<li>Your Luck and alignment record are not negative.</li>
<li>Your god is not angry.</li>
</ul></li>
<li>Praying too soon adds to the timeout, costs 3 Luck and angers your god.</li>
</ul>
<h4>Dipping a stack into one holy water</h4>
<ul>
<li>An uncursed stack of water becomes holy water. The one holy water is used up.</li>
<li>Any other uncursed stack, such as blank scrolls, becomes <span class="blessed">blessed</span>.</li>
<li>A <span class="cursed">cursed</span> stack becomes uncursed.</li>
</ul>
<h4>Plain water from a fountain</h4>
<ul>
<li>The first dip of a potion into a fountain dilutes it.</li>
<li>The second dip turns it into uncursed water.</li>
<li><span class="cursed">Cursed</span> potions become uncursed water too.</li>
<li>When a fountain dip changes the potion, nothing else happens 50% of the time.</li>
<li>Otherwise there is a 3.3% chance each of the potion being <span class="cursed">cursed</span>, a water demon, a water nymph and water moccasins.</li>
<li>After that the fountain dries up 33% of the time.</li>
<li>The Oracle level has four fountains.</li>
</ul>
<p class="src">Holy water · src/pray.c water_prayer() · src/potion.c H2Opotion_dip() · src/fountain.c dipfountain()</p>

<h3>Buying protection</h3>
<div class="callout fix">
<ul>
<li>Protection costs 300 to 500 gold for each experience level you have reached: 2,700 to 4,500 at experience level 9.</li>
<li>Carrying three times the price or more raises it.</li>
<li>In 3.6.7 the price was 400 &times; your experience level.</li>
<li>A peaceful priest in their own temple sells protection, whatever their alignment.</li>
<li>When you <code>#chat</code> to one while you carry gold, the priest asks a question such as <span class="msg">How much will you offer (suggested: 200 or 400)?</span></li>
<li>Paying the first number buys a spell of clairvoyance.</li>
<li>Paying the second number buys protection. Protection lowers your AC.</li>
</ul>
<h4>The price</h4>
<ul>
<li>The base is the highest experience level you have reached times a random number from 150 to 250. Each <code>#chat</code> picks a new number.</li>
<li>The multiplier is the gold you carry divided by 3 &times; base, rounded down. It is at least 1.</li>
<li>Gold inside a bag does not count.</li>
<li>The prompt shows base &times; multiplier and twice that.</li>
<li>Refusing a priest raises that priest&rsquo;s random number by 40 for the rest of the game.
<ul>
<li>A refusal is an offer of 0, or less than the first number while you carry more than twice your offer.</li>
<li>Offering 0 to a priest of your own alignment also lowers your alignment record by 1.</li>
</ul></li>
</ul>
<h4>What an offer buys</h4>
<ul>
<li>An offer from the second number up to just under three times the first buys protection.</li>
<li>Each 2 &times; base of the offer adds AC: 2 to 4 points the first time you get protection, then 1 point each.</li>
<li>From 9 points on, each further point comes less often: 11% of the time at 9 points and 5.3% at 19.</li>
<li>Protection stops at 20 points.</li>
<li>An offer of three times the first number or more buys no AC.</li>
</ul>
</div>
<p class="src">src/priest.c priest_talk() · src/hack.c money_cnt() · Aligned cleric</p>

<h2>Special rooms</h2>
<ul>
<li>A special room has a sleeping monster on nearly every square.</li>
<li>Its message shows the first time you enter.</li>
<li>Most levels have no special room.</li>
<li>The row or column of floor just inside the door is left empty.</li>
<li>"From level" is the shallowest dungeon level the room can be on.</li>
</ul>
<FilterTable placeholder="Filter special rooms">
<table>
<thead><tr><th>Room</th><th>Message on entering</th><th>From level</th><th>What is in it</th></tr></thead>
<tbody>
<tr><td class="name">Throne room</td><td><span class="msg">You enter an opulent throne room!</span></td><td>5</td><td>Kobolds, gnomes, hobgoblins, bugbears and orcs. Deeper levels add centaurs, trolls, giants and dragons. A ruler with a mace sleeps on the <a href="#/guide/dungeon/thrones">throne</a>. A chest, the royal coffers, holds gold and other loot.</td></tr>
<tr><td class="name">Leprechaun hall</td><td><span class="msg">You enter a leprechaun hall!</span></td><td>6</td><td>Leprechauns. Gold on every square. A leprechaun that hits you steals gold and teleports away.</td></tr>
<tr><td class="name">Treasure zoo</td><td><span class="msg">Welcome to David's treasure zoo!</span></td><td>7</td><td>Random monsters of any kind. Gold on every square.</td></tr>
<tr><td class="name">Beehive</td><td><span class="msg">You enter a giant beehive!</span></td><td>10</td><td>Killer bees. A queen bee in the middle. Lumps of royal jelly on about 33% of the squares. Bees are fast. Their sting is poisonous.</td></tr>
<tr><td class="name">Graveyard</td><td><span class="msg">You have an uncanny feeling...</span> (at midnight <span class="msg">Run away!  Run away!</span>)</td><td>12</td><td>Zombies, wraiths and ghosts. Deeper levels add vampires and an occasional demon. Old corpses, graves, some chests and large boxes. Eating a wraith corpse raises your experience level.</td></tr>
<tr><td class="name">Anthole</td><td><span class="msg">You enter an anthole!</span></td><td>13</td><td>One kind of ant throughout: giant, soldier or fire. Food on about 33% of the squares.</td></tr>
<tr><td class="name">Barracks</td><td><span class="msg">You enter a military barracks!</span></td><td>15</td><td>Soldiers, some sergeants, a few lieutenants, rarely a captain. A few chests and large boxes. Soldiers are human, and Elbereth does not scare humans.</td></tr>
<tr><td class="name">Swamp</td><td><span class="msg">It looks rather muddy down here.</span></td><td>16</td><td>Pools in a checkerboard. Some hold giant eels, piranhas or electric eels, which can wrap around you and drown you. Fungi grow on some of the dry squares.</td></tr>
<tr><td class="name">Cockatrice nest</td><td><span class="msg">You enter a disgusting nest!</span></td><td>17</td><td>Cockatrices. Statues with items inside. Touching a cockatrice with bare skin turns you to stone.</td></tr>
</tbody>
</table>
</FilterTable>
<h3>Waking</h3>
<ul>
<li>When you enter a throne room, treasure zoo, graveyard or swamp, each monster wakes 33% of the time. If you have stealth, none wake.</li>
<li>Monsters in the other rooms sleep until something disturbs them.</li>
</ul>
<h3>The throne room ruler</h3>
<ul>
<li>The ruler depends only on depth. The game rolls from 1 to the level's difficulty.</li>
<li>A roll of 1 or 2 gives a gnome ruler.</li>
<li>A roll of 3 to 5 gives a dwarf ruler.</li>
<li>A roll of 6 to 9 gives an elven monarch.</li>
<li>A roll of 10 or more gives an ogre tyrant.</li>
</ul>
<p class="src">Special room · src/mklev.c makelevel() · src/hack.c check_special_room() · src/mkroom.c fill_zoo()</p>

<h2>Themed rooms</h2>
<ul>
<li>New in 5.0, the game can give a room a theme when it makes a level.</li>
<li>The choice is weighted. A plain room has weight 1,000. A room with one of the <a href="#/guide/dungeon/fills">fills</a> has weight 10. Each of the <a href="#/guide/dungeon/special-layouts">special layouts</a> has weight 1.</li>
<li>A shaped room gets one of the fills 30% of the time.</li>
</ul>
<h3>Fills</h3>
<FilterTable placeholder="Filter themed rooms">
<table>
<thead><tr><th>Room</th><th>What is in it</th></tr></thead>
<tbody>
<tr><td class="name">Garden</td><td>A lit room whose walls are replaced by trees. One sleeping wood nymph per 6 squares, each with a 30% chance of a fountain.</td></tr>
<tr><td class="name">Temple of the gods</td><td>Three altars, one of each alignment. No priest.</td></tr>
<tr><td class="name">Storeroom</td><td>"Chests" on about 30% of the floor. 75% of them are mimics pretending to be chests. Searching next to a mimic reveals it.</td></tr>
<tr><td class="name">Spider nest</td><td>Webs on about 30% of the floor. On level 9 and deeper, each web has a giant spider on it 80% of the time.</td></tr>
<tr><td class="name">Trap room</td><td>About 30% of the floor is one random kind of trap: arrow, dart, falling rock, bear trap, land mine, sleeping gas, rust or anti-magic.</td></tr>
<tr><td class="name">Boulder room</td><td>Level 4 or deeper. Boulders and rolling boulder traps on about 30% of the floor.</td></tr>
<tr><td class="name">Teleportation hub</td><td>Two to four teleport traps, already visible. Each sends you to its own fixed spot on the level.</td></tr>
<tr><td class="name">Buried treasure</td><td>A chest with 3 to 12 random items buried under the floor. Somewhere on the level a burned engraving gives directions, such as <span class="msg">Dig 12 east 3 south</span>.</td></tr>
<tr><td class="name">Buried zombies</td><td>Corpses buried under half the room's area. They rise as zombies after about 1,000 turns.</td></tr>
<tr><td class="name">Massacre</td><td>5 to 25 corpses of adventurers (valkyries, wizards, monks and so on), mostly of one kind.</td></tr>
<tr><td class="name">Ghost of an adventurer</td><td>A sleeping ghost on a pile of a dead adventurer's things: often a dagger, a weapon and armor, sometimes a bow and arrows, a ring or a scroll. Nothing in the pile is <span class="blessed">blessed</span>.</td></tr>
<tr><td class="name">Statuary</td><td>5 to 25 statues and one to three statue traps. A statue trap's statue comes to life when you step onto it, find it by searching or kick it.</td></tr>
<tr><td class="name">Light source</td><td>A dark room with a lit oil lamp on the floor.</td></tr>
<tr><td class="name">Meat</td><td>Meatballs, enormous meatballs, meat sticks and meat rings on the floor. On level 9 and deeper, usually a flesh golem too.</td></tr>
<tr><td class="name">Ice room</td><td>The floor is ice. You can slip on it. 25% of the time the ice melts later.</td></tr>
<tr><td class="name">Cloud room</td><td>Filled with fog that blocks sight. One sleeping fog cloud per 4 squares.</td></tr>
</tbody>
</table>
</FilterTable>
<h3>Special layouts</h3>
<ul>
<li><strong>Fake Delphi</strong> is a copy of the Oracle's chamber with no Oracle in it.</li>
<li><strong>Pillars</strong> is a 10&times;10 room with 2&times;2 pillars, all of one kind. They are wall 57% of the time, otherwise lava, water or trees.</li>
<li><strong>Center feature</strong> is an odd-sized room with a cloud, lava, ice, water or a tree on its middle square.</li>
<li><strong>Twin businesses</strong> is a weapon shop and an armor shop side by side, on level 4 and deeper.</li>
</ul>
<h3>Shapes</h3>
<ul>
<li>A room can be shaped like an L, T, S or Z, a cross, a circle in three sizes or a four-leaf clover.</li>
<li>One layout has a 3&times;3 block of lava in the middle. The block is wall or water 30% of the time.</li>
</ul>
<h3>Rooms in rooms</h3>
<ul>
<li>One layout puts a room inside a room.</li>
<li>Another nests rooms more than one deep.</li>
<li>A third is a huge room that has another room inside 90% of the time.</li>
</ul>
<h3>Mausoleum</h3>
<ul>
<li>A mausoleum is a one-square closed room in the middle of a room.</li>
<li>50% of the time it holds a mummy, vampire, lich or zombie.</li>
<li>Otherwise it holds a human corpse.</li>
<li>20% of the time it has a secret door.</li>
</ul>
<h3>Water-surrounded vault</h3>
<ul>
<li>This vault is a 2&times;2 closed room inside a moat.</li>
<li>It holds four chests and a giant zombie, ettin zombie or vampire lord.</li>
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
<tr><td>24</td><td>Each uncursed item in your pack has a 20% chance of being <span class="cursed">cursed</span>.</td></tr>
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
<li>The water demon grants a wish 19% of the time on dungeon level 1. The chance drops by 1% for each level deeper and is 0 from level 20 down. Otherwise the demon attacks.</li>
<li>A magic fountain, on a roll of 10 or more with Luck 0 or more, restores your attributes and raises one.</li>
<li>Dipping a scroll blanks it.</li>
<li>Drying up a fountain in Minetown brings a warning the first time and an angry Watch after that.</li>
</ul>
<h4><code>#dip</code>ping a long sword at experience level 5 or more</h4>
<ul>
<li>Each dip has a 3.3% chance of an effect.</li>
<li>A Knight&rsquo;s chance is higher. See <a href="#/role/knight">Knight</a>.</li>
<li>For a lawful character the sword becomes Excalibur.</li>
<li>For a character who is not lawful the sword is <span class="cursed">cursed</span>.</li>
<li>Either way the fountain disappears.</li>
</ul>
<p class="src">Fountain · src/fountain.c drinkfountain() · src/fountain.c dowaterdemon() · src/fountain.c dryup()</p>
<h3><Tile tile={TILES.sink} size={32} /> Sinks <span class="g c-gray">#</span></h3>
<ul>
<li>A ring dropped into a sink gives a message that depends on its type. See <a href="#/identify/ring/drop-it-into-a-sink">Drop it into a sink</a>.</li>
<li>Kicking a sink can bring up, once each:
<ul>
<li>A black pudding.</li>
<li>The "dish washer" (an amorous demon).</li>
<li>A ring.</li>
</ul></li>
</ul>
<p class="src">Sink · src/do.c dosinkring() · src/dokick.c The dish washer</p>
<h3><Tile tile={TILES.tree} size={32} /> Trees <span class="g c-green">#</span></h3>
<h4>Kicking a tree (<kbd>Ctrl</kbd>+<kbd>D</kbd>)</h4>
<ul>
<li>67% of kicks hurt your foot and do nothing else.</li>
<li>Most other kicks drop 2 to 8 fruit (apples, oranges, pears, bananas or eucalyptus leaves).</li>
<li>Some bring out 2 to 5 angry killer bees.</li>
<li>Each tree gives fruit once and bees once.</li>
<li><span class="msg">You hear a low buzzing.</span> after a kick means the tree still has bees.</li>
</ul>
<h4>Killer bees</h4>
<ul>
<li>Killer bees are fast.</li>
<li>Without poison resistance, 13% of stings poison you.</li>
<li>Most poisonings cost 6 to 15 HP or 2 to 4 Strength.</li>
<li>3.3% of them do 10 to 34 damage and lower your maximum HP. Such a poisoning kills you if the damage is at least your current HP.</li>
</ul>
<h4>Eucalyptus leaf</h4>
<ul>
<li>Eating one that is not cursed cures illness and vomiting.</li>
<li>Applying one works as a tin whistle, or as a magic whistle if the leaf is <span class="blessed">blessed</span>.</li>
</ul>
<h4>Cutting down a tree</h4>
<ul>
<li>Cutting down a tree takes an axe.</li>
<li>The square becomes floor.</li>
<li>20% of the time a fruit drops.</li>
</ul>
<h4>In Minetown</h4>
<ul>
<li>Chopping a tree in Minetown brings a warning the first time and an arrest after that.</li>
<li>Kicking trees gets no reaction from the Watch.</li>
</ul>
<p class="src">Tree · src/dokick.c low buzzing · src/attrib.c poisoned() · src/dig.c You cut down the tree</p>
<h3><Tile tile={TILES.throne} size={32} /> Thrones <span class="g c-yellow">\</span></h3>
<ul>
<li><code>#sit</code> on a throne does nothing 67% of the time (<span class="msg">You feel somehow out of place...</span>).</li>
<li>After every sit, the throne vanishes 33% of the time.</li>
<li>With Luck 0 or more, the wish comes up in about 2.6% of sits.</li>
</ul>
<p>Otherwise the throne has one of 13 equally likely effects:</p>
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
<li>Up to ten throne room monsters are created around you.</li>
<li>A curse: with positive Luck, long blindness and lost Luck. Otherwise some of your items are <span class="cursed">cursed</span>.</li>
<li>Confusion.</li>
</ul>
<p class="src">Throne · src/sit.c throne_sit_effect()</p>
<h3>Doors</h3>
<h4>Opening a locked door</h4>
<ul>
<li>A kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>) can break a locked door open.</li>
<li>A key, lock pick or credit card can unlock it.</li>
<li>The knock spell or a wand of opening unlocks it.</li>
<li><code>#force</code> works only on boxes.</li>
<li>If you break a shop's door, the shopkeeper demands 400 gold.</li>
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
<h4>Digging up a grave</h4>
<ul>
<li>40% of the time the grave holds an old corpse.</li>
<li>20% of the time a zombie is created, and 20% of the time a mummy.</li>
<li>Otherwise the grave is empty.</li>
<li>Digging one up lowers a lawful character&rsquo;s alignment record.</li>
</ul>
<p class="src">src/zap.c break_statue() · src/engrave.c random_engraving() · src/mklev.c makeniche() · src/dig.c dig_up_grave()</p>

<h2>Sounds</h2>
<p>Messages that begin <span class="msg">You hear</span> tell you what is on the level.</p>
<div class="table-wrap">
<table>
<thead><tr><th>You hear…</th><th>There is…</th></tr></thead>
<tbody>
<tr><td>someone cursing shoplifters; the chime of a cash register</td><td>a shop</td></tr>
<tr><td>the footsteps of a guard on patrol; someone counting gold coins; someone searching</td><td>a vault. Counting means gold is still in it. Searching means it is empty.</td></tr>
<tr><td>bubbling water; water falling on coins; the splashing of a naiad</td><td>a fountain</td></tr>
<tr><td>a slow drip; a gurgling noise</td><td>a sink</td></tr>
<tr><td>a low buzzing; an angry drone</td><td>a beehive</td></tr>
<tr><td>the tones of courtly conversation; a sceptre pounded in judgment; someone shouting "Off with his head!" (or "her")</td><td>a <a href="#/guide/dungeon/special-rooms">throne room</a></td></tr>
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
