/* NetHack helper: the dungeon guide page (#/guide/dungeon). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/dungeon", { title: "The dungeon", route: "guide/dungeon", summary: "Branches, Sokoban, altars, themed rooms",
  html: String.raw`
<h1><span class="g c-white">&gt;</span>The dungeon</h1>
<p class="lead">How the dungeon is laid out from top to bottom, what is in its side branches, and what the fixtures on a level do.</p>

<h2>Top to bottom</h2>
<ul>
<li><strong>Dungeons of Doom:</strong> the main stack, 25 to 29 levels deep.</li>
<li><strong>Gnomish Mines</strong> (entrance on level 2, 3 or 4): a side branch of open caves. See <a href="#the-gnomish-mines">below</a>.</li>
<li><strong>The Oracle</strong> (levels 5 to 9): a central room with fountains and centaur statues.</li>
<li><strong>Sokoban:</strong> reached by an extra up staircase on the level after the Oracle. See <a href="#sokoban">below</a>.</li>
<li><strong>The Big Room</strong> (levels 10 to 12): present in 40% of games. One huge open level with 28 random monsters.</li>
<li><strong>The Quest portal</strong> (levels 11 to 16): leads to your role's own branch. Your quest leader lets you go on once you reach experience level 14.</li>
<li><strong>The Rogue level</strong> (levels 15 to 18): a tribute level drawn with the symbols of the old game Rogue.</li>
<li><strong>Fort Ludios:</strong> reached only through a magic portal in a vault. The portal can only be in a vault below level 10 and above Medusa. Each such vault gets it 1 time in 3 until one has it. The fort holds soldiers, four dragons, Croesus and a lot of gold.</li>
<li><strong>Medusa</strong> (1 to 4 levels above the Castle, so anywhere from level 21 to 28): her island is across water. Her gaze turns you to stone unless you have reflection or are blind. See <a href="#medusa">below</a>.</li>
<li><strong>The Castle</strong> (the last level of the main dungeon, 25 to 29): holds a wand of wishing. Its trap doors drop you into Gehennom.</li>
<li><strong>Gehennom:</strong> demon lords, Vlad's Tower and the Wizard of Yendor. At the bottom is Moloch's Sanctum, where the Amulet is. Your god cannot answer prayers there: <span class="msg">Since you are in Gehennom, [your god] can't help you.</span></li>
<li><strong>The way back:</strong> climb all the way up with the Amulet, then through the Elemental Planes (Earth, Air, Fire, Water) to the Astral Plane, where you offer the Amulet to your god and win.</li>
</ul>
<p><kbd>Ctrl</kbd>+<kbd>O</kbd> (<code>#overview</code>) lists the levels you have visited and what is on them. <code>#annotate</code> adds your own note to a level.</p>
<p class="src">dat/dungeon.lua · include/quest.h MIN_QUEST_LEVEL · src/mklev.c mk_knox_portal() · src/pray.c prayer_done()</p>

<h2>The Gnomish Mines</h2>
<ul>
<li>The entrance is a second down staircase on level 2, 3 or 4. The branch is 8 or 9 levels deep.</li>
<li>Mines levels are open caves with no corridors. Each ordinary Mines level is lit or dark with equal chance.</li>
<li>Each ordinary Mines level places 6 to 8 gnomes, a gnome lord, 2 dwarves, and 3 more random monsters from the gnome (<span class="g c-brown">G</span>) or dwarf (<span class="g c-red">h</span>) classes.</li>
<li>If you are a gnome or a dwarf, gnomes and dwarves are generated peaceful. Otherwise one is hostile unless it shares your alignment. Gnomes are neutral, and dwarves and hobbits are lawful. A gnome of your alignment is still hostile half the time. A dwarf of your alignment is hostile 1 time in 6.</li>
<li>One dwarf in 4 carries a dwarvish iron helm ("hard hat"), a short sword, and either a mattock or an axe or spear with a shield. Of the others, 1 in 3 carries a pick-axe. Overall 1 dwarf in 4 has a pick-axe and 1 in 8 a mattock.</li>
</ul>
<p class="src">dat/minefill.lua · src/sp_lev.c case LVLINIT_MINES: · src/makemon.c peace_minded() · src/makemon.c m_initweap()</p>
<h3>Minetown</h3>
<ul>
<li>The third or fourth level of the Mines, which works out to dungeon level 5 to 8. It has one of 7 layouts. Six have shops and a temple with a priest. The seventh is Orcish Town.</li>
<li>Bustling Town is the only layout with trees: two, beside one of its fountains. Ordinary Mines levels have none. It has a candle shop, a tool shop, a general store, a food shop and a temple. It places 2 gnomes, 2 dwarves, a hobbit, a goblin, a kobold and a dog as peaceful. Its other 8 gnomes, 3 gnome lords and 3 dwarves follow the usual peacefulness rule.</li>
<li>In the other layouts only the Watch, the shopkeepers and the priest start peaceful. Gnomes and dwarves follow the usual rule above.</li>
<li>The temple priest sells protection; see <a href="#/guide/basics/buying-protection">Buying protection</a>.</li>
<li>Dropping items on the temple altar shows whether they are cursed; see <a href="#altars">Altars</a>.</li>
<li>Orcish Town is the town after orcs sacked it. The shopkeepers lie dead, there is no priest, the altar is unaligned, and hostile orcs fill the level.</li>
</ul>
<p class="src">Minetown · dat/dungeon.lua · dat/minetn-6.lua · dat/minetn-1.lua</p>
<h4>The Watch</h4>
<ul>
<li>Picking a locked door's lock with a lock pick, credit card or key while a peaceful watchman can see you: each turn there is a 1 in 3 chance he notices. The first time for that door he shouts <span class="msg">Hey, stop picking that lock!</span> The next time he arrests you and the whole Watch turns hostile.</li>
<li>Kicking a door open while a watchman is in view gets you arrested at once. A kick that leaves the door shut gets <span class="msg">Hey, stop damaging that door!</span> the first time and an arrest the next.</li>
<li>Digging into a town door, wall, fountain or tree gets a warning, then an arrest. Zapping digging at one gets an arrest at once.</li>
<li>Attacking a peaceful monster where a watchman can see you gets <span class="msg">Halt!  You're under arrest!</span> Killing hostile gnomes and dwarves does not.</li>
<li>The knock spell and a wand of opening unlock doors without any reaction from the Watch.</li>
</ul>
<p class="src">src/monmove.c watch_on_duty() · src/dokick.c watchman_door_damage() · src/dig.c watch_dig() · src/mon.c peacefuls_respond()</p>
<h3>Mines' End</h3>
<p>The bottom level of the Mines holds a luckstone. It has three layouts: the Gnome King's Wine Cellar, the Catacombs, and the Mimic of the Mines.</p>
<p class="src">Mines' End · dat/minend-2.lua luckstone · dat/minend-3.lua luckstone</p>
<h4>Mimic of the Mines</h4>
<ul>
<li>The level has small closets ("niches") behind locked secret doors that look like ordinary wall. Special levels can be flipped, so the layout may be upside down or mirrored.</li>
<li>There are 7 niches. Their contents are shuffled every game: the real luckstone, a real loadstone, four mimics disguised as gray stones (luckstone, loadstone, flint, touchstone), and one empty niche. One niche sits in the open with no door. The other six each have one secret door, and one of them has a second secret door in front of it.</li>
<li>Only the real luckstone and real loadstone niches have a <strong>ruby and worthless red glass</strong>. Mimic niches never have red gems.</li>
<li>Kicking a gray stone tells luckstone from loadstone. A kick moves an object only if half your Strength minus its weight &divide; 40 is at least 2. A loadstone (weight 500) never moves and you get <span class="msg">Thump!</span> A luckstone (weight 10) gets knocked away. Loadstones are generated cursed. A cursed loadstone cannot be dropped once picked up.</li>
<li>The kick test needs open floor past the stone. If a wall or closed door is right behind it, even a luckstone goes <span class="msg">Thump!</span> A kick moves only the top object of a pile. There is exactly one real loadstone and one real luckstone.</li>
<li>Searching (<kbd>s</kbd>) reveals a disguised mimic next to you. Touching a mimic sticks you to it.</li>
<li>Each search finds each adjacent secret door 1 time in 7 at Luck 0. A count repeats it, such as <kbd>n</kbd><kbd>20</kbd><kbd>s</kbd> with number_pad on, or <kbd>20s</kbd> without it. The secret doors are locked. None of the level's walls can be dug.</li>
</ul>
<p class="src">dat/minend-1.lua Mimic of the Mines · src/dokick.c really_kick_object() · src/detect.c dosearch0() · src/detect.c mfind0()</p>

<h2>Sokoban</h2>
<p>A side branch named after the Japanese box-pushing puzzle game.</p>
<ul>
<li><strong>Getting there:</strong> the level right after the Oracle has two up staircases. The extra one leads to Sokoban. You climb up through four levels. Each has one of two fixed layouts.</li>
<li><strong>The puzzle:</strong> push boulders into the holes and pits that block the way. A filled hole becomes floor. In Sokoban you cannot push a boulder diagonally. You also cannot squeeze diagonally between boulders.</li>
<li><strong>Spare boulders:</strong> each level has 1 to 5 more boulders than holes and pits. A boulder pushed into a corner cannot be pushed out again.</li>
<li><strong>Luck penalties, &minus;1 each:</strong> breaking a boulder (force bolt, wand of striking), polymorphing a boulder, reading a scroll of earth, squeezing onto a boulder's square, stepping over one as a giant, and dismounting onto one.</li>
<li><strong>No flying over:</strong> levitating, flying, jumping or being thrown across a hole or pit drops you into it.</li>
<li><strong>Other rules:</strong> you cannot teleport in Sokoban. The walls cannot be dug. You <em>can</em> dig down on every Sokoban level except the entrance level, whose floor is hard. That costs no Luck and drops you to the level below.</li>
<li><strong>Followers:</strong> a monster next to you when you change level comes along if it is a stalker: soldiers and the Watch, trolls, zombies, vampires, wraiths and most demons.</li>
<li><strong>Rolling boulder traps (new in 5.0):</strong> the goal corridors have rolling boulder traps. Triggering one rolls a boulder along the corridor for you. They start with no boulder of their own.</li>
<li><strong>Pets and those traps:</strong> in 5.0.0, pets treat the traps as dangerous. An unleashed pet steps onto a trap it has seen only 1 time in 40. It can get stuck between two of them. A leashed pet steps onto it. In 5.0.1 monsters ignore these traps.</li>
<li><strong>Loot:</strong> every level has 4 food items, a ring and a wand. The entrance level also has 2 scrolls of earth. The top level has a treasure zoo (a room full of sleeping monsters and gold) and the prize.</li>
<li><strong>The prize</strong> is a bag of holding or an amulet of reflection. Each of the two top layouts gives its own prize 3 times in 4 and the other 1 time in 4. Reflection is one of the two ways to survive Medusa's gaze.</li>
</ul>
<p class="src">Sokoban · dat/soko1-1.lua bag of holding · src/trap.c sokoban_guilt() · doc/fixes5-0-1.txt Sokoban rolling boulder</p>

<h2>The middle game (levels 10 to 25)</h2>
<h3>How fast it gets harder</h3>
<ul>
<li>A randomly generated monster has a difficulty of at most (dungeon level + your experience level) &divide; 2 and at least dungeon level &divide; 6. Each level you descend and each level you gain raises the maximum by half a point.</li>
<li>Experience levels slow down. XL11 needs 10,000 points. Each level after that needs twice as many as the one before, so XL14 needs 80,000.</li>
<li>Traps get nastier with depth. Level teleporters can appear from level 5, land mines from level 6 and polymorph traps from level 8.</li>
<li>Magic resistance makes a polymorph trap do nothing to you. Worn iron boots change instead, whether or not you resist: iron shoes become kicking boots and kicking boots become iron shoes. That uses up the trap.</li>
</ul>
<p class="src">include/monst.h monmax_difficulty · src/exper.c newuexp() · src/mklev.c traptype_rnd() · src/trap.c trapeffect_poly_trap()</p>
<h3>Level teleporters</h3>
<ul>
<li>Once you have seen one, moving onto it asks <span class="msg">Really step onto that level teleporter?</span> This comes from the default <code>paranoid_confirmation:trap</code>. Moving with the <kbd>m</kbd> prefix skips the question.</li>
<li>Levitating or flying does not carry you over it. It is a magic trap.</li>
<li>With magic resistance you feel <span class="msg">a wrenching sensation</span> and nothing happens. The trap stays.</li>
<li>Without it, the trap is used up and you go to a random level. One time in 5 you stay where you are. Otherwise the new level is picked evenly from level 1 to three levels below yours, skipping your own. On level 10, that is levels 1 to 13. Without teleport control you are confused for 3 more turns afterwards.</li>
<li>With teleport control you choose the level.</li>
</ul>
<p class="src">Level teleporter · src/teleport.c level_tele_trap() · src/teleport.c random_teleport_level() · src/trap.c floor_trigger()</p>
<h3>Mid-game threats</h3>
<table>
<thead><tr><th>Threat</th><th>Difficulty</th><th>What it does</th></tr></thead>
<tbody>
<tr><td>Soldier ant</td><td>7</td><td>Speed 18. Each turn it bites for 2d4 and stings for 3d4 with poison.</td></tr>
<tr><td>Cockatrice, chickatrice</td><td>8, 7</td><td>Hitting one with a bare hand turns you to stone at once. When its touch hits, you hear it hiss 1 time in 3. A hiss starts slow stoning 1 time in 10 (every time at new moon). Eating a lizard corpse or an acidic corpse cures slow stoning. A lizard corpse never rots.</td></tr>
<tr><td>Mind flayer</td><td>13</td><td>Three tentacle attacks that eat your brain and lower Intelligence. A tentacle hit while your Intelligence is at its minimum kills you. A worn helmet blocks each tentacle hit 7 times in 8. A master mind flayer (difficulty 19) has five tentacles.</td></tr>
<tr><td>Soldiers</td><td>8&ndash;14</td><td>Soldiers and sergeants come in groups. All are human, so Elbereth does not scare them.</td></tr>
<tr><td>Energy vortex</td><td>9</td><td>Engulfs you. Inside, it shocks you half the time unless you resist shock. It drains your magic energy 3 times in 4. Hitting it shocks you too.</td></tr>
<tr><td>Nymphs</td><td>5</td><td>Steal one item and teleport away.</td></tr>
<tr><td>Wands</td><td>&ndash;</td><td>A hostile monster with hands that is neither an animal nor mindless can pick up and zap wands. It zaps only along a straight line to you. A death ray kills you unless you have magic resistance. Reflection bounces any ray.</td></tr>
<tr><td>Medusa</td><td>25</td><td>Meeting her gaze turns you to stone. See <a href="#medusa">below</a>.</td></tr>
</tbody>
</table>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/uhitm.c mhitm_ad_drin() · src/mhitu.c gulpmu() · src/muse.c find_offensive()</p>
<h3>Magic resistance and reflection</h3>
<p>Magic resistance stops wands of death, polymorph traps, level teleporters, and monster spells such as destroy armor and touch of death. Reflection bounces rays, including death rays, and Medusa's gaze.</p>
<ul>
<li>Magic resistance: a cloak of magic resistance, gray dragon scales or scale mail, some quest artifacts.</li>
<li>Reflection: an amulet of reflection (one of the two Sokoban prizes), a shield of reflection, silver dragon scales or scale mail.</li>
</ul>
<p class="src">Magic resistance · Reflection · src/mcastu.c mcast_destroy_armor() · src/zap.c zhitu()</p>
<h3>Medusa</h3>
<ul>
<li>Her level has four layouts. On all of them her island lies across water from the up stairs. You cannot teleport on the level. She starts asleep on the down stairs.</li>
<li>Her gaze stones you only if you can see her. Being blind protects you completely. Being invisible does not.</li>
<li>Telepathy (from eating a floating eye corpse) shows you every monster with a mind while you are blind.</li>
<li>Reflection sends the gaze back at her. The reflected gaze stones her if she can see you.</li>
<li>Applying a mirror toward her while she is awake stones her too. It fails while you are invisible. She cannot see invisible, so she <span class="msg">fails to notice your mirror</span>. Being blindfolded does not stop it.</li>
<li>Eating her corpse turns you to stone.</li>
</ul>
<p class="src">Medusa · src/mhitu.c gazemu() · src/apply.c use_mirror() · include/mondata.h flesh_petrifies</p>

<h3>Crossing the water to Medusa</h3>
<table>
<thead><tr><th>Way across</th><th>How common</th><th>Notes</th></tr></thead>
<tbody>
<tr><td class="name">Potion of levitation</td><td>4% of potions; base 200</td><td>Blessed: 251&ndash;300 turns. <kbd>&gt;</kbd> lands you whenever you like. Uncursed: 11&ndash;150 turns. Cursed: you come down the next turn.</td></tr>
<tr><td class="name">Spell of levitation</td><td>Level 4 escape spellbook; base 400</td><td>Works like an uncursed potion, or like a blessed one once you are Skilled in escape spells.</td></tr>
<tr><td class="name">Ring of levitation</td><td>1 ring in 28; base 200</td><td>You float while you wear it and land when you take it off. A cursed one will not come off.</td></tr>
<tr><td class="name">Levitation boots</td><td>Base 30, like fumble boots</td><td>Same as the ring. Nine in 10 randomly generated pairs are cursed.</td></tr>
<tr><td class="name">Water walking boots</td><td>Base 50, like speed and jumping boots</td><td>You walk on the water as if it were floor.</td></tr>
<tr><td class="name">Amulet of flying</td><td>6% of amulets; new in 5.0</td><td>You fly over the water.</td></tr>
<tr><td class="name">Wand of cold, frost horn, cone of cold</td><td>Wand: 4% of wands, base 175. Horn: base 50. Spell: level 4 attack</td><td>Each ray travels 7 to 13 squares and freezes the water it crosses. A wand or horn starts with 4 to 8 charges. The ice lasts 50 to 2,000 turns. Occasionally it never melts. Without cold resistance you slip on the ice every other step.</td></tr>
<tr><td class="name">Amulet of magical breathing</td><td>7.5% of amulets</td><td>You walk along the bottom. Eels cannot drown you. Your pack gets wet when you go in and 1 step in 5 after that: scrolls blank, potions dilute, spellbooks fade. Only an oilskin sack, ice box, large box or chest keeps its contents dry. A cursed one leaks 1 time in 3.</td></tr>
<tr><td class="name">Boulders</td><td>Boulders on the level; scrolls of earth</td><td>A boulder pushed into water fills that square 9 times in 10.</td></tr>
</tbody>
</table>
<ul>
<li><strong>Eels drown you even while you float.</strong> Giant eels, electric eels and the kraken attack from a water square next to you. One hit in 10 wraps around you. Once you are wrapped, its next hit drowns you. Levitation, flying, water walking and ice do not stop this. Magical breathing does. An oilskin cloak, or a greased cloak or body armor if it is your outermost layer, makes them slip off. A cursed one works 2 times in 3.</li>
<li>Medusa's gaze works once she wakes; see <a href="#medusa">Medusa</a>.</li>
</ul>
<p class="src">src/potion.c peffect_levitation() · src/zap.c start_melt_ice_timeout() · src/trap.c water_damage() · src/mhitu.c u_slip_free()</p>

<h3>Digging down past the water</h3>
<p>Medusa's level has no hard floor, so you can dig straight through it.</p>
<ul>
<li>On the up-stairs island, apply a pick-axe or dwarvish mattock with <kbd>&gt;</kbd> as the direction, or zap a wand of digging down. You fall to the Castle level and land on its west side, near its up stairs.</li>
<li>A hole dug beside water can fill up and drop you in. With one water square next to you the chance is 1 in 2, with two it is 2 in 3, and so on. A floor square with no water on any of its eight sides is safe.</li>
<li>Layouts 1 and 2 have dozens of such squares near the up stairs. Layout 3's up-stairs island has none. Layout 4 puts its up stairs at a random spot in the east. Only the walled room there has any.</li>
<li>Telling the layouts apart. <strong>1:</strong> you arrive on an island in the west and her walled building is in the middle of the map. <strong>2:</strong> you arrive inside a dark walled hall in the west that also holds a titan and a gremlin. <strong>3:</strong> you arrive on a small island at the top center, and there are trees everywhere. <strong>4:</strong> you arrive in the east, her palace with fountains is in the west, and a kraken and a yellow dragon live there.</li>
<li>This skips Medusa rather than killing her. Climbing back up from the Castle puts you on her down stairs, where she starts asleep.</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · src/dig.c fillholetyp() · dat/castle.lua dir="down" · dat/medusa-4.lua stair-up</p>

<h3>Getting the crossing items</h3>
<ul>
<li><strong>Digging tools:</strong> a dwarf carries a pick-axe 1 time in 4 and a mattock 1 time in 8. Shopkeepers will not let you in while you carry either.</li>
<li><strong>The engrave test:</strong> engraving with a wand of digging identifies it. A wand of cold makes <span class="msg">A few ice cubes drop from the wand.</span> A monster that zaps a cold ray at you drops the wand when you kill it.</li>
<li><strong>Shop prices:</strong> boots at base 30 are levitation or fumble boots. At base 50 they are water walking, speed or jumping boots. Potions and rings at base 200 include levitation. The <a href="#/identify/price">price calculator</a> sorts them.</li>
<li><strong>Curses:</strong> an altar shows whether boots or a ring are cursed. While levitating you cannot go downstairs or pick anything up. Cursed levitation boots or a cursed ring of levitation will not come off. Prayer counts them as major trouble. Remove curse also frees them.</li>
<li><strong>Perseus's statue</strong> on Medusa's island holds levitation boots 1 time in 4 (3 in 4 on layout 2).</li>
</ul>
<p class="src">src/makemon.c m_initweap() · src/engrave.c ice cubes · src/pray.c TROUBLE_CURSED_LEVITATION · dat/medusa-2.lua levitation boots</p>

<h2>Altars</h2>
<ul>
<li><strong>Any altar, any alignment:</strong> drop items on it to learn whether they are cursed. <span class="msg">There is a black flash</span> means cursed, <span class="msg">an amber flash</span> means blessed, and no flash means uncursed. You must be able to see.</li>
<li>Use <kbd>;</kbd> or <kbd>:</kbd> on the altar to see its alignment.</li>
<li><strong>Praying on another god's altar</strong> never brings your own god's help. On an altar of the opposite alignment (lawful against chaotic) it angers your god while your alignment record is above 0.</li>
<li><strong>Converting an altar:</strong> sacrifice a fresh corpse with <code>#offer</code> on a cross-aligned altar. Each try succeeds if <code>rn2(8 + XL) &gt; 5</code> (about 65% at XL 9). Success turns the altar to your alignment and gives +1 Luck. Failure gives &minus;1 Luck. Either way a hostile minion of the altar's god can appear if your alignment record is very high. Converting a temple's altar makes its priest hostile.</li>
<li>If your alignment record is negative, an offering on another god's altar converts <em>you</em> to that god instead. It costs 3 Luck. This works once per game.</li>
<li><strong>Co-aligned altar:</strong> sacrificing fresh kills there can raise Luck, shorten your prayer timeout and earn gifts. It is also where you make holy water.</li>
<li><strong>Your own race:</strong> offering a corpse of your own race angers a lawful or neutral character's god. It costs 5 Luck. A lawful or neutral altar becomes chaotic. A chaotic character gains alignment instead. On a chaotic or unaligned altar a demon appears.</li>
<li>Offering a former pet upsets the altar's god. It also gives you permanent aggravate monster.</li>
</ul>
<p class="src">Altar · src/do.c doaltarobj() · src/pray.c offer_different_alignment_altar() · src/pray.c sacrifice_your_race()</p>

<h3>Sacrificing at a co-aligned altar</h3>
<ul>
<li>Sacrifice with <code>#offer</code> while standing on the altar. The corpse must be at most 50 turns old (acid blobs are always fine) and be on the altar square or in your pack. Its value is the monster's difficulty + 1. A partly eaten corpse is worth less.</li>
<li>A unicorn of the altar's own alignment is an insult: &minus;1 Wisdom and an upset god. A unicorn of another alignment, offered on your own god's altar, gives +5 alignment and 3 extra value.</li>
<li>Each sacrifice does the first of these that applies:
  <ul>
  <li>If your god is angry, it lowers the anger.</li>
  <li>If your alignment record is negative, it raises the record (<span class="msg">You feel partially absolved.</span>).</li>
  <li>If your prayer timeout is above 0, it lowers the timeout. <span class="msg">You have a hopeful feeling.</span> means it is still above 0. <span class="msg">You have a feeling of reconciliation.</span> means it is now 0.</li>
  <li>Otherwise you may get a gift. If you are XL3+ with Luck 0 or more, the chance is 1 in (6 + 2 &times; gifts so far &times; artifacts in the game). A gift resets the prayer timeout.</li>
  <li>Otherwise your Luck rises. Sacrifice never raises it above the corpse's value. <span class="msg">You glimpse a four-leaf clover at your feet.</span> means it rose.</li>
  </ul></li>
</ul>
<p class="src">Sacrifice · src/pray.c sacrifice_value() · src/pray.c eval_offering() · src/pray.c offer_corpse()</p>

<h3>Making holy water</h3>
<ul>
<li>A successful prayer on a co-aligned altar blesses every potion of water on the altar, cursed ones included. A prayer succeeds when your prayer timeout is low enough, your Luck and alignment record are not negative, and your god is not angry. With no trouble, "low enough" means 0.</li>
<li>Praying too soon adds to the timeout, costs 3 Luck and angers your god.</li>
<li>Dipping a whole stack of uncursed water into one holy water blesses the whole stack and uses up the one holy water. One holy water likewise blesses any uncursed stack, such as a pile of blank scrolls. A cursed stack dipped into it becomes uncursed.</li>
<li>Plain water comes from <code>#dip</code>ping potions into a fountain. The first dip dilutes a potion. The second turns it into uncursed water. Cursed potions turn into uncursed water too.</li>
<li>A fountain dip that changes the potion stops there half the time. Otherwise it has a 1 in 30 chance each of cursing the potion, a water demon, a water nymph and water moccasins. After that the fountain dries up 1 time in 3. The Oracle level has four fountains.</li>
</ul>
<p class="src">Holy water · src/pray.c water_prayer() · src/potion.c H2Opotion_dip() · src/fountain.c dipfountain()</p>

<h2>Special rooms</h2>
<p>A room with a sleeping monster on nearly every square is one of these. The message appears the first time you enter.</p>
<table data-filter="Filter special rooms">
<thead><tr><th>Room</th><th>Message on entering</th><th>From level</th><th>What is in it</th></tr></thead>
<tbody>
<tr><td class="name">Throne room</td><td><span class="msg">You enter an opulent throne room!</span></td><td>5</td><td>Kobolds, gnomes, hobgoblins, bugbears and orcs; deeper, also centaurs, trolls, giants and dragons. A ruler with a mace sleeps on the <a href="#thrones">throne</a>. A chest, the royal coffers, holds gold and other loot.</td></tr>
<tr><td class="name">Leprechaun hall</td><td><span class="msg">You enter a leprechaun hall!</span></td><td>6</td><td>Leprechauns, and gold on every square. A leprechaun that hits you steals gold and teleports away.</td></tr>
<tr><td class="name">Treasure zoo</td><td><span class="msg">Welcome to David's treasure zoo!</span></td><td>7</td><td>Random monsters of any kind, and gold on every square.</td></tr>
<tr><td class="name">Beehive</td><td><span class="msg">You enter a giant beehive!</span></td><td>10</td><td>Killer bees, a queen bee in the middle, and lumps of royal jelly on about a third of the squares. Bees are fast and their sting is poisonous.</td></tr>
<tr><td class="name">Graveyard</td><td><span class="msg">You have an uncanny feeling...</span> (at midnight <span class="msg">Run away!  Run away!</span>)</td><td>12</td><td>Zombies, wraiths and ghosts; deeper, vampires and the odd demon. Old corpses, graves, some chests and large boxes. Eating a wraith corpse raises your experience level.</td></tr>
<tr><td class="name">Anthole</td><td><span class="msg">You enter an anthole!</span></td><td>13</td><td>One kind of ant throughout: giant, soldier or fire. Food on about a third of the squares.</td></tr>
<tr><td class="name">Barracks</td><td><span class="msg">You enter a military barracks!</span></td><td>15</td><td>Soldiers, some sergeants, a few lieutenants, rarely a captain. A few chests and large boxes. They are human, so Elbereth does not scare them.</td></tr>
<tr><td class="name">Swamp</td><td><span class="msg">It looks rather muddy down here.</span></td><td>16</td><td>Pools in a checkerboard. Some hold giant eels, piranhas or electric eels, which can wrap around you and drown you. Fungi grow on some of the dry squares.</td></tr>
<tr><td class="name">Cockatrice nest</td><td><span class="msg">You enter a disgusting nest!</span></td><td>17</td><td>Cockatrices, and statues with items inside. Touching a cockatrice with bare skin turns you to stone.</td></tr>
</tbody>
</table>
<p>"From level" is the shallowest level the room can appear on. Most levels have none.</p>
<ul>
<li><strong>Waking:</strong> everything starts asleep. When you enter a throne room, zoo, graveyard or swamp, each monster in it has a 1 in 3 chance of waking at once. With stealth, none do. In the other rooms they sleep until disturbed.</li>
<li><strong>The throne room ruler</strong> depends only on depth. The game rolls 1 to the level's difficulty: 1 or 2 gives a gnome ruler, 3 to 5 a dwarf ruler, 6 to 9 an elven monarch, and 10 or more an ogre tyrant.</li>
<li>The row or column of floor just inside the door is left empty.</li>
</ul>
<p class="src">Special room · src/mklev.c makelevel() · src/hack.c check_special_room() · src/mkroom.c fill_zoo()</p>

<h2>Themed rooms</h2>
<p>New in 5.0: the level generator can give a room a theme. In that choice a plain room has weight 1,000, a room with one of the fills below has weight 10, and each special layout further down has weight 1. A shaped room gets one of the fills 30% of the time.</p>
<table data-filter="Filter themed rooms">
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
<p>The special layouts:</p>
<ul>
<li><strong>Shapes:</strong> L, T, S and Z shapes, a cross, three sizes of circle, a four-leaf clover, and a room with a 3&times;3 block of lava in the middle. That block is wall or water instead 30% of the time.</li>
<li><strong>Rooms in rooms:</strong> a room inside a room, nested rooms, and a huge room that has another room inside 90% of the time.</li>
<li><strong>Fake Delphi:</strong> a copy of the Oracle's chamber with no Oracle in it.</li>
<li><strong>Pillars:</strong> a 10&times;10 room with 2&times;2 pillars, all of one kind: wall 4 times in 7, otherwise lava, water or trees.</li>
<li><strong>Center feature:</strong> an odd-sized room with a cloud, lava, ice, water or a tree on its middle square.</li>
<li><strong>Mausoleum:</strong> a one-square closed room in the middle of a room. Half the time a mummy, vampire, lich or zombie waits in it. Otherwise it holds a human corpse. One time in 5 it has a secret door.</li>
<li><strong>Water-surrounded vault:</strong> a 2&times;2 closed room inside a moat, holding four chests and a giant zombie, ettin zombie or vampire lord. One chest holds a scroll, ring or wand of teleportation, or a wand of digging.</li>
<li><strong>Twin businesses</strong> (level 4 and deeper): a weapon shop and an armor shop side by side.</li>
</ul>
<p class="src">Themed room · dat/themerms.lua themeroom_fills · dat/themerms.lua frequency = 1000 · dat/themerms.lua Water-surrounded vault</p>

<h2>Fixtures</h2>
<h3>Fountains <span class="g c-blue">{</span></h3>
<ul>
<li>One drink in 30 summons a water demon. The demon grants a wish with a chance of 20% minus 1% per level of difficulty. Otherwise it attacks. The chance is 15% on level 5 and zero from level 20 down.</li>
<li>A lawful character of experience level 5 or more who <code>#dip</code>s a long sword gets Excalibur 1 time in 30. Knights have better odds (see <a href="#/role/knight">Knight</a>). When it happens to a character who is not lawful, the sword is cursed instead. Either way the fountain disappears.</li>
<li>Dipping a scroll blanks it.</li>
<li>Drying up a fountain in Minetown gets a warning the first time and angers the Watch after that.</li>
</ul>
<p class="src">Fountain · src/fountain.c drinkfountain() · src/fountain.c dowaterdemon() · src/fountain.c dryup()</p>
<h3>Sinks <span class="g c-gray">#</span></h3>
<ul>
<li>Dropping a ring into a sink gives a message that depends on its type; see <a href="#/identify/ring/the-sink-test">the sink test</a>.</li>
<li>Kicking a sink can bring up a black pudding once, the "dish washer" (an amorous demon) once, and a ring once.</li>
</ul>
<p class="src">Sink · src/do.c dosinkring() · src/dokick.c The dish washer</p>
<h3>Trees <span class="g c-green">#</span></h3>
<ul>
<li><strong>Kicking one</strong> (<kbd>Ctrl</kbd>+<kbd>D</kbd>): 2 kicks in 3 just hurt your foot. Otherwise you usually get a one-time drop of 2 to 8 fruit (apples, oranges, pears, bananas or eucalyptus leaves). Sometimes 2 to 5 angry killer bees come out instead. Each tree gives fruit once and bees once. <span class="msg">You hear a low buzzing.</span> after a kick means that tree still has bees.</li>
<li><strong>Killer bees</strong> are fast. Without poison resistance, 1 sting in 8 poisons you. Most poisonings cost 6 to 15 HP or 2 to 4 Strength. One in 30 does 10 to 34 damage and lowers your maximum HP. It kills you if the damage is at least your current HP.</li>
<li>An uncursed eucalyptus leaf cures illness and vomiting when eaten. Applied, it is a tin whistle, or a magic whistle if blessed.</li>
<li><strong>Cutting one down</strong> takes an axe. The square becomes floor. One time in 5 a fruit drops.</li>
<li><strong>In Minetown</strong> chopping a tree gets a warning the first time and an arrest after that. Kicking trees does not bother the Watch.</li>
</ul>
<p class="src">Tree · src/dokick.c low buzzing · src/attrib.c poisoned() · src/dig.c You cut down the tree</p>
<h3>Thrones <span class="g c-yellow">\</span></h3>
<p><code>#sit</code> on one. Two times in three nothing happens (<span class="msg">You feel somehow out of place...</span>). Otherwise you get one of 13 equally likely effects. After every sit, the throne has a 1 in 3 chance of vanishing.</p>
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
<p>With Luck 0 or more, the wish comes up about 1 sit in 39.</p>
<p class="src">Throne · src/sit.c throne_sit_effect()</p>
<h3>Doors</h3>
<ul>
<li>A locked door opens to a kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>), an unlocking tool (key, lock pick or credit card), the knock spell or a wand of opening. <code>#force</code> works only on boxes.</li>
<li>Breaking a shop's door makes the shopkeeper demand 400 gold for it.</li>
<li>Nothing can move diagonally through a doorway that has a door in it, open or not. An empty or broken doorway allows it.</li>
<li>Attacks are not blocked. You and monsters can hit diagonally into and out of any doorway.</li>
</ul>
<p class="src">Door · src/hack.c test_move() · src/mon.c monnear() · src/lock.c doforce()</p>
<h3>Other things you will see</h3>
<ul>
<li><strong>Statues</strong> are drawn with the monster's own symbol. Use <kbd>;</kbd> to tell. Some contain items. Breaking the statue with a force bolt or wand of striking releases them.</li>
<li><strong>Iron bars</strong> can be seen through but not walked through.</li>
<li><strong>Floor writing</strong> is usually a random rumor or saying with a quarter of its letters rubbed out. <span class="msg">ad aerarium</span> ("to the treasury") is written in front of a hidden closet with a teleport trap. Below level 15 the trap can be a level teleporter.</li>
<li><strong>Graves:</strong> digging one up gives an old corpse 2 times in 5, a zombie or a mummy 1 time in 5 each, and otherwise nothing. Lawful characters lose alignment for it.</li>
</ul>
<p class="src">src/zap.c break_statue() · src/engrave.c random_engraving() · src/mklev.c makeniche() · src/dig.c dig_up_grave()</p>

<h2>Sounds</h2>
<p>Messages that begin <span class="msg">You hear</span> tell you what is on the level.</p>
<table>
<thead><tr><th>You hear…</th><th>There is…</th></tr></thead>
<tbody>
<tr><td>someone cursing shoplifters; the chime of a cash register</td><td>a shop</td></tr>
<tr><td>the footsteps of a guard on patrol; someone counting gold coins; someone searching</td><td>a vault. Counting means gold is still in it. Searching means it is empty.</td></tr>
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
<p class="src">Sounds · src/sounds.c dosounds()</p>
` });
