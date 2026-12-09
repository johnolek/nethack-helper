/* NetHack helper: the items guide page (#/guide/items). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/items", { title: "Items and shops", route: "guide/items", summary: "Curses, early finds, weights, shops, magic marker",
  html: String.raw`
<h1><span class="g c-cyan">(</span>Items and shops</h1>

<h2>Blessed, uncursed, cursed</h2>
<ul>
<li>Every item is blessed, uncursed or cursed.</li>
<li>Worn cursed armor, rings, amulets and blindfolds <strong>cannot be taken off</strong>.</li>
<li>A wielded cursed weapon is welded to your hand.</li>
<li><strong>Altar:</strong> drop items on any altar while you can see.
<ul>
<li>Black flash: cursed.</li>
<li>Amber flash: blessed.</li>
<li>No flash: uncursed.</li>
</ul></li>
<li><strong>Pet:</strong> stepping onto a square with a cursed item gives a message such as <span class="msg">The kitten steps reluctantly onto a dagger.</span></li>
<li><strong>Removing a curse:</strong>
<ul>
<li>Uncursed scroll of remove curse: uncurses what you wear and wield.</li>
<li>Blessed scroll: uncurses everything you carry.</li>
<li>Dipping a cursed item into holy water uncurses it.</li>
</ul></li>
<li><strong>Prayer:</strong>
<ul>
<li>A successful prayer fixes your worst major trouble.</li>
<li>With more Luck and a better alignment record it also fixes minor troubles.</li>
<li>Major trouble: cursed levitation, a cursed blindfold, a welded weapon that leaves you no free hand.</li>
<li>Minor trouble: other cursed worn items.</li>
</ul></li>
<li>The <kbd>D</kbd> (drop several) menu and the take-out menu of a container have <kbd>B</kbd>, <kbd>U</kbd>, <kbd>C</kbd> and <kbd>X</kbd> entries: items known blessed, uncursed or cursed, and items of unknown status.</li>
</ul>
<p class="src">src/do_wear.c cursed() · src/do.c doaltarobj() · src/dogmove.c reluctantly · src/pray.c in_trouble() · src/read.c seffect_remove_curse() · src/potion.c H2Opotion_dip()</p>

<h2>Finding out what something is</h2>
<table>
<thead><tr><th>Class</th><th>What tells you</th><th>Page</th></tr></thead>
<tbody>
<tr><td><span class="g c-white">?</span> Scrolls</td><td>Price, reading it</td><td><a href="#/identify/scroll">Scrolls</a></td></tr>
<tr><td><span class="g c-blue">!</span> Potions</td><td>Price, drinking it</td><td><a href="#/identify/potion">Potions</a></td></tr>
<tr><td><span class="g c-brown">=</span> Rings</td><td>Price, dropping it down a sink, wearing it</td><td><a href="#/identify/ring">Rings</a></td></tr>
<tr><td><span class="g c-cyan">/</span> Wands</td><td>Engraving with it, price</td><td><a href="#/identify/wand">Wands</a></td></tr>
<tr><td><span class="g c-magenta">+</span> Spellbooks</td><td>Price: 100 per spell level</td><td><a href="#/identify/spellbook">Spellbooks</a></td></tr>
<tr><td><span class="g c-orange">"</span> Amulets</td><td>Every amulet costs 150. A few types show a message when worn.</td><td><a href="#/identify/amulet">Amulets</a></td></tr>
<tr><td><span class="g c-gray">[</span> Armor</td><td>Wearing it shows its enchantment</td><td><a href="#/identify/armor">Armor</a></td></tr>
<tr><td><span class="g c-brown">(</span> Tools</td><td>Price, applying it</td><td><a href="#/identify/tool">Tools</a></td></tr>
<tr><td><span class="g c-green">*</span> Gems</td><td>Rubbing it on a touchstone, engraving with it</td><td><a href="#/identify/gem">Gems</a></td></tr>
</tbody>
</table>
<ul>
<li><code>#name</code> labels an unknown type with your guess, such as "sells 150".</li>
<li><kbd>\</kbd> lists every type you have identified or named.</li>
<li>The <a href="#/runs">Runs</a> page keeps such notes outside the game, one list per character.</li>
<li>At death, answering yes to <span class="msg">Do you want your possessions identified?</span> shows what everything was.</li>
</ul>
<p class="src">include/objects.h #define SPELL( · src/engrave.c doengrave() · src/apply.c use_stone() · src/do.c dosinkring()</p>

<h2>Weight and carrying capacity</h2>
<ul>
<li>Carrying capacity: 25 &times; (Strength + Constitution) + 50, up to 1,000.</li>
<li>Levitating: 1,000.</li>
<li>Each wounded leg: 100 less.</li>
<li>Over capacity: Burdened.</li>
<li>Each further half of your capacity is one step: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>Speed lost:
<ul>
<li>Burdened: a quarter.</li>
<li>Stressed: half.</li>
<li>Strained: three quarters.</li>
<li>Overtaxed: seven eighths.</li>
</ul></li>
<li>A loadstone weighs 500.</li>
<li>Every randomly generated loadstone is cursed.</li>
<li>A cursed loadstone cannot be dropped.</li>
</ul>
<p class="src">src/hack.c weight_cap() · src/hack.c calc_capacity() · src/allmain.c u_calc_moveamt() · src/do.c canletgo()</p>

<h2>Weights at a glance</h2>
<p>Full list: <a href="#/items">All items</a>.</p>
<table>
<thead><tr><th>Item</th><th class="num">Weight</th></tr></thead>
<tbody>
<tr><td>Gold</td><td class="num">1 per 100 coins</td></tr>
<tr><td>Gem, fortune cookie</td><td class="num">1</td></tr>
<tr><td>Apple, orange</td><td class="num">2</td></tr>
<tr><td>Ring</td><td class="num">3</td></tr>
<tr><td>Scroll, Hawaiian shirt</td><td class="num">5</td></tr>
<tr><td>Wand</td><td class="num">7</td></tr>
<tr><td>Rock, gray stone (luckstone, touchstone, flint), leather gloves, dagger, most cloaks</td><td class="num">10</td></tr>
<tr><td>Robe</td><td class="num">15</td></tr>
<tr><td>Food ration, potion, amulet, lamp</td><td class="num">20</td></tr>
<tr><td>Spellbook</td><td class="num">50</td></tr>
<tr><td>Pick-axe</td><td class="num">100</td></tr>
<tr><td>Leather armor</td><td class="num">150</td></tr>
<tr><td>Splint mail</td><td class="num">400</td></tr>
<tr><td>Loadstone</td><td class="num">500</td></tr>
<tr><td>Corpses</td><td class="num">newt 10, jackal 300, human 1450</td></tr>
</tbody>
</table>
<p class="src">src/mkobj.c weight() · include/objects.h #define OBJECT( · include/monsters.h MON(NAM("newt")</p>

<h2>Things you meet early</h2>
<ul>
<li><strong>Lamps.</strong>
<ul>
<li>A randomly generated "lamp": magic lamp 1 in 4, otherwise oil lamp.</li>
<li>Base price: oil lamp 10, magic lamp 50.</li>
<li>Rubbing a magic lamp wields it.</li>
<li>Each rub releases a djinni 1 in 3. The lamp then becomes an oil lamp.</li>
<li>The djinni grants a wish: blessed lamp 80%, uncursed 20%, cursed 5%.</li>
</ul></li>
<li><strong>Gray stones</strong> are luckstones, touchstones, flint and loadstones.
<ul>
<li>A kicked loadstone gives <span class="msg">Thump!</span> and does not move.</li>
<li>The others weigh 10 and slide when kicked.</li>
</ul></li>
<li><strong>Hawaiian shirt.</strong>
<ul>
<li>A shirt, worn under body armor and a cloak.</li>
<li>It is not body armor.</li>
</ul></li>
<li><strong>Stethoscope.</strong>
<ul>
<li>Applied at a monster: shows its level, hit points and Armor Class.</li>
<li>Applied at a wall: finds a secret door or corridor there.</li>
<li>The first use each turn takes no time.</li>
<li>It does not show what a monster carries.</li>
</ul></li>
<li><strong>Unicorn horn.</strong>
<ul>
<li>Applying an uncursed or blessed one fixes a random number of: sickness, blindness, hallucination, vomiting, confusion, stunning, deafness.</li>
<li>Uncursed: none 35% of the time, at most three.</li>
<li>Blessed: up to seven.</li>
<li>Cursed: inflicts one of them.</li>
</ul></li>
<li><strong>Pick-axe.</strong> Apply it and pick a direction to dig. <kbd>&gt;</kbd> digs down.</li>
<li><strong>Food.</strong> See <a href="#/guide/survival/eating">Eating</a>.</li>
</ul>
<p class="src">src/apply.c dorub() · src/potion.c djinni_from_bottle() · src/apply.c use_stethoscope() · src/apply.c use_unicorn_horn()</p>

<h2>Bag of holding</h2>
<ul>
<li>The bag weighs 15.</li>
<li>Weight of its contents:
<ul>
<li>Uncursed bag: half.</li>
<li>Blessed: a quarter.</li>
<li>Cursed: double.</li>
</ul></li>
<li>Opening a cursed bag of holding: each item inside vanishes 1 in 13, every time.</li>
<li>Explosion:
<ul>
<li>Caused by putting in a wand of cancellation, a bag of tricks or another bag of holding.</li>
<li>A container holding one of these sets it off too.</li>
<li>A wand of cancellation or bag of tricks with 0 charges does not.</li>
<li>Destroys the bag and the item you put in.</li>
<li>Deals 6d6 damage to you.</li>
<li>Each item that was inside vanishes 1 in 13. The rest scatter around you.</li>
</ul></li>
<li>A luckstone affects Luck only in your main inventory.</li>
<li>Taking an item out of a bag takes a turn.</li>
<li>Fire and cold destroy potions and scrolls in your main inventory. They do not reach inside a bag.</li>
<li>A leprechaun takes only gold in your main inventory.</li>
<li>A temple priest asks for a larger donation the more gold you carry. Gold in a bag does not count.</li>
<li>Theft by a nymph or monkey:
<ul>
<li>Steals one inventory entry at random.</li>
<li>Each worn piece of armor, ring or amulet counts five times.</li>
<li>Every other entry counts once.</li>
<li>The bag is one entry however much it holds.</li>
<li>A thief that takes the bag takes everything inside it.</li>
<li>A killed thief drops what it stole.</li>
</ul></li>
<li>A mirror applied at a nymph who can see it: she takes the mirror and teleports away.</li>
</ul>
<p class="src">src/mkobj.c weight() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion() · src/steal.c steal()</p>

<h2>Containers on the floor</h2>
<ul>
<li>Monsters do not open containers lying on the floor.</li>
<li>A monster that is neither mindless nor an animal can pick up an unlocked container and later take items out of it.</li>
<li>Monsters leave locked containers and cursed bags of holding alone.</li>
<li>A monster's carrying limit:
<ul>
<li>1,000 &times; its body weight &divide; 1,450 (a human's).</li>
<li>Strong monster no heavier than a human: 1,000.</li>
<li>Monster that is not strong: half that.</li>
<li>Nymphs: no limit.</li>
</ul></li>
<li>Empty large box: weighs 350. Empty chest: 600.</li>
<li>Monsters that collect objects (gnomes, dwarves, soldiers, nymphs and others) pick up weapons, armor, gems and food.</li>
<li>Dwarves and leprechauns pick up gold.</li>
<li>A key or lock pick applied while standing on a box or chest locks or unlocks it.</li>
<li>A credit card only unlocks.</li>
<li>Minetown:
<ul>
<li>A watchman who sees you picking the lock of a locked door yells a warning.</li>
<li>Doing it again at the same door angers the Watch.</li>
<li>Locking a door draws no warning.</li>
</ul></li>
</ul>
<p class="src">src/monmove.c mon_would_take_item() · src/muse.c searches_for_item() · src/mon.c max_mon_load() · src/monmove.c watch_on_duty() · src/lock.c pick_lock()</p>

<h2>Drinking unknown potions</h2>
<ul>
<li><strong>Paralysis</strong>
<ul>
<li>Freezes you for 25&ndash;34 turns (blessed 13&ndash;22, cursed 37&ndash;46).</li>
<li>Free action prevents it.</li>
</ul></li>
<li><strong>Sleeping</strong>
<ul>
<li>Sleep for the same number of turns as paralysis.</li>
<li>Sleep resistance or free action prevents it.</li>
</ul></li>
<li><strong>Polymorph</strong>
<ul>
<li>Turns you into a random monster for a while.</li>
<li>A form too big for your armor destroys your body armor and shirt. Your cloak falls off.</li>
<li>Other forms can make body armor, gloves, boots or a helmet fall off.</li>
</ul></li>
<li><strong>Blindness</strong>: 250&ndash;449 turns from an uncursed potion.</li>
<li><strong>Hallucination</strong>: 600&ndash;799 turns from an uncursed potion.</li>
<li>A unicorn horn can cure blindness and hallucination.</li>
<li><strong>Levitation:</strong> while levitating you cannot go down stairs.</li>
<li><strong>Sickness</strong>
<ul>
<li>Lowers a random attribute by 3&ndash;6 and deals 1&ndash;10 damage (cursed 6&ndash;15).</li>
<li>With poison resistance: attribute lowered by 1, 1&ndash;2 damage.</li>
<li>Blessed: 1 damage.</li>
</ul></li>
<li><strong>Acid</strong>
<ul>
<li>Deals 1d8 damage (blessed 1d4, cursed 2d8).</li>
<li>Acid resistance prevents the damage.</li>
<li>Cures stoning.</li>
</ul></li>
<li><strong>Booze</strong>
<ul>
<li>Confuses you unless it is blessed.</li>
<li>Cursed: also knocks you out for 1&ndash;15 turns.</li>
</ul></li>
<li><strong>Confusion</strong>: 16&ndash;22 turns from an uncursed potion.</li>
<li><strong>Smoky potions</strong> (any potion whose appearance is &ldquo;smoky&rdquo;)
<ul>
<li>Release a djinni instead of their effect 1 in 13.</li>
<li>The odds become 1 in 15, then 1 in 17, and so on, for each djinni already created this game.</li>
<li>The djinni grants a wish: blessed potion 80%, uncursed 20%, cursed 5%.</li>
</ul></li>
<li><strong>Milky potions</strong> release a ghost on the same odds, counted by ghosts created.</li>
</ul>
<p class="src">src/potion.c peffect_paralysis() · src/polyself.c break_armor() · src/potion.c peffect_sickness() · src/potion.c dodrink()</p>

<h2>Shops</h2>
<p>Prices and the calculator: <a href="#/identify/price">Price ID</a>.</p>
<ul>
<li>Picking up an item in a shop: the shopkeeper quotes its price.</li>
<li>Dropping your own item: the shopkeeper offers to buy it.</li>
<li>A shop buys only the kinds of item it sells.</li>
<li>A general store buys anything.</li>
<li><kbd>p</kbd> pays your bill.</li>
<li>A curse does not change the price a shopkeeper pays for an item.</li>
<li>Wearing a shirt with no body armor or cloak over it, or a dunce cap:
<ul>
<li>Shopkeepers charge a third more.</li>
<li>They offer a third of the base price instead of half.</li>
</ul></li>
</ul>
<p class="src">src/shk.c get_cost() · src/shk.c set_cost() · src/shknam.c saleable() · src/shk.c sellobj()</p>

<h2 id="magic-marker">Magic marker</h2>
<ul>
<li>A tool. Base price 50, weight 2.</li>
<li>Turns blank scrolls and spellbooks into ones you choose.</li>
</ul>
<p class="src">Magic marker · include/objects.h TOOL("magic marker"</p>
<h3>Getting one</h3>
<ul>
<li>A randomly generated marker has 30&ndash;99 charges.</li>
<li>Starting inventory: every Wizard, 25% of Monks, 20% of Priests, 13.5% of Archeologists, about 4.4% of Tourists.</li>
<li>A starting marker has 19&ndash;22 charges.</li>
<li>Orcus Town has a magic marker or a magic lamp, at even odds.</li>
</ul>
<p class="src">include/objects.h TOOL("magic marker" · src/mkobj.c case MAGIC_MARKER: · src/u_init.c Magicmarker[] · dat/orcus.lua magic marker</p>
<h3>Writing</h3>
<ol>
<li>Blank paper: an "unlabeled" scroll, or a scroll dipped into a fountain, a pool or an uncursed potion of water. Spellbooks blank the same way.</li>
<li>Apply the marker, pick the blank, and type what to write, such as <code>enchant armor</code>.</li>
</ol>
<ul>
<li><strong>A type you have identified</strong> always succeeds if the marker has enough ink.</li>
<li><strong>A scroll label you have seen</strong>, such as <code>ZELGO MER</code>, always succeeds too.</li>
<li>Spellbooks cannot be written by their cover description.</li>
<li><strong>A spell you know</strong> can be written as a spellbook while more than a tenth of its memory remains. With less left, the chance is the Wizard column below.</li>
<li><strong>Anything else</strong> depends on Luck.
<ul>
<li>Ink is spent on success and on failure.</li>
<li>A failed scroll vanishes.</li>
<li>A failed spellbook stays blank.</li>
</ul></li>
</ul>
<table>
<thead><tr><th>Luck</th><th class="num">Most writers</th><th class="num">Wizard writing a scroll</th></tr></thead>
<tbody>
<tr><td>&minus;1 to 1</td><td class="num">7%</td><td class="num">20%</td></tr>
<tr><td>2 to 4</td><td class="num">13%</td><td class="num">40%</td></tr>
<tr><td>5 to 7</td><td class="num">20%</td><td class="num">59%</td></tr>
<tr><td>8 to 10</td><td class="num">26%</td><td class="num">79%</td></tr>
<tr><td>11 to 13</td><td class="num">33%</td><td class="num">98%</td></tr>
</tbody>
</table>
<ul>
<li>Luck &minus;2 or lower: under 1%.</li>
<li>Writing an unidentified type by name does not identify it.</li>
<li>Blind:
<ul>
<li>You cannot write a spellbook.</li>
<li>A scroll succeeds 1 in 3 at Luck 0, even for a known type.</li>
<li>A scroll that fails this way vanishes.</li>
</ul></li>
<li>A novel and the Book of the Dead cannot be written.</li>
</ul>
<p class="src">src/write.c dowrite() · src/rnd.c rnl() · src/trap.c water_damage() · src/spell.c known_spell()</p>
<h3>Blessed or cursed results</h3>
<ul>
<li>Uncursed marker: the result matches the blank.</li>
<li>Blessed marker: blessed result, or uncursed if the blank was cursed.</li>
<li>Cursed marker: cursed result, or uncursed if the blank was blessed.</li>
</ul>
<p class="src">src/write.c curseval = bcsign(pen)</p>
<h3>Ink</h3>
<ul>
<li>Each type's ink cost is in the "Marker ink" column on <a href="#/items/scroll">Scrolls</a> and <a href="#/items/spellbook">Spellbooks</a>.</li>
<li>Spellbooks cost 10 × level.</li>
<li>Charges used: random, from half the cost up to cost − 1.</li>
<li>A marker holding less than half the cost refuses: <span class="msg">Your marker is too dry to write that!</span></li>
<li>A marker that runs dry part-way:
<ul>
<li>The marker is left empty.</li>
<li>A scroll is lost.</li>
<li>A spellbook stays blank.</li>
</ul></li>
</ul>
<p class="src">src/write.c cost() · src/write.c dowrite()</p>
<h3>Other uses and limits</h3>
<ul>
<li>Engraving with a marker writes graffiti. Cost: 1 charge per 2 letters.</li>
<li>A marker can be recharged <strong>only once</strong>, with a scroll of charging.
<ul>
<li>New total 50 or less: set to 50, blessed or uncursed scroll.</li>
<li>Blessed scroll, new total between 51 and 75: set to 75.</li>
<li>Marker with 20 charges or fewer: blessed and uncursed scrolls both set it to 50.</li>
<li>Cursed scroll: empties the marker and uses up its one recharge.</li>
</ul></li>
</ul>
<p class="src">src/engrave.c engrave() · src/read.c recharge()</p>

<h2>How shopkeepers react</h2>
<ul>
<li>Reading, drinking or eating an unpaid item puts its price on your bill.</li>
<li>Using an unpaid tool or zapping an unpaid wand adds a usage fee.</li>
<li>Leaving the shop with unpaid goods:
<ul>
<li>An alarm sounds.</li>
<li>The shopkeeper gets angry.</li>
<li>The Keystone Kops arrive.</li>
<li>Teleporting out with unpaid goods counts as leaving without paying.</li>
</ul></li>
<li>A shopkeeper is a level 12 monster with speed 16 and two 4d4 weapon attacks.</li>
<li>A shop with a locked door has <span class="msg">Closed for inventory</span> written in the dust outside.</li>
<li>Breaking a shop door:
<ul>
<li>The shopkeeper demands payment for the damage.</li>
<li>Refusing or being unable to pay angers the shopkeeper.</li>
<li>1 in 50 the shopkeeper gets angry whether or not you pay.</li>
</ul></li>
<li>A shopkeeper blocks the door while you are invisible, riding, or carrying a pick-axe or dwarvish mattock.</li>
<li>Fire that burns goods in a shop, such as from a scroll of fire, puts them on your bill.</li>
<li>Scroll of scare monster, when picked up:
<ul>
<li>Cursed, or uncursed and picked up before: turns to dust.</li>
<li>Blessed: becomes uncursed.</li>
<li>In a shop the dust goes on your bill.</li>
</ul></li>
<li>Items your pet carries out of the shop are free.</li>
</ul>
<p class="src">src/shk.c u_left_shop() · src/shk.c shk_move() · src/shk.c pay_for_damage() · Stealing from shops#Using your pet</p>

<h2>Sounds that tell you a shop is on the level</h2>
<ul>
<li><span class="msg">You hear someone cursing shoplifters.</span> or <span class="msg">You hear the chime of a cash register.</span>
<ul>
<li>A shop with its keeper is on this level.</li>
<li>Heard only while you are outside that shop.</li>
</ul></li>
</ul>
<p class="src">src/sounds.c dosounds()</p>
` });
