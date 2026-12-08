/* NetHack helper — Items: the reference for each item class, chosen with
   the buttons at the top of the page (js/items.js draws the page). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("items/all", { title: "All items", route: "items/all", summary: "",
  html: String.raw`
<p class="lead">Every object in the game with its weight and base price.</p>
<p>Your carrying capacity is 25 × (Strength + Constitution) + 50, to a maximum of 1000. Levitation raises it to 1000. Each wounded leg lowers it by 100 unless you are flying. You become Burdened when your pack weighs more than your capacity. Each further half of your capacity is the next level: Stressed, Strained, Overtaxed, Overloaded. Gold weighs 1 per 100 coins, rounded to the nearest whole number.</p>
<p class="src">Encumbrance · src/hack.c weight_cap() · src/hack.c inv_weight() · src/hack.c calc_capacity()</p>
<div data-ui="all"></div>
` });

NH.addContent("items/weapon", { title: "Weapons", route: "items/weapon", summary: "",
  html: String.raw`
<p class="lead">Every weapon: damage against small and large monsters, to-hit bonus, skill and weight.</p>

<h2>Every one</h2>
<div data-ui="items" data-cls="weapon" data-sort="skill"></div>
<p class="src">Weapon · include/objects.h #define WEAPON(</p>
` });

NH.addContent("items/armor", { title: "Armor", route: "items/armor", summary: "",
  html: String.raw`
<p class="lead">Every piece of armor, with AC, MC and weight. The shuffled helmets, gloves, cloaks and boots are under <a href="#/identify/armor">Identify</a>.</p>
<h2>Armor basics</h2>
<ul>
<li><strong>AC</strong> (armor class) is 10 without armor in your own form. Each worn piece lowers it by its base AC plus its enchantment. Erosion takes away up to the piece's base AC. A lower AC makes monsters' attacks miss more often.</li>
<li><strong>MC</strong> (magic cancellation, 0 to 3) is the highest MC among the armor you wear. Each point of MC blocks a monster's special melee effect 3 times in 10. Poison, level drain and teleportation are among the effects it blocks. The cloak of protection is the only armor with MC 3. Extrinsic protection adds 1 to MC. An amulet of guarding adds 2 instead. MC never goes above 3.</li>
<li>Armor goes on in layers. A shirt cannot go on over body armor or a cloak. Body armor cannot go on over a cloak.</li>
<li><kbd>W</kbd> wears, <kbd>T</kbd> takes off, <kbd>A</kbd> takes off several things.</li>
</ul>
<p class="src">src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/uhitm.c mhitm_mgc_atk_negated() · src/do_wear.c canwearobj()</p>

<h2>All armor</h2>
<div data-ui="items" data-cls="armor" data-sort="slot"></div>
<p class="src">Armor · include/objects.h #define ARMOR(</p>
` });

NH.addContent("items/ring", { title: "Rings", route: "items/ring", summary: "",
  html: String.raw`
<p class="lead">Every ring. How to tell unknown ones apart, including the sink test, is under <a href="#/identify/ring">Identify</a>.</p>
<h2>Every ring</h2>
<div data-ui="items" data-cls="ring"></div>
<p class="src">Ring · include/objects.h #define RING(</p>
` });

NH.addContent("items/amulet", { title: "Amulets", route: "items/amulet", summary: "",
  html: String.raw`
<p class="lead">Every amulet. How each one shows itself when worn is under <a href="#/identify/amulet">Identify</a>.</p>
<h2>Every amulet</h2>
<div data-ui="items" data-cls="amulet" data-sort="prob"></div>
<p class="src">Amulet · include/objects.h #define AMULET(</p>
` });

NH.addContent("items/tool", { title: "Tools", route: "items/tool", summary: "",
  html: String.raw`
<p class="lead">Every tool. Lookalike tools and how to tell them apart are under <a href="#/identify/tool">Identify</a>.</p>
<h2>Every tool</h2>
<div data-ui="items" data-cls="tool" data-sort="name"></div>
<p class="src">Tool · include/objects.h #define TOOL(</p>
` });

NH.addContent("items/food", { title: "Food", route: "items/food", summary: "",
  html: String.raw`
<p class="lead">Every kind of food: nutrition, how long it takes to eat, and nutrition per unit of weight. Corpses are on each monster's page.</p>

<h2>Every one</h2>
<div data-ui="items" data-cls="food" data-sort="nutr" data-dir="desc"></div>
<p class="src">Food · include/objects.h #define FOOD(</p>
` });

NH.addContent("items/potion", { title: "Potions", route: "items/potion", summary: "",
  html: String.raw`
<p class="lead">Every potion, and what dipping and mixing does. How to tell unknown ones apart is under <a href="#/identify/potion">Identify</a>.</p>
<h2>Dilution and mixing</h2>
<ul>
<li><code>#dip</code> asks what to dip, then what to dip it into. Except with a unicorn horn or an amethyst, the thing you dip is the one that changes.</li>
<li><strong>Into holy water:</strong> a cursed item becomes uncursed. An uncursed item becomes blessed. <strong>Into unholy water:</strong> a blessed item becomes uncursed. An uncursed item becomes cursed. The whole dipped stack changes. One potion of water is used up when it does.</li>
<li><strong>Into uncursed water:</strong> a potion becomes diluted. A diluted potion becomes uncursed water. Potion of acid is destroyed. Scrolls and spellbooks go blank. Dipping into a fountain does the same. It may then cause a random fountain effect.</li>
<li><strong>Potion into another potion:</strong> the result is uncursed. It is diluted unless it is water. The dipped potion explodes instead if it is cursed or acid, and otherwise 1 time in 10 (1 in 30 wearing an alchemy smock). An explosion destroys the potions being mixed. It also hurts you.</li>
<li>A large stack mixes only part of itself. A diluted stack mixes 2. If the result is magical, it mixes 3 to 8. With no recipe, it also mixes 3 to 8 when either potion is magical. Otherwise it mixes 7 or more.</li>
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
<li>A unicorn horn dipped into a stack of sickness turns one of those potions into fruit juice. Dipped into blindness, confusion or hallucination, it turns one into water. An amethyst dipped into booze turns one into fruit juice.</li>
<li>Any other pair: 4 in 8 it evaporates, 2 in 8 sickness, 1 in 8 water, 1 in 8 a random potion. A diluted potion in any other pair always becomes water.</li>
</ul>
<p class="src">src/potion.c potion_dip() · src/potion.c mixtype() · src/potion.c H2Opotion_dip() · src/trap.c water_damage()</p>

<h2>Every potion</h2>
<div data-ui="items" data-cls="potion"></div>
<p class="src">Potion · include/objects.h #define POTION(</p>
` });

NH.addContent("items/scroll", { title: "Scrolls", route: "items/scroll", summary: "",
  html: String.raw`
<p class="lead">Every scroll, how common it is, and what it costs to write with a magic marker. How to tell unknown ones apart is under <a href="#/identify/scroll">Identify</a>.</p>
<h2>Every scroll</h2>
<p>"How common" is the share of randomly generated scrolls. Marker ink is the base cost to write one with a magic marker. The charges actually used are random, from half the base cost up to one less than it.</p>
<div data-ui="items" data-cls="scroll"></div>
<p class="src">Magic marker · src/write.c cost() · src/write.c dowrite() · include/objects.h #define SCROLL(</p>
` });

NH.addContent("items/spellbook", { title: "Spellbooks", route: "items/spellbook", summary: "",
  html: String.raw`
<p class="lead">Every spellbook, and how learning and casting work. Whether you can read an unknown book is under <a href="#/identify/spellbook">Identify</a>.</p>
<h2>Learning and casting</h2>
<ul>
<li>Reading takes a number of turns that grows with the book's level. If you are interrupted, reading the same book again continues where you stopped.</li>
<li>A blessed book is always learned. A cursed book always fails. An uncursed book fails when a d20 roll is higher than Intelligence + 4 + half your experience level − 2 × the book's level. Wearing lenses adds 2. A failed reading has a bad effect. The book then crumbles to dust 1 time in 3.</li>
<li>Learning a spell, or reading its book again, sets its memory to 20,000 turns. When more than 2,000 turns remain, the game asks before you reread.</li>
<li><kbd>Z</kbd> casts. A spell costs 5 Pw per spell level. The menu shows each spell's failure rate and how much memory is left.</li>
<li>Failure rate goes up with metal body armor, a shield, and a metal helmet, gloves or boots. A robe halves the body armor penalty. Without metal body armor, a robe lowers the failure rate. A wielded quarterstaff lowers it a little.</li>
<li>Each successful cast adds the spell's level to the practice of its school. Schools advance with <code>#enhance</code> like weapon skills.</li>
<li>A "plain" spellbook is always blank paper. A "paperback" book is a novel. Reading it teaches no spell.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c percent_success() · src/spell.c spelleffects() · include/objects.h SPELL("blank paper"</p>

<h2>Every spellbook</h2>
<div data-ui="items" data-cls="spellbook" data-sort="level"></div>
<p class="src">Spell · include/objects.h #define SPELL(</p>
` });

NH.addContent("items/wand", { title: "Wands", route: "items/wand", summary: "",
  html: String.raw`
<p class="lead">Every wand, how zapping works, and recharging. The engrave test is under <a href="#/identify/wand">Identify</a>.</p>
<h2>Using wands</h2>
<ul>
<li><kbd>z</kbd> zaps. For wands that ask a direction, <kbd>.</kbd> aims at yourself, <kbd>&lt;</kbd> up and <kbd>&gt;</kbd> down.</li>
<li>Rays (fire, cold, sleep, death, lightning, magic missile) travel in a line and <strong>bounce off walls</strong>. A ray fired at a nearby wall can come back through your square. Digging is not a ray of this kind. It digs through walls and rock instead.</li>
<li>Once the wand itself is identified, its charges show as <code>(0:5)</code>: times recharged, then charges left. A wand at 0 charges still works 1 time in 121. That zap uses a last wrested charge. The wand then turns to dust.</li>
<li>Monsters zap wands they carry. They aim striking, sleep, fire, cold, lightning, magic missile, death and teleportation at you. They use digging, teleportation and create monster to escape.</li>
<li>A wand of cancellation with charges left, put into a bag of holding, makes the bag explode.</li>
</ul>
<p class="src">src/zap.c zappable() · src/zap.c weffects() · src/muse.c find_offensive() · src/pickup.c mbag_explodes()</p>

<h2>Recharging</h2>
<ul>
<li>A scroll of charging (base 300, 16 ink to write) asks which item to charge.</li>
<li>New charge count: directional wands (fire, cold, digging, striking&hellip;) roll 4&ndash;8. Non-directional ones (light, create monster&hellip;) roll 11&ndash;15. Blessed charging uses that roll. Uncursed charging uses a random number from 1 up to it. If the wand already has at least that many charges, it gets 1 more instead.</li>
<li>Cursed charging drains the wand to 0, unless the wand is blessed.</li>
<li>Each attempt can make the wand explode, depending on how often it was recharged before (the first number in <code>(3:6)</code>): never 0%, once 0.3%, twice 2.3%, three times 7.9%, four 18.7%, five 36%, six 63%, seven always. An exploding wand hurts you.</li>
<li>A wand of wishing is generated with 1 charge. Charging it sets it to 1 charge, or adds 1 if it still has charges. Blessed and uncursed scrolls give the same result. A wand of wishing that has been recharged once explodes when charged again.</li>
<li>Read while confused, charging adds to your Pw instead: 6d4 blessed, 4d4 uncursed. If that takes you past your maximum, the maximum rises to match. Otherwise your Pw is set to its maximum. A cursed scroll read while confused drops your Pw to 0.</li>
<li>A magic marker can be recharged once.</li>
</ul>
<p class="src">src/read.c recharge() · src/read.c seffect_charging() · src/read.c stripspe() · src/mkobj.c WAN_WISHING</p>

<h2>Every wand</h2>
<div data-ui="items" data-cls="wand"></div>
<p class="src">include/objects.h #define WAND(</p>
` });

NH.addContent("items/gem", { title: "Gems and stones", route: "items/gem", summary: "",
  html: String.raw`
<p class="lead">Every gem and stone. Telling gems from glass is under <a href="#/identify/gem">Identify</a>.</p>
<h2>What gems are for</h2>
<ul>
<li>A unicorn catches a gem or piece of glass thrown by hand unless it is helpless. A tame unicorn drops it again. Any other unicorn becomes peaceful and teleports away. A gem fired from a sling hits it like any other missile.</li>
<li>A real gem caught by a unicorn of your alignment gives +5 Luck if you have identified that gem type, +2 if you have named the type, and +1 otherwise. A unicorn of another alignment changes your Luck by −3 to +3 for an identified type, or by −1 to +1 otherwise. Glass gives no Luck. A unicorn refuses glass you have identified as glass.</li>
<li>Killing a unicorn of your own alignment costs 5 Luck.</li>
<li>Gems and stones are sling ammunition.</li>
<li>Escaping the dungeon or ascending adds the base price of each gem you carry to your score. Gems inside containers count. Glass adds nothing.</li>
<li>A shopkeeper pays 3 to 8 zorkmids each for a gem or piece of glass you have not identified. The amount depends on the gem type and the shopkeeper. An identified gem sells at the normal rate of half its base price.</li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/dothrow.c gem_accept() · src/mon.c xkilled() · include/objects.h #define GEM( · src/end.c get_valuables() · src/shk.c set_cost()</p>

<h2>Every one</h2>
<div data-ui="items" data-cls="gem" data-sort="cost"></div>
<p class="src">Gem · include/objects.h #define GEM(</p>
` });
