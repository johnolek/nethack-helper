/* NetHack helper: Items: the reference for each item class, chosen with
   the buttons at the top of the page (js/items.js draws the page). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("items/all", { title: "All items", route: "items/all", summary: "",
  html: String.raw`
<ul>
<li>Carrying capacity: 25 × (Strength + Constitution) + 50, maximum 1000.</li>
<li>Levitating: 1000.</li>
<li>Each wounded leg: 100 less, unless you are flying.</li>
<li>Pack heavier than your capacity: Burdened.</li>
<li>Each further half of your capacity is the next level: Stressed, Strained, Overtaxed, Overloaded.</li>
<li>Gold weighs 1 per 100 coins, rounded to the nearest whole number.</li>
</ul>
<p class="src">Encumbrance · src/hack.c weight_cap() · src/hack.c inv_weight() · src/hack.c calc_capacity()</p>
<div data-ui="all"></div>
` });

NH.addContent("items/weapon", { title: "Weapons", route: "items/weapon", summary: "",
  html: String.raw`
<h2>Every one</h2>
<div data-ui="items" data-cls="weapon" data-sort="skill"></div>
<p class="src">Weapon · include/objects.h #define WEAPON(</p>
` });

NH.addContent("items/armor", { title: "Armor", route: "items/armor", summary: "",
  html: String.raw`
<p class="lead">Shuffled helmets, gloves, cloaks and boots: <a href="#/identify/armor">Identify</a>.</p>
<h2>Armor basics</h2>
<ul>
<li><strong>AC</strong> (armor class)
<ul>
<li>10 without armor in your own form.</li>
<li>Each worn piece lowers it by its base AC plus its enchantment.</li>
<li>Erosion takes away up to the piece's base AC.</li>
<li>Lower AC: monsters' attacks miss more often.</li>
</ul></li>
<li><strong>MC</strong> (magic cancellation, 0 to 3)
<ul>
<li>The highest MC among the armor you wear.</li>
<li>Each point blocks a monster's special melee effect 3 times in 10.</li>
<li>Blocked effects include poison, level drain and teleportation.</li>
<li>The cloak of protection is the only armor with MC 3.</li>
<li>Extrinsic protection adds 1.</li>
<li>An amulet of guarding adds 2 instead.</li>
<li>Maximum 3.</li>
</ul></li>
<li>Layers:
<ul>
<li>A shirt cannot go on over body armor or a cloak.</li>
<li>Body armor cannot go on over a cloak.</li>
</ul></li>
<li><kbd>W</kbd> wears, <kbd>T</kbd> takes off, <kbd>A</kbd> takes off several things.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/uhitm.c mhitm_mgc_atk_negated() · src/do_wear.c canwearobj()</p>

<h2>All armor</h2>
<div data-ui="items" data-cls="armor" data-sort="slot"></div>
<p class="src">Armor · include/objects.h #define ARMOR(</p>
` });

NH.addContent("items/ring", { title: "Rings", route: "items/ring", summary: "",
  html: String.raw`
<p class="lead">Telling unknown rings apart, with the sink test: <a href="#/identify/ring">Identify</a>.</p>
<h2>Every ring</h2>
<div data-ui="items" data-cls="ring"></div>
<p class="src">Ring · include/objects.h #define RING(</p>
` });

NH.addContent("items/amulet", { title: "Amulets", route: "items/amulet", summary: "",
  html: String.raw`
<p class="lead">How each amulet shows itself when worn: <a href="#/identify/amulet">Identify</a>.</p>
<h2>Every amulet</h2>
<div data-ui="items" data-cls="amulet" data-sort="prob"></div>
<p class="src">Amulet · include/objects.h #define AMULET(</p>
` });

NH.addContent("items/tool", { title: "Tools", route: "items/tool", summary: "",
  html: String.raw`
<p class="lead">Telling lookalike tools apart: <a href="#/identify/tool">Identify</a>.</p>
<h2>Every tool</h2>
<div data-ui="items" data-cls="tool" data-sort="name"></div>
<p class="src">Tool · include/objects.h #define TOOL(</p>
` });

NH.addContent("items/food", { title: "Food", route: "items/food", summary: "",
  html: String.raw`
<p class="lead">Corpses are on each monster's page.</p>

<h2>Every one</h2>
<div data-ui="items" data-cls="food" data-sort="nutr" data-dir="desc"></div>
<p class="src">Food · include/objects.h #define FOOD(</p>
` });

NH.addContent("items/potion", { title: "Potions", route: "items/potion", summary: "",
  html: String.raw`
<p class="lead">Telling unknown potions apart: <a href="#/identify/potion">Identify</a>.</p>
<h2>Dilution and mixing</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into.</li>
<li>The thing you dip is the one that changes, except with a unicorn horn or an amethyst.</li>
<li><strong>Into holy water:</strong>
<ul>
<li>Cursed item: becomes uncursed.</li>
<li>Uncursed item: becomes blessed.</li>
</ul></li>
<li><strong>Into unholy water:</strong>
<ul>
<li>Blessed item: becomes uncursed.</li>
<li>Uncursed item: becomes cursed.</li>
</ul></li>
<li>Holy and unholy water change the whole dipped stack. One potion of water is used up when it changes.</li>
<li><strong>Into uncursed water:</strong>
<ul>
<li>Potion: becomes diluted.</li>
<li>Diluted potion: becomes uncursed water.</li>
<li>Potion of acid: destroyed.</li>
<li>Scrolls and spellbooks: go blank.</li>
<li>A fountain does the same. It may then cause a random fountain effect.</li>
</ul></li>
<li><strong>Potion into another potion:</strong>
<ul>
<li>The result is uncursed.</li>
<li>It is diluted unless it is water.</li>
<li>A dipped potion that is cursed or acid explodes instead.</li>
<li>Any other dipped potion explodes 1 in 10 (1 in 30 wearing an alchemy smock).</li>
<li>An explosion destroys the potions being mixed and hurts you.</li>
</ul></li>
<li>A large stack mixes only part of itself:
<ul>
<li>Diluted stack: 2.</li>
<li>Magical result: 3 to 8.</li>
<li>No recipe, either potion magical: 3 to 8.</li>
<li>Otherwise: 7 or more.</li>
</ul></li>
<li>Mixing recipes (either potion can be the one dipped):
  <ul>
  <li>healing + speed &rarr; extra healing</li>
  <li>healing + gain level or gain energy &rarr; extra healing</li>
  <li>extra healing + gain level or gain energy &rarr; full healing</li>
  <li>full healing + gain level or gain energy &rarr; gain ability</li>
  <li>healing, extra healing or full healing + sickness &rarr; fruit juice; + blindness, confusion or hallucination &rarr; water</li>
  <li>gain level or gain energy + confusion &rarr; booze (2 in 3) or enlightenment</li>
  <li>gain level or gain energy + fruit juice &rarr; see invisible; + booze &rarr; hallucination</li>
  <li>fruit juice + sickness &rarr; sickness; + speed or enlightenment &rarr; booze</li>
  <li>enlightenment + levitation &rarr; gain level (2 in 3)</li>
  <li>enlightenment + booze &rarr; confusion</li>
  </ul></li>
<li>Dipped into a stack, these change one potion of it:
<ul>
<li>Unicorn horn into sickness: fruit juice.</li>
<li>Unicorn horn into blindness, confusion or hallucination: water.</li>
<li>Amethyst into booze: fruit juice.</li>
</ul></li>
<li>Any other pair: 4 in 8 it evaporates, 2 in 8 sickness, 1 in 8 water, 1 in 8 a random potion.</li>
<li>A diluted potion in any other pair always becomes water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c H2Opotion_dip() · src/trap.c water_damage()</p>

<h2>Every potion</h2>
<div data-ui="items" data-cls="potion"></div>
<p class="src">Potion · include/objects.h #define POTION(</p>
` });

NH.addContent("items/scroll", { title: "Scrolls", route: "items/scroll", summary: "",
  html: String.raw`
<p class="lead">Telling unknown scrolls apart: <a href="#/identify/scroll">Identify</a>.</p>
<h2>Every scroll</h2>
<ul>
<li>"How common": share of randomly generated scrolls.</li>
<li>Marker ink: base cost to write one with a magic marker.</li>
<li>Charges used: random, from half the base cost up to one less than it.</li>
</ul>
<div data-ui="items" data-cls="scroll"></div>
<p class="src">Magic marker · src/write.c cost() · src/write.c dowrite() · include/objects.h #define SCROLL(</p>
` });

NH.addContent("items/spellbook", { title: "Spellbooks", route: "items/spellbook", summary: "",
  html: String.raw`
<p class="lead">Whether you can read an unknown book: <a href="#/identify/spellbook">Identify</a>.</p>
<h2>Learning and casting</h2>
<ul>
<li>Reading takes more turns the higher the book's level.</li>
<li>After an interruption, reading the same book again continues where you stopped.</li>
<li>Learning:
<ul>
<li>Blessed book: always learned.</li>
<li>Cursed book: always fails.</li>
<li>Uncursed book: fails when a d20 roll is higher than Intelligence + 4 + half your experience level − 2 × the book's level.</li>
<li>Wearing lenses adds 2.</li>
<li>A failed reading has a bad effect. The book then crumbles to dust 1 in 3.</li>
</ul></li>
<li>Learning a spell, or reading its book again, sets its memory to 20,000 turns.</li>
<li>With more than 2,000 turns left, the game asks before you reread.</li>
<li><kbd>Z</kbd> casts.</li>
<li>A spell costs 5 Pw per spell level.</li>
<li>The cast menu shows each spell's failure rate and memory left.</li>
<li>Failure rate:
<ul>
<li>Raised by metal body armor, a shield, and a metal helmet, gloves or boots.</li>
<li>A robe halves the body armor penalty.</li>
<li>Without metal body armor, a robe lowers the failure rate.</li>
<li>A wielded quarterstaff lowers it a little.</li>
</ul></li>
<li>Each successful cast adds the spell's level to the practice of its school.</li>
<li>Schools advance with <code>#enhance</code> like weapon skills.</li>
<li>A "plain" spellbook is always blank paper.</li>
<li>A "paperback" book is a novel. Reading it teaches no spell.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c percent_success() · src/spell.c spelleffects() · include/objects.h SPELL("blank paper"</p>

<h2>Every spellbook</h2>
<div data-ui="items" data-cls="spellbook" data-sort="level"></div>
<p class="src">Spell · include/objects.h #define SPELL(</p>
` });

NH.addContent("items/wand", { title: "Wands", route: "items/wand", summary: "",
  html: String.raw`
<p class="lead">The engrave test: <a href="#/identify/wand">Identify</a>.</p>
<h2>Using wands</h2>
<ul>
<li><kbd>z</kbd> zaps.</li>
<li>For wands that ask a direction, <kbd>.</kbd> aims at yourself, <kbd>&lt;</kbd> up and <kbd>&gt;</kbd> down.</li>
<li>Rays (fire, cold, sleep, death, lightning, magic missile):
<ul>
<li>Travel in a line and <strong>bounce off walls</strong>.</li>
<li>A ray fired at a nearby wall can come back through your square.</li>
<li>Digging does not bounce. It digs through walls and rock.</li>
</ul></li>
<li>Charges:
<ul>
<li>On an identified wand they show as <code>(0:5)</code>: times recharged, then charges left.</li>
<li>A wand at 0 charges still works 1 in 121.</li>
<li>That zap uses a last wrested charge. The wand then turns to dust.</li>
</ul></li>
<li>Monsters zap wands they carry:
<ul>
<li>At you: striking, sleep, fire, cold, lightning, magic missile, death, teleportation.</li>
<li>To escape: digging, teleportation, create monster.</li>
</ul></li>
<li>A wand of cancellation with charges left, put into a bag of holding, makes the bag explode.</li>
</ul>
<p class="src">src/zap.c zappable() · src/zap.c weffects() · src/muse.c find_offensive() · src/pickup.c mbag_explodes()</p>

<h2>Recharging</h2>
<ul>
<li>A scroll of charging (base 300, 16 ink to write) asks which item to charge.</li>
<li>New charge count:
<ul>
<li>Directional wands (fire, cold, digging, striking&hellip;) roll 4&ndash;8.</li>
<li>Non-directional wands (light, create monster&hellip;) roll 11&ndash;15.</li>
<li>Blessed charging: that roll.</li>
<li>Uncursed charging: a random number from 1 up to the roll.</li>
<li>A wand that already has at least that many charges gets 1 more instead.</li>
<li>Cursed charging: drains the wand to 0, unless the wand is blessed.</li>
</ul></li>
<li>Each attempt can make the wand explode. The chance depends on times recharged before (the first number in <code>(3:6)</code>): never 0%, once 0.3%, twice 2.3%, three times 7.9%, four 18.7%, five 36%, six 63%, seven always.</li>
<li>An exploding wand hurts you.</li>
<li>Wand of wishing:
<ul>
<li>Generated with 1 charge.</li>
<li>Charging sets it to 1 charge, or adds 1 if it still has charges.</li>
<li>Blessed and uncursed scrolls give the same result.</li>
<li>Recharged once already: explodes when charged again.</li>
</ul></li>
<li>Scroll of charging read while confused:
<ul>
<li>Adds to your Pw instead: 6d4 blessed, 4d4 uncursed.</li>
<li>If that takes you past your maximum, the maximum rises to match.</li>
<li>Otherwise your Pw is set to its maximum.</li>
<li>Cursed: drops your Pw to 0.</li>
</ul></li>
<li>A magic marker can be recharged once.</li>
</ul>
<p class="src">src/read.c recharge() · src/read.c seffect_charging() · src/read.c stripspe() · src/mkobj.c WAN_WISHING</p>

<h2>Every wand</h2>
<div data-ui="items" data-cls="wand"></div>
<p class="src">include/objects.h #define WAND(</p>
` });

NH.addContent("items/gem", { title: "Gems and stones", route: "items/gem", summary: "",
  html: String.raw`
<p class="lead">Telling gems from glass: <a href="#/identify/gem">Identify</a>.</p>
<h2>What gems are for</h2>
<ul>
<li>Throwing at a unicorn:
<ul>
<li>It catches a gem or piece of glass thrown by hand unless it is helpless.</li>
<li>A tame unicorn drops it again.</li>
<li>Any other unicorn becomes peaceful and teleports away.</li>
<li>A gem fired from a sling hits it like any other missile.</li>
</ul></li>
<li>Luck from a real gem a unicorn catches:
<ul>
<li>Unicorn of your alignment: +5 for an identified gem type, +2 for a type you have named, +1 otherwise.</li>
<li>Unicorn of another alignment: −3 to +3 for an identified type, −1 to +1 otherwise.</li>
<li>Glass gives no Luck.</li>
<li>A unicorn refuses glass you have identified as glass.</li>
</ul></li>
<li>Killing a unicorn of your own alignment costs 5 Luck.</li>
<li>Gems and stones are sling ammunition.</li>
<li>Score:
<ul>
<li>Escaping the dungeon or ascending adds the base price of each gem you carry.</li>
<li>Gems inside containers count.</li>
<li>Glass adds nothing.</li>
</ul></li>
<li>Selling:
<ul>
<li>Unidentified gem or piece of glass: 3 to 8 zorkmids each, depending on the gem type and the shopkeeper.</li>
<li>Identified gem: half its base price, the normal rate.</li>
</ul></li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/dothrow.c gem_accept() · src/mon.c xkilled() · include/objects.h #define GEM( · src/end.c get_valuables() · src/shk.c set_cost()</p>

<h2>Every one</h2>
<div data-ui="items" data-cls="gem" data-sort="cost"></div>
<p class="src">Gem · include/objects.h #define GEM(</p>
` });
