/* NetHack helper: the items guide page (#/guide/items). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/items", { title: "Items and shops", route: "guide/items", summary: "Curses, early finds, weights, shops, magic marker",
  html: String.raw`
<h1><span class="g c-cyan">(</span>Items and shops</h1>
<p class="lead">How to find out what things are, what they weigh, what the common early finds do, how shops work, and how a magic marker writes scrolls and spellbooks.</p>

<h2>Blessed, uncursed, cursed</h2>
<ul>
<li>Every item is blessed, uncursed or cursed. Cursed armor, rings, amulets and blindfolds <strong>cannot be taken off</strong> while you wear them. A cursed weapon you wield is welded to your hand.</li>
<li><strong>Altar:</strong> drop items on any altar while you can see. A black flash means cursed. An amber flash means blessed. No flash means uncursed.</li>
<li><strong>Pet:</strong> a pet that steps onto a square holding a cursed item shows a message such as <span class="msg">The kitten steps reluctantly onto a dagger.</span></li>
<li><strong>Removing a curse:</strong> an uncursed scroll of remove curse uncurses what you wear and wield. A blessed one uncurses everything you carry. Dipping a cursed item into holy water uncurses it.</li>
<li><strong>Prayer:</strong> a successful prayer fixes your worst major trouble. With more Luck and a better alignment record it also fixes minor troubles. Cursed levitation, a cursed blindfold, and a welded weapon that leaves you no free hand count as major trouble. Other cursed worn items count as minor trouble.</li>
<li>The <kbd>D</kbd> (drop several) menu and the menu for taking things out of a container have <kbd>B</kbd>, <kbd>U</kbd>, <kbd>C</kbd> and <kbd>X</kbd> entries. They select items known to be blessed, uncursed or cursed, and items of unknown status.</li>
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
<tr><td><span class="g c-magenta">+</span> Spellbooks</td><td>Price, which is 100 per spell level</td><td><a href="#/identify/spellbook">Spellbooks</a></td></tr>
<tr><td><span class="g c-orange">"</span> Amulets</td><td>Every amulet costs 150. A few types announce themselves when worn.</td><td><a href="#/identify/amulet">Amulets</a></td></tr>
<tr><td><span class="g c-gray">[</span> Armor</td><td>Wearing it shows its enchantment</td><td><a href="#/identify/armor">Armor</a></td></tr>
<tr><td><span class="g c-brown">(</span> Tools</td><td>Price, applying it</td><td><a href="#/identify/tool">Tools</a></td></tr>
<tr><td><span class="g c-green">*</span> Gems</td><td>Rubbing it on a touchstone, engraving with it</td><td><a href="#/identify/gem">Gems</a></td></tr>
</tbody>
</table>
<ul>
<li><code>#name</code> lets you label an unknown type with your guess, such as "sells 150". <kbd>\</kbd> lists every type you have identified or named.</li>
<li>The <a href="#/runs">Runs</a> page keeps notes like these outside the game, one list per character.</li>
<li>When you die, answering yes to <span class="msg">Do you want your possessions identified?</span> shows what everything was.</li>
</ul>
<p class="src">include/objects.h #define SPELL( · src/engrave.c doengrave() · src/apply.c use_stone() · src/do.c dosinkring()</p>

<h2>Weight and carrying capacity</h2>
<ul>
<li>Your carrying capacity is 25 &times; (Strength + Constitution) + 50, up to 1,000. Levitating raises it to 1,000. Each wounded leg lowers it by 100.</li>
<li>Carrying more than your capacity makes you Burdened. Each further half of your capacity moves you one step: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>Burdened cuts your speed by a quarter, Stressed by half, Strained by three quarters, and Overtaxed by seven eighths.</li>
<li>A loadstone weighs 500. Every randomly generated loadstone is cursed, and a cursed loadstone cannot be dropped.</li>
</ul>
<p class="src">src/hack.c weight_cap() · src/hack.c calc_capacity() · src/allmain.c u_calc_moveamt() · src/do.c canletgo()</p>

<h2>Weights at a glance</h2>
<p>The full list with every item is on <a href="#/items">All items</a>.</p>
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
<li><strong>Lamps.</strong> A randomly generated "lamp" is a magic lamp 1 time in 4 and an oil lamp otherwise. The base price is 10 for an oil lamp and 50 for a magic lamp. Rubbing a magic lamp wields it. Each rub releases a djinni 1 time in 3. The lamp then becomes an oil lamp. The djinni grants a wish 80% of the time from a blessed lamp, 20% from an uncursed one and 5% from a cursed one.</li>
<li><strong>Gray stones</strong> are luckstones, touchstones, flint and loadstones. Kicking a loadstone gives <span class="msg">Thump!</span> and it does not move. The other gray stones weigh 10 and slide when kicked.</li>
<li><strong>Hawaiian shirt.</strong> A shirt, worn under body armor and a cloak. It is not body armor.</li>
<li><strong>Stethoscope.</strong> Applying it at a monster shows its level, hit points and Armor Class. The first use each turn takes no time. Applied at a wall, it finds a secret door or corridor there. It does not show what a monster carries.</li>
<li><strong>Unicorn horn.</strong> Applying an uncursed or blessed one fixes a random number of these: sickness, blindness, hallucination, vomiting, confusion, stunning and deafness. An uncursed horn fixes none 35% of the time and never more than three. A blessed horn fixes up to seven. A cursed horn inflicts one of them instead.</li>
<li><strong>Pick-axe.</strong> Apply it and pick a direction to dig. <kbd>&gt;</kbd> digs down.</li>
<li><strong>Food.</strong> See <a href="#/guide/survival/eating">Eating</a>.</li>
</ul>
<p class="src">src/apply.c dorub() · src/potion.c djinni_from_bottle() · src/apply.c use_stethoscope() · src/apply.c use_unicorn_horn()</p>

<h2>Bag of holding</h2>
<ul>
<li>The bag weighs 15. Its contents count for half their weight when the bag is uncursed, a quarter when blessed, and double when cursed.</li>
<li>Each time you open a cursed bag of holding, each item inside vanishes 1 time in 13.</li>
<li>Putting a wand of cancellation, a bag of tricks or another bag of holding into it makes it explode. A container holding one of these sets it off too. A wand of cancellation or bag of tricks with 0 charges does not.</li>
<li>The explosion destroys the bag and the item you put in. It deals 6d6 damage to you. Each item that was inside vanishes 1 time in 13. The rest scatter around you.</li>
<li>A luckstone affects Luck only while it is in your main inventory.</li>
<li>Taking an item out of a bag takes a turn.</li>
<li>Fire and cold destroy potions and scrolls in your main inventory. Those inside a bag are safe from them.</li>
<li>A leprechaun takes only gold in your main inventory. A temple priest asks for a larger donation the more gold you carry. Gold in a bag does not count toward it.</li>
<li>A nymph or monkey steals one inventory entry at random. Each worn piece of armor and each worn ring or amulet counts five times. Every other entry counts once. The bag is one entry however much it holds. A thief that takes the bag takes everything inside it. A thief that is killed drops what it stole.</li>
<li>Applying a mirror at a nymph who can see it makes her take the mirror and teleport away.</li>
</ul>
<p class="src">src/mkobj.c weight() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion() · src/steal.c steal()</p>

<h2>Containers on the floor</h2>
<ul>
<li>Monsters do not open containers lying on the floor. A monster that is neither mindless nor an animal can pick up an unlocked container and later take items out of it. Locked containers and cursed bags of holding are left alone.</li>
<li>A monster's carrying limit is 1,000 &times; its body weight &divide; 1,450 (a human's), or 1,000 for a strong monster no heavier than a human. A monster that is not strong carries half that. Nymphs have no limit.</li>
<li>An empty large box weighs 350 and an empty chest 600.</li>
<li>Monsters that collect objects, such as gnomes, dwarves, soldiers and nymphs, pick up weapons, armor, gems and food. Dwarves and leprechauns pick up gold.</li>
<li>Applying a key or lock pick while standing on a box or chest locks or unlocks it. A credit card only unlocks.</li>
<li>In Minetown, a watchman who sees you picking the lock of a locked door yells a warning. Doing it again at the same door angers the Watch. Locking a door draws no warning.</li>
</ul>
<p class="src">src/monmove.c mon_would_take_item() · src/muse.c searches_for_item() · src/mon.c max_mon_load() · src/monmove.c watch_on_duty() · src/lock.c pick_lock()</p>

<h2>Drinking unknown potions</h2>
<ul>
<li><strong>Paralysis</strong> freezes you for 25&ndash;34 turns (blessed 13&ndash;22, cursed 37&ndash;46). Free action prevents it.</li>
<li><strong>Sleeping</strong> puts you to sleep for the same number of turns. Sleep resistance or free action prevents it.</li>
<li><strong>Polymorph</strong> turns you into a random monster for a while. A form too big for your armor destroys your body armor and shirt, and your cloak falls off. Other forms can make body armor, gloves, boots or a helmet fall off.</li>
<li><strong>Blindness</strong> lasts 250&ndash;449 turns and <strong>hallucination</strong> 600&ndash;799 turns from an uncursed potion. A unicorn horn can cure both.</li>
<li><strong>Levitation:</strong> while levitating you cannot go down stairs.</li>
<li><strong>Sickness</strong> lowers a random attribute by 3&ndash;6 and deals 1&ndash;10 damage (cursed 6&ndash;15). With poison resistance it lowers the attribute by 1 and deals 1&ndash;2 damage. A blessed one deals 1 damage.</li>
<li><strong>Acid</strong> deals 1d8 damage (blessed 1d4, cursed 2d8). Acid resistance prevents it. It also cures stoning.</li>
<li><strong>Booze</strong> confuses you unless it is blessed. A cursed one also knocks you out for 1&ndash;15 turns. <strong>Confusion</strong> confuses you for 16&ndash;22 turns from an uncursed potion.</li>
<li><strong>Smoky potions</strong> (any potion whose appearance is &ldquo;smoky&rdquo;) release a djinni instead of their effect 1 time in 13. The odds become 1 in 15, then 1 in 17, and so on, for each djinni already created this game. The djinni grants a wish 80% of the time from a blessed potion, 20% from an uncursed one and 5% from a cursed one.</li>
<li><strong>Milky potions</strong> release a ghost on the same odds, counted by ghosts created.</li>
</ul>
<p class="src">src/potion.c peffect_paralysis() · src/polyself.c break_armor() · src/potion.c peffect_sickness() · src/potion.c dodrink()</p>

<h2>Shops</h2>
<p>Prices and the calculator are on <a href="#/identify/price">Price ID</a>.</p>
<ul>
<li>Picking up an item in a shop makes the shopkeeper quote its price. Dropping your own item makes the shopkeeper offer to buy it.</li>
<li>A shop buys only the kinds of item it sells. A general store buys anything.</li>
<li><kbd>p</kbd> pays your bill.</li>
<li>Whether an item is cursed does not change the price a shopkeeper pays for it.</li>
<li>While you wear a shirt with no body armor or cloak over it, shopkeepers charge a third more. They also offer a third of the base price instead of half. A dunce cap has the same effect.</li>
</ul>
<p class="src">src/shk.c get_cost() · src/shk.c set_cost() · src/shknam.c saleable() · src/shk.c sellobj()</p>

<h2 id="magic-marker">Magic marker</h2>
<p>A magic marker is a tool (base price 50, weight 2). It turns blank scrolls and spellbooks into ones you choose.</p>
<p class="src">Magic marker · include/objects.h TOOL("magic marker"</p>
<h3>Getting one</h3>
<ul>
<li>A randomly generated marker has 30&ndash;99 charges.</li>
<li>Starting inventory: every Wizard, 25% of Monks, 20% of Priests, 13.5% of Archeologists and about 4.4% of Tourists. A starting marker has 19&ndash;22 charges.</li>
<li>Orcus Town has either a magic marker or a magic lamp, at even odds.</li>
</ul>
<p class="src">include/objects.h TOOL("magic marker" · src/mkobj.c case MAGIC_MARKER: · src/u_init.c Magicmarker[] · dat/orcus.lua magic marker</p>
<h3>Writing</h3>
<ol>
<li>Get blank paper: an "unlabeled" scroll, or a scroll blanked by dipping it into a fountain, a pool or an uncursed potion of water. Spellbooks blank the same way.</li>
<li>Apply the marker, pick the blank, and type what to write, such as <code>enchant armor</code>.</li>
</ol>
<ul>
<li><strong>A type you have identified</strong> always succeeds if the marker has enough ink.</li>
<li><strong>A scroll label you have seen</strong>, such as <code>ZELGO MER</code>, also always succeeds. Spellbooks cannot be written by their cover description.</li>
<li><strong>A spell you know</strong> can be written as a spellbook while more than a tenth of its memory remains. With less left, the chance is the Wizard column below.</li>
<li><strong>Anything else</strong> depends on Luck. Ink is spent either way. A failed scroll vanishes. A failed spellbook stays blank.</li>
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
<li>At Luck &minus;2 or lower the chance is under 1%.</li>
<li>Writing an unidentified type by name does not identify it.</li>
<li>You cannot write a spellbook while blind. A scroll written while blind succeeds 1 time in 3 at Luck 0, even for a known type. A scroll that fails this way vanishes.</li>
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
<p>Each type has an ink cost, shown in the "Marker ink" column on <a href="#/items/scroll">Scrolls</a> and <a href="#/items/spellbook">Spellbooks</a> (spellbooks cost 10 × level). The charges actually used are random, from half the cost up to cost − 1. If the marker holds less than half the cost it refuses: <span class="msg">Your marker is too dry to write that!</span> If it runs dry part-way, the marker is left empty. A scroll is lost when that happens. A spellbook stays blank.</p>
<p class="src">src/write.c cost() · src/write.c dowrite()</p>
<h3>Other uses and limits</h3>
<ul>
<li>Engraving with a marker writes graffiti and costs 1 charge per 2 letters.</li>
<li>A marker can be recharged <strong>only once</strong>, with a scroll of charging. If the new total would be 50 or less it is set to 50, blessed or not. A blessed scroll that would land between 51 and 75 sets it to 75. With 20 charges or fewer, a blessed and an uncursed scroll both set it to 50.</li>
<li>A cursed scroll of charging empties the marker and uses up its one recharge.</li>
</ul>
<p class="src">src/engrave.c engrave() · src/read.c recharge()</p>

<h2>How shopkeepers react</h2>
<ul>
<li>Reading, drinking or eating an unpaid item puts its price on your bill. Using an unpaid tool or zapping an unpaid wand adds a usage fee.</li>
<li>Leaving the shop with unpaid goods sounds an alarm. The shopkeeper gets angry and the Keystone Kops arrive.</li>
<li>A shopkeeper is a level 12 monster with speed 16 and two 4d4 weapon attacks.</li>
<li>A shop with a locked door has <span class="msg">Closed for inventory</span> written in the dust outside.</li>
<li>Breaking a shop door makes the shopkeeper demand payment for the damage. Refusing or being unable to pay angers the shopkeeper. The shopkeeper also gets angry 1 time in 50 regardless.</li>
<li>A shopkeeper blocks the door while you are invisible, riding, or carrying a pick-axe or dwarvish mattock.</li>
<li>Fire that burns goods in a shop, such as from a scroll of fire, puts them on your bill. Teleporting out while carrying unpaid goods counts as leaving without paying.</li>
<li>A scroll of scare monster turns to dust when picked up if it is cursed or an uncursed one has been picked up before. A blessed one becomes uncursed instead. In a shop the dust goes on your bill.</li>
<li>Items your pet carries out of the shop are free.</li>
</ul>
<p class="src">src/shk.c u_left_shop() · src/shk.c shk_move() · src/shk.c pay_for_damage() · Stealing from shops#Using your pet</p>

<h2>Sounds that tell you a shop is on the level</h2>
<ul>
<li><span class="msg">You hear someone cursing shoplifters.</span> or <span class="msg">You hear the chime of a cash register.</span> There is a shop with its keeper somewhere on this level. You hear these only while you are outside that shop.</li>
</ul>
<p class="src">src/sounds.c dosounds()</p>
` });
