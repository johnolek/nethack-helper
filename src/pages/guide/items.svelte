<script module lang="ts">
  export const title = "Items and shops";
  export const summary = "Curses, early finds, weights, shops, magic marker";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="(" color="brown">
  {#snippet lead()}How curses, weight, containers and shops work, and what the things you find early do.{/snippet}

<h2>Blessed, uncursed, cursed</h2>
<ul>
<li>Every item is <span class="blessed">blessed</span>, uncursed or <span class="cursed">cursed</span>.</li>
<li>Worn <span class="cursed">cursed</span> armor, rings, amulets and blindfolds cannot be taken off.</li>
<li>A wielded <span class="cursed">cursed</span> weapon is welded to your hand.</li>
<li>A pet that steps onto a square with a <span class="cursed">cursed</span> item gives a message such as <span class="msg">The kitten steps reluctantly onto a dagger.</span></li>
<li>An item dropped on an altar shows its curse state. See <a href="#/guide/dungeon/any-altar-any-alignment">Any altar, any alignment</a>.</li>
<li>The <kbd>D</kbd> (drop several) menu and the take-out menu of a container have <kbd>B</kbd>, <kbd>U</kbd>, <kbd>C</kbd> and <kbd>X</kbd> entries for items known to be <span class="blessed">blessed</span>, uncursed or <span class="cursed">cursed</span> and for items of unknown status.</li>
</ul>
<h3>Removing a curse</h3>
<ul>
<li>An uncursed scroll of remove curse uncurses what you wear and wield.</li>
<li>A <span class="blessed">blessed</span> scroll uncurses everything you carry.</li>
<li>Dipping a <span class="cursed">cursed</span> item into holy water uncurses it.</li>
</ul>
<h3>Praying with cursed items</h3>
<ul>
<li>A successful prayer fixes your worst major trouble.</li>
<li>With more Luck and a better alignment record it also fixes minor troubles.</li>
<li><span class="cursed">Cursed</span> levitation, a <span class="cursed">cursed</span> blindfold and a welded weapon that leaves you no free hand are major troubles.</li>
<li>Other <span class="cursed">cursed</span> worn items are minor troubles.</li>
</ul>
<p class="src">src/do_wear.c cursed() · src/dogmove.c reluctantly · src/pray.c in_trouble() · src/read.c seffect_remove_curse() · src/potion.c H2Opotion_dip()</p>

<h2>Finding out what something is</h2>
<div class="table-wrap">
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
</div>
<ul>
<li><code>#name</code> labels an unknown type with your guess, such as "sells 150".</li>
<li><kbd>\</kbd> lists every type you have identified or named.</li>
<li>At death, answering yes to <span class="msg">Do you want your possessions identified?</span> shows what everything was.</li>
</ul>
<p class="src">include/objects.h #define SPELL( · src/engrave.c doengrave() · src/apply.c use_stone() · src/do.c dosinkring()</p>

<h2>Weight and carrying capacity</h2>
<ul>
<li>Your carrying capacity is 25 &times; (Strength + Constitution) + 50, up to 1,000.</li>
<li>While you levitate it is 1,000.</li>
<li>Each wounded leg lowers it by 100 unless you are flying.</li>
<li>Carrying more than your capacity makes you Burdened. Each further half of your capacity is one more step: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>A loadstone weighs 500. Every randomly generated loadstone is <span class="cursed">cursed</span>, and a <span class="cursed">cursed</span> loadstone cannot be dropped.</li>
</ul>
<h3>Speed lost</h3>
<p>Being Burdened takes a quarter of your speed, Stressed half, Strained three quarters and Overtaxed seven eighths.</p>
<p class="src">src/hack.c weight_cap() · src/hack.c calc_capacity() · src/allmain.c u_calc_moveamt() · src/do.c canletgo()</p>

<h2>Weights at a glance</h2>
<p>The full list is on <a href="#/items">All items</a>.</p>
<div class="table-wrap">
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
</div>
<p class="src">src/mkobj.c weight() · include/objects.h #define OBJECT( · include/monsters.h MON(NAM("newt")</p>

<h2>Things you meet early</h2>
<ul>
<li><strong>Pick-axe.</strong> Applying it and picking a direction digs that way. <kbd>&gt;</kbd> as the direction digs down.</li>
<li><strong>Food.</strong> See <a href="#/guide/survival/eating">Eating</a>.</li>
</ul>
<h3>Lamps</h3>
<ul>
<li>Of the randomly generated items called "lamp", 25% are magic lamps and the rest are oil lamps.</li>
<li>An oil lamp&rsquo;s base price is 10 and a magic lamp&rsquo;s is 50.</li>
<li>Rubbing a magic lamp wields it.</li>
<li>Each rub releases a djinni 33% of the time. The lamp then becomes an oil lamp.</li>
<li>The djinni grants a wish 80% of the time from a <span class="blessed">blessed</span> lamp, 20% from an uncursed lamp and 5% from a <span class="cursed">cursed</span> lamp.</li>
</ul>
<h3>Telling gray stones apart</h3>
<ul>
<li>Gray stones are luckstones, touchstones, flint and loadstones.</li>
<li>A kicked loadstone gives <span class="msg">Thump!</span> and does not move.</li>
<li>The others weigh 10 and slide when kicked.</li>
</ul>
<h3>Hawaiian shirt</h3>
<ul>
<li>A Hawaiian shirt is a shirt, worn under body armor and a cloak.</li>
</ul>
<h3>Stethoscope</h3>
<ul>
<li>Applied at a monster, it shows the monster&rsquo;s level, HP and AC.</li>
<li>Applied at a wall, it finds a secret door or corridor there.</li>
<li>The first use on each of your moves takes no time.</li>
<li>It does not show what a monster carries.</li>
</ul>
<h3>Unicorn horn</h3>
<ul>
<li>Applying one that is not cursed fixes a random number of these: sickness, blindness, hallucination, vomiting, confusion, stunning, deafness.</li>
<li>An uncursed horn fixes none of them 35% of the time and at most three.</li>
<li>A <span class="blessed">blessed</span> horn fixes up to seven.</li>
<li>A <span class="cursed">cursed</span> horn inflicts one of them.</li>
</ul>
<h3>Scroll of scare monster, when picked up</h3>
<ul>
<li>A <span class="cursed">cursed</span> scroll, or an uncursed one that was picked up before, turns to dust.</li>
<li>A <span class="blessed">blessed</span> scroll becomes uncursed.</li>
<li>A scroll that turns to dust in a shop goes on your bill.</li>
</ul>
<p class="src">src/apply.c dorub() · src/potion.c djinni_from_bottle() · src/apply.c use_stethoscope() · src/apply.c use_unicorn_horn() · src/pickup.c pickup_object()</p>

<h2>Bag of holding</h2>
<ul>
<li>The bag weighs 15.</li>
<li>Each time you open a <span class="cursed">cursed</span> bag of holding, each item inside has a 7.7% chance of vanishing.</li>
<li>A luckstone affects Luck only in your main inventory.</li>
<li>Taking an item out of a bag takes a turn.</li>
<li>Fire and cold destroy potions and scrolls in your main inventory. They do not reach inside a bag.</li>
<li>A leprechaun takes only gold in your main inventory.</li>
<li>A temple priest asks for a larger donation the more gold you carry. Gold in a bag does not count.</li>
</ul>
<h3>Weight of its contents</h3>
<p>An uncursed bag counts half the weight of its contents, a <span class="blessed">blessed</span> bag a quarter and a <span class="cursed">cursed</span> bag double.</p>
<h3>Explosion</h3>
<ul>
<li>The bag explodes when you put in a wand of cancellation, a bag of tricks or another bag of holding.</li>
<li>A container holding one of these sets it off too.</li>
<li>A wand of cancellation or bag of tricks with 0 charges does not.</li>
<li>The explosion destroys the bag and the item you put in, and deals 6d6 damage to you.</li>
<li>Each item that was inside has a 7.7% chance of vanishing. The rest scatter around you.</li>
</ul>
<p class="src">src/mkobj.c weight() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion()</p>

<h2>Theft by a nymph or monkey</h2>
<ul>
<li>A nymph or monkey steals one inventory entry at random.</li>
<li>Each worn piece of armor, ring or amulet counts five times and every other entry counts once.</li>
<li>A bag is one entry however much it holds.</li>
<li>A thief that takes the bag takes everything inside it.</li>
<li>A killed thief drops what it stole.</li>
<li>A nymph who can see a mirror applied at her takes the mirror and teleports away.</li>
</ul>
<p class="src">src/steal.c steal()</p>

<h2>Containers on the floor</h2>
<ul>
<li>Monsters do not open containers lying on the floor.</li>
<li>A monster that is neither mindless nor an animal can pick up an unlocked container and later take items out of it.</li>
<li>Monsters leave locked containers and <span class="cursed">cursed</span> bags of holding alone.</li>
<li>Monsters that collect objects (gnomes, dwarves, soldiers, nymphs and others) pick up weapons, armor, gems and food.</li>
<li>Dwarves and leprechauns pick up gold.</li>
<li>A key or lock pick applied while standing on a box or chest locks or unlocks it.</li>
<li>A credit card only unlocks.</li>
<li>An empty large box weighs 350 and an empty chest weighs 600.</li>
<li><a href="#/guide/special-levels/the-watch">The Watch</a> covers picking a door&rsquo;s lock in Minetown.</li>
</ul>
<p class="src">src/monmove.c mon_would_take_item() · src/muse.c searches_for_item() · src/lock.c pick_lock()</p>

<h2>Drinking unknown potions</h2>
<ul>
<li>An uncursed potion of blindness blinds you for 250&ndash;449 turns.</li>
<li>An uncursed potion of hallucination makes you hallucinate for 600&ndash;799 turns.</li>
<li>A unicorn horn can cure blindness and hallucination.</li>
<li>A potion of levitation makes you levitate. While levitating you cannot go down stairs.</li>
<li>An uncursed potion of confusion confuses you for 16&ndash;22 turns.</li>
</ul>
<h3>Potion of paralysis</h3>
<ul>
<li>A potion of paralysis freezes you for 25&ndash;34 turns (<span class="blessed">blessed</span> 13&ndash;22, <span class="cursed">cursed</span> 37&ndash;46).</li>
<li>Free action prevents it.</li>
</ul>
<h3>Potion of sleeping</h3>
<ul>
<li>A potion of sleeping puts you to sleep for the same number of turns as paralysis.</li>
<li>Sleep resistance or free action prevents it.</li>
</ul>
<h3>Potion of polymorph</h3>
<ul>
<li>A potion of polymorph turns you into a random monster for a while.</li>
<li>A form too big for your armor destroys your body armor and shirt. Your cloak falls off.</li>
<li>Other forms can make body armor, gloves, boots or a helmet fall off.</li>
</ul>
<h3>Potion of sickness</h3>
<ul>
<li>A potion of sickness lowers a random attribute by 3&ndash;6 and deals 1&ndash;10 damage (<span class="cursed">cursed</span> 6&ndash;15).</li>
<li>With poison resistance the attribute falls by 1 and the damage is 1&ndash;2.</li>
<li>A <span class="blessed">blessed</span> potion deals 1 damage.</li>
</ul>
<h3>Potion of acid</h3>
<ul>
<li>A potion of acid deals 1d8 damage (<span class="blessed">blessed</span> 1d4, <span class="cursed">cursed</span> 2d8).</li>
<li>Acid resistance prevents the damage.</li>
<li>Drinking it cures stoning.</li>
</ul>
<h3>Potion of booze</h3>
<ul>
<li>A potion of booze confuses you unless it is <span class="blessed">blessed</span>.</li>
<li>A <span class="cursed">cursed</span> one also knocks you out for 1&ndash;15 turns.</li>
</ul>
<h3>Smoky and milky potions</h3>
<ul>
<li>A potion that looks smoky has a 7.7% chance of releasing a djinni in place of its own effect.</li>
<li>Each djinni already created this game lowers the chance. It is 6.7% after one djinni and 5.9% after two.</li>
<li>The djinni grants a wish 80% of the time from a <span class="blessed">blessed</span> potion, 20% from an uncursed potion and 5% from a <span class="cursed">cursed</span> potion.</li>
<li>A potion that looks milky releases a ghost with the same chance, lowered by each ghost already created.</li>
</ul>
<p class="src">src/potion.c peffect_paralysis() · src/polyself.c break_armor() · src/potion.c peffect_sickness() · src/potion.c dodrink()</p>

<h2>Shops</h2>
<p><a href="#/identify/price">Price identification</a> has the prices and the calculator.</p>
<ul>
<li>When you pick up an item in a shop, the shopkeeper quotes its price.</li>
<li>When you drop your own item, the shopkeeper offers to buy it.</li>
<li>A shop buys only the kinds of item it sells. A general store buys anything.</li>
<li><kbd>p</kbd> pays your bill.</li>
<li>A curse does not change the price a shopkeeper pays for an item.</li>
<li>While you wear a dunce cap, or a shirt with no body armor or cloak over it, shopkeepers charge a third more and offer a third of the base price instead of half.</li>
<li><span class="msg">You hear someone cursing shoplifters.</span> or <span class="msg">You hear the chime of a cash register.</span> means a shop with its keeper is on this level. You hear these only while you are outside that shop.</li>
</ul>
<h3>How shopkeepers react</h3>
<ul>
<li>Reading, drinking or eating an unpaid item puts its price on your bill.</li>
<li>Using an unpaid tool or zapping an unpaid wand adds a usage fee.</li>
<li>A shopkeeper is a level 12 monster with speed 16 and two 4d4 weapon attacks.</li>
<li>A shop with a locked door has <span class="msg">Closed for inventory</span> written in the dust outside.</li>
<li>A shopkeeper blocks the door while you are invisible, riding, or carrying a pick-axe or dwarvish mattock.</li>
<li>Fire that burns goods in a shop, such as from a scroll of fire, puts them on your bill.</li>
<li>Items your pet carries out of the shop are free.</li>
</ul>
<h3>Leaving the shop with unpaid goods</h3>
<ul>
<li>An alarm sounds, the shopkeeper gets angry and the Keystone Kops arrive.</li>
<li>Teleporting out with unpaid goods counts as leaving without paying.</li>
</ul>
<h3>Breaking a shop door</h3>
<ul>
<li>The shopkeeper demands payment for the damage.</li>
<li>Refusing or being unable to pay angers the shopkeeper.</li>
<li>2% of the time the shopkeeper gets angry whether or not you pay.</li>
</ul>
<p class="src">src/shk.c get_cost() · src/shk.c set_cost() · src/shknam.c saleable() · src/shk.c sellobj() · src/shk.c u_left_shop() · src/shk.c shk_move() · src/shk.c pay_for_damage() · Stealing from shops#Using your pet · src/sounds.c dosounds()</p>

<h2 id="magic-marker">Magic marker</h2>
<ul>
<li>A magic marker is a tool with base price 50 and weight 2.</li>
<li>It turns blank scrolls and spellbooks into ones you choose.</li>
</ul>
<p class="src">Magic marker · include/objects.h TOOL("magic marker"</p>
<h3>Getting one</h3>
<ul>
<li>A randomly generated marker has 30&ndash;99 charges.</li>
<li>Every Wizard starts with one, as do 25% of Monks, 20% of Priests, 13.5% of Archeologists and about 4.4% of Tourists.</li>
<li>A starting marker has 19&ndash;22 charges.</li>
<li>Orcus Town has a magic marker or a magic lamp, with a 50% chance of each.</li>
</ul>
<p class="src">include/objects.h TOOL("magic marker" · src/mkobj.c case MAGIC_MARKER: · src/u_init.c Magicmarker[] · dat/orcus.lua magic marker</p>
<h3>Writing</h3>
<ol>
<li>Blank paper is an "unlabeled" scroll, or a scroll dipped into a fountain, a pool or an uncursed potion of water. Spellbooks blank the same way.</li>
<li>You apply the marker, pick the blank and type what to write, such as <code>enchant armor</code>.</li>
</ol>
<ul>
<li><strong>A type you have identified</strong> always succeeds if the marker has enough ink.</li>
<li><strong>A scroll label you have seen</strong>, such as <code>ZELGO MER</code>, always succeeds too.</li>
<li>Spellbooks cannot be written by their cover description.</li>
<li><strong>A spell you know</strong> can be written as a spellbook while more than a tenth of its memory remains. With less left, the chance is the one in the table&rsquo;s Wizard column.</li>
<li><strong>Anything else</strong> depends on Luck. Ink is spent on success and on failure. A failed scroll vanishes and a failed spellbook stays blank.</li>
</ul>
<div class="table-wrap">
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
</div>
<ul>
<li>At Luck &minus;2 or lower the chance is under 1%.</li>
<li>Writing an unidentified type by name does not identify it.</li>
<li>A novel and the Book of the Dead cannot be written.</li>
</ul>
<h4>Blind</h4>
<ul>
<li>You cannot write a spellbook.</li>
<li>A scroll succeeds 33% of the time at Luck 0, even for a known type.</li>
<li>A scroll that fails this way vanishes.</li>
</ul>
<p class="src">src/write.c dowrite() · src/rnd.c rnl() · src/trap.c water_damage() · src/spell.c known_spell()</p>
<h3>Blessed or cursed results</h3>
<ul>
<li>An uncursed marker gives a result that matches the blank.</li>
<li>A <span class="blessed">blessed</span> marker gives a <span class="blessed">blessed</span> result, or an uncursed one if the blank was <span class="cursed">cursed</span>.</li>
<li>A <span class="cursed">cursed</span> marker gives a <span class="cursed">cursed</span> result, or an uncursed one if the blank was <span class="blessed">blessed</span>.</li>
</ul>
<p class="src">src/write.c curseval = bcsign(pen)</p>
<h3>Ink</h3>
<ul>
<li>Each type's ink cost is in the "Marker ink" column on <a href="#/items/scroll">Scrolls</a> and <a href="#/items/spellbook">Spellbooks</a>.</li>
<li>Spellbooks cost 10 × level.</li>
<li>Writing uses a random number of charges, from half the cost up to 1 less than the cost.</li>
<li>A marker holding less than half the cost refuses with <span class="msg">Your marker is too dry to write that!</span></li>
</ul>
<h4>A marker that runs dry part-way</h4>
<p>The marker is left empty. A scroll is lost and a spellbook stays blank.</p>
<p class="src">src/write.c cost() · src/write.c dowrite()</p>
<h3>Other uses and limits</h3>
<ul>
<li>Engraving with a marker writes graffiti. It costs 1 charge per 2 letters.</li>
<li>A marker can be recharged only once, with a scroll of charging.</li>
<li>An uncursed scroll adds 10 to 20 charges. A new total of 50 or less becomes 50.</li>
<li>A <span class="blessed">blessed</span> scroll adds 15 to 30 charges. A new total of 50 or less becomes 50, and a new total from 51 to 75 becomes 75.</li>
<li>A <span class="cursed">cursed</span> scroll empties the marker and uses up its one recharge.</li>
</ul>
<p class="src">src/engrave.c engrave() · src/read.c recharge()</p>
</GuidePage>
