/* NetHack helper: Identify: one section per item class, chosen with the
   buttons at the top of the page (js/items.js draws the page). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("identify/price", { title: "Identify by price", route: "identify/price", summary: "",
  html: String.raw`
<p class="lead">Every item type has a fixed base price. A shop quote is the base price after fixed adjustments.</p>

<div data-ui="calc"></div>

<h2>How to get a price</h2>
<ul>
<li><strong>Buy price:</strong>
<ul>
<li>Stand on an item in a shop and look with <kbd>:</kbd>. It is listed with "(for sale, N zorkmids)".</li>
<li>Picking it up gives a quote and puts it on your bill.</li>
<li>Dropping it takes it off the bill.</li>
</ul></li>
<li><strong>Sell offer:</strong>
<ul>
<li>Drop your own item on a shop square. The shopkeeper makes an offer.</li>
<li>No offer on the square just inside the door, where the shopkeeper stands.</li>
<li><kbd>n</kbd> keeps the item.</li>
</ul></li>
<li>A shopkeeper buys only the kinds of item the shop sells.</li>
<li>A general store buys anything.</li>
<li>Quotes and offers cover the whole stack. Enter the stack size in the calculator, or divide by it.</li>
<li>Blessed, uncursed and cursed copies cost the same.</li>
<li>Water is the one exception.</li>
</ul>
<p class="src">src/objnam.c "for sale" · src/shk.c costly_spot() · src/shknam.c saleable() · src/shk.c getprice()</p>

<h2>How the price is worked out</h2>
<h3>When you buy</h3>
<ul>
<li>Start with the base price.</li>
<li>Base price 0 starts at 5.</li>
<li><strong>Unidentified surcharge:</strong>
<ul>
<li>A third more for an item of an unidentified type whose object number is a multiple of 4.</li>
<li>One item in four.</li>
<li>The number is fixed when the item is created. The same item always gets the same price.</li>
</ul></li>
<li><strong>Tourist surcharge:</strong> a third more for any of these. Only one counts.
<ul>
<li>Wearing a dunce cap.</li>
<li>Tourist below experience level 15.</li>
<li>Wearing a shirt with no body armor or cloak over it.</li>
</ul></li>
<li><strong>Charisma:</strong> see the table below.</li>
<li>The adjustments multiply together.</li>
<li>The result is rounded to the nearest whole number once, at the end.</li>
<li>One surcharge: bases 20, 50, 80 and 200 come to 27, 67, 107 and 267.</li>
</ul>
<table>
<thead><tr><th>Charisma</th><th>Price change</th></tr></thead>
<tbody>
<tr><td>5 or less</td><td>double</td></tr>
<tr><td>6–7</td><td>+50%</td></tr>
<tr><td>8–10</td><td>+33%</td></tr>
<tr><td>11–15</td><td>none</td></tr>
<tr><td>16–17</td><td>−25%</td></tr>
<tr><td>18</td><td>−33%</td></tr>
<tr><td>19 or more</td><td>half</td></tr>
</tbody>
</table>
<p class="src">src/shk.c get_cost() · src/shk.c oid_price_adjustment()</p>
<h3>When you sell</h3>
<ul>
<li>The offer is <strong>half</strong> the base price.</li>
<li>A dunce cap or the tourist condition above: a third.</li>
<li>Charisma does not change it.</li>
<li>Low offers for items of an unidentified type:
<ul>
<li>A shopkeeper whose monster number is a multiple of 4 pays a quarter less.</li>
<li>One shopkeeper in four.</li>
<li>The offer is <strong>three eighths</strong> of base: 38 for a base-100 item.</li>
<li>The number belongs to the shopkeeper. Dropping the item again gives the same offer.</li>
<li>A different shopkeeper may give the other offer.</li>
</ul></li>
<li>Shopkeeper has less gold than the offer: you are offered all their gold, with the word "only".</li>
<li>Shopkeeper has no gold: 90% of the price as store credit.</li>
</ul>
<p class="src">src/shk.c set_cost() · src/shk.c sellobj()</p>

<h2>Special cases</h2>
<ul>
<li><strong>Weapons and armor</strong> cost 10 more per point of positive enchantment.
<ul>
<li>Armor priced 10 or 20 above normal fits a +1 or +2 piece.</li>
</ul></li>
<li><strong>Uncursed water</strong> has base price 0.
<ul>
<li>A shopkeeper charges 5 before the adjustments above.</li>
<li>Shopkeepers will not buy it.</li>
<li>Holy and unholy water are base 100.</li>
</ul></li>
<li><strong>A wand at −1 charges</strong> (cancelled, or after its last charge was wrested) has base price 0. It is priced as uncursed water is.</li>
<li><strong>Food</strong> price by hunger status:
<ul>
<li>Hungry: twice as much.</li>
<li>Weak: three times.</li>
<li>Fainting: four times.</li>
</ul></li>
<li>Partly eaten food has base price 0.</li>
<li><strong>Gems</strong>: see <a href="#/identify/gem">Gems</a>.
<ul>
<li>Unidentified worthless glass is priced as one of two valuable gems of the same color, picked once per game.</li>
<li>Shopkeepers offer 3 to 8 zorkmids for any unidentified gem.</li>
</ul></li>
<li><strong>Artifacts</strong> cost four times their artifact price.</li>
<li>An angry shopkeeper adds another third, rounded up.</li>
</ul>
<p class="src">src/shk.c getprice() · src/shk.c get_cost() · src/shk.c set_cost()</p>
` });

NH.addContent("identify/discoveries", { title: "Identify: Discoveries", route: "identify/discoveries", summary: "",
  html: String.raw`
<p class="lead">The discoveries list (<kbd>\</kbd>) names every item type you have seen, with the prices shopkeepers have quoted for it.</p>

<div data-ui="discoveries"></div>

<h2>What the list holds</h2>
<ul>
<li>A line with no item name is a type you have seen and not identified: "potion (brown)", "opera cloak", "black gem".</li>
<li><code>{buy 100-133 sell 50}</code> is the lowest and highest price seen for one item of that type.</li>
<li>The game adds a price when you look at an item for sale, pick one up, or are made an offer for one.</li>
<li>A shopkeeper with too little gold offers less than the usual sell price. One with no gold offers nine tenths of it as credit.</li>
<li>The price for a bag or box you are selling includes what is inside it.</li>
</ul>

<h2>How a line is narrowed</h2>
<ul>
<li>A type the list shows as identified is ruled out for every other line.</li>
<li>Each price has to fit the type at the Charisma chosen above. Armor is also tried at +1 to +3.</li>
<li>A line with one answer left rules that answer out for the others.</li>
<li>Sell prices say nothing about a gem. See <a href="#/identify/gem">Gems</a>.</li>
<li>Good, neutral and bad say what using the item does to you while you do not know what it is, if it is uncursed. An item that is not magical is neutral.</li>
<li>A line with no price is left out. So is a look that only one item has, such as "crude dagger".</li>
</ul>
<p class="src">src/o_init.c dodiscovered() · src/shk.c record_price_quote() · src/shk.c append_price_quote() · src/shk.c sellobj() · src/objnam.c doname_base()</p>
` });

NH.addContent("identify/scroll", { title: "Identify: Scrolls", route: "identify/scroll", summary: "",
  html: String.raw`
<p class="lead">Scroll labels such as ZELGO MER are shuffled every game.</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="scroll"></div>
<p class="src">include/objects.h SCROLL("enchant armor" · src/o_init.c obj_shuffle_range()</p>

<h2>Read-testing</h2>
<ul>
<li><strong>Base 20:</strong> identify.</li>
<li><strong>Base 50:</strong> light.</li>
<li><strong>Base 60:</strong> enchant weapon.
<ul>
<li>Adds +1 to the wielded weapon.</li>
<li>Weapon above +5: it evaporates 2 times in 3.</li>
<li>Cursed: takes 1 away.</li>
</ul></li>
<li><strong>Base 80:</strong> enchant armor and remove curse.
<ul>
<li>Enchant armor picks one worn piece: the cloak, else the body armor, else the shirt.</li>
<li>A worn helmet, pair of gloves, pair of boots and shield then each take over the pick 1 time in 4, checked in that order.</li>
<li>Cursed enchant armor lowers that piece's enchantment.</li>
</ul></li>
<li><strong>Base 100:</strong> confuse monster, destroy armor, fire, food detection, gold detection, magic mapping, scare monster and teleportation.
<ul>
<li>Destroy armor erodes random worn pieces 1 to 4 times.</li>
<li>A fully eroded piece is destroyed.</li>
<li>Blessed destroy armor, two or more pieces worn: asks which piece to destroy.</li>
<li>Cursed destroy armor destroys the piece enchant armor would pick.</li>
<li>If that piece is cursed too, it loses 1 point of enchantment instead and you are stunned.</li>
<li>Scare monster makes nearby monsters flee.</li>
<li>Teleportation, cursed or read while confused: sends you to another level.</li>
</ul></li>
<li><strong>Base 200:</strong> amnesia, create monster, earth and taming.
<ul>
<li>Amnesia forgets none to all of your known spells.</li>
<li>It takes back 1 to 5 weapon skill advances.</li>
<li>Blessed amnesia keeps your spells and takes back 1 to 3 advances.</li>
<li>Amnesia does not touch your map.</li>
</ul></li>
<li><strong>Base 300:</strong> charging, genocide, punishment and stinking cloud.
<ul>
<li>Punishment chains a heavy iron ball to you.</li>
</ul></li>
<li>Most scrolls do something different when read while confused.</li>
</ul>
<p class="src">src/wield.c chwepon() · src/do_wear.c some_armor() · src/read.c seffect_destroy_armor() · src/read.c forget()</p>

<h2>Other ways to tell</h2>
<ul>
<li>Dropped on an altar: amber flash for blessed, black flash for cursed.</li>
<li>Scare monster, when picked up:
<ul>
<li>Cursed: turns to dust.</li>
<li>Uncursed, picked up before: turns to dust.</li>
<li>Blessed: becomes uncursed.</li>
</ul></li>
<li>Scare monster on the floor keeps most monsters off its square.</li>
<li>"unlabeled" is always blank paper.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/pickup.c pickup_object() · src/monmove.c onscary() · include/objects.h SCROLL("blank paper"</p>
` });

NH.addContent("identify/potion", { title: "Identify: Potions", route: "identify/potion", summary: "",
  html: String.raw`
<p class="lead">Potion colors are shuffled every game. Water is always "clear".</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="potion"></div>
<p class="src">include/objects.h POTION("gain ability" · src/o_init.c obj_shuffle_range()</p>

<h2>Drinking an unknown potion</h2>
<ul>
<li>Times are for uncursed potions.</li>
<li>Sleeping and paralysis: blessed takes 12 turns off, cursed adds 12.</li>
</ul>
<table>
<thead><tr><th>Base</th><th>Potions</th><th>What drinking does</th></tr></thead>
<tbody>
<tr><td class="num">20</td><td>healing</td><td>Restores HP.</td></tr>
<tr><td class="num">50</td><td>booze, fruit juice, see invisible, sickness</td><td>Fruit juice and see invisible: <span class="msg">This tastes like</span> your fruit. Booze: confusion unless blessed. Sickness: 3 to 6 points off a random attribute and 1 to 10 HP. With poison resistance: 1 point and 1 or 2 HP.</td></tr>
<tr><td class="num">100</td><td>confusion, extra healing, hallucination, restore ability, sleeping</td><td>Confusion: 16 to 22 turns. Hallucination: 600 to 799 turns. Sleeping: asleep 25 to 34 turns. Sleep resistance or free action prevents it.</td></tr>
<tr><td class="num">150</td><td>blindness, gain energy, invisibility, monster detection, object detection</td><td>Blindness: 250 to 449 turns.</td></tr>
<tr><td class="num">200</td><td>enlightenment, full healing, levitation, polymorph, speed</td><td>Levitation: 10 to 149 turns. You cannot come down before it ends. Cursed levitation bumps your head on the ceiling. Polymorph: you become a random monster. A form too big or too small for your armor breaks it or makes it fall off.</td></tr>
<tr><td class="num">250</td><td>acid, oil</td><td>Acid: 1d8 damage unless you resist acid. Cures stoning. Unlit oil: nothing.</td></tr>
<tr><td class="num">300</td><td>gain ability, gain level, paralysis</td><td>Paralysis: frozen 25 to 34 turns unless you have free action. Cursed gain level: up through the ceiling to the level above.</td></tr>
</tbody>
</table>
<p class="src">src/potion.c peffect_sickness() · src/potion.c peffect_sleeping() · src/potion.c peffect_levitation() · src/polyself.c break_armor()</p>

<h2>Other ways to tell</h2>
<ul>
<li><strong>Altar:</strong> amber flash for a blessed potion, black flash for a cursed one.</li>
<li><strong>Clear potions</strong> are water.
<ul>
<li>Blessed: holy water.</li>
<li>Cursed: unholy water.</li>
</ul></li>
<li><strong>Dipping into uncursed water</strong> dilutes a potion.
<ul>
<li>Dipping a diluted potion turns it into uncursed water.</li>
<li>A potion of acid is destroyed.</li>
</ul></li>
<li><strong>Holy water:</strong>
<ul>
<li>A successful prayer on an altar of your own alignment turns the potions of water on that altar into holy water.</li>
<li>Dipping a cursed item into holy water uncurses it.</li>
<li>Dipping an uncursed item blesses it.</li>
</ul></li>
<li><strong>Oil:</strong>
<ul>
<li>Applying an unknown potion lights it if it is oil.</li>
<li>Any other potion: <span class="msg">Sorry, I don't know how to use that.</span></li>
</ul></li>
<li><strong>Monsters:</strong>
<ul>
<li>Healing, extra healing, full healing, polymorph and gain level are identified when you see a monster drink one.</li>
<li>Cursed gain level: the game only asks you to name the potion.</li>
<li>Invisibility is identified when you see the monster turn invisible.</li>
<li>Speed is identified when you see the monster speed up.</li>
</ul></li>
</ul>
<p class="src">src/do.c doaltarobj() · src/potion.c H2Opotion_dip() · src/pray.c water_prayer() · src/apply.c apply_ok() · src/muse.c use_defensive() · src/muse.c use_misc()</p>
` });

NH.addContent("identify/ring", { title: "Identify: Rings", route: "identify/ring", summary: "",
  html: String.raw`
<p class="lead">Ring materials are shuffled every game.</p>
<ul>
<li>All 28 rings are equally likely when a random ring is made.</li>
<li>A cursed ring cannot be taken off.</li>
</ul>

<h2>Before you put one on</h2>
<ul>
<li><strong>Curses:</strong>
<ul>
<li>Dropped on an altar, a cursed ring gives a black flash.</li>
<li>Hunger, aggravate monster, teleportation and polymorph: generated cursed 9 times in 10.</li>
<li>Other rings without a +/− number: cursed 1 time in 10.</li>
<li>Ring with a negative number: cursed at least 4 times in 5.</li>
<li>A pet moving onto a square that holds a cursed object: <span class="msg">Your kitten steps reluctantly onto</span> followed by the top item there.</li>
</ul></li>
<li>Six rings have a +/− number: adornment, gain constitution, gain strength, increase accuracy, increase damage and protection.</li>
<li>A negative number works against you.</li>
<li><strong>Fountain:</strong> <code>#dip</code>ping a ring into a fountain rolls these.
<ul>
<li>4 times in 30: a cursed ring is uncursed. While you can see: <span class="msg">The water glows for a moment.</span></li>
<li>On the same rolls, a ring that is not cursed: <span class="msg">A feeling of loss comes over you.</span></li>
<li>1 time in 30: a ring that is not cursed becomes cursed, with no message.</li>
<li>1 time in 30 each: a water demon, a water nymph, water moccasins.</li>
<li>A dip that rusts an iron ring skips these rolls half the time.</li>
<li>After the rolls the fountain dries up 1 time in 3.</li>
</ul></li>
</ul>
<p class="src">src/do.c doaltarobj() · src/mkobj.c mksobj_init() · src/dogmove.c dog_move() · src/do_wear.c select_off() · src/fountain.c dipfountain()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="ring"></div>
<p class="src">include/objects.h RING("adornment"</p>

<h2>Clues without a shop</h2>
<ul>
<li>Ring messages when its number changes. Only the six numbered rings give them.
<ul>
<li><span class="msg">Your ring spins clockwise for a moment.</span> The number went up.</li>
<li><span class="msg">counterclockwise</span> The number went down.</li>
<li>Scroll of charging: adds 1 (uncursed), 1 to 3 (blessed) or −1 to −2 (cursed).</li>
<li>The ring explodes instead when its number is above a random roll of 0 to 6, or is −5 or lower.</li>
</ul></li>
<li><strong>Shock damage</strong>, such as a lightning bolt or an electric attack, can reach the rings you carry.
<ul>
<li>Numbered ring: charged as if by an uncursed scroll 2 times in 3.</li>
<li>Otherwise the ring turns to dust 1 time in 3.</li>
<li>A ring of shock resistance is never affected.</li>
<li>A worn ring under gloves that are not metal is never affected.</li>
<li>Wearing or wielding an item that gives shock resistance protects your inventory 99 times in 100.</li>
</ul></li>
<li>Nutrition:
<ul>
<li>Each worn ring uses 1 every 20 turns on average.</li>
<li>A +0 numbered ring uses none, except a +0 ring of protection that is your only protection.</li>
<li>Hunger, regeneration and conflict use 1 more every 2 turns on average.</li>
</ul></li>
</ul>
<p class="src">src/read.c recharge() · src/zap.c maybe_destroy_item() · src/zap.c u_adtyp_resistance_obj() · src/eat.c gethungry()</p>

<h2>The sink test</h2>
<ul>
<li>Stand on a sink (<span class="g c-gray">#</span> in a room) and drop the ring.</li>
<li>Most ring types give their own message, listed below.</li>
<li>While blind you see only some of them.</li>
<li>The game then offers to name the ring type.</li>
<li>Searching and slow digestion always come back.</li>
<li>Any other ring comes back 1 time in 20.</li>
<li>A ring that does not come back is buried under the sink 1 time in 5. Otherwise it is gone.</li>
</ul>
<div data-ui="sink"></div>
<p class="src">src/do.c dosinkring()</p>
` });

NH.addContent("identify/wand", { title: "Identify: Wands", route: "identify/wand", summary: "",
  html: String.raw`
<p class="lead">Wand materials are shuffled every game. Engraving with an unknown wand uses one charge.</p>

<h2>The engrave test</h2>
<ol>
<li>Write in the dust: <kbd>E</kbd>, then <kbd>-</kbd> for your fingers, and write <code>x</code>.
<ul>
<li>Four wands only show themselves by changing an existing engraving.</li>
</ul></li>
<li><kbd>E</kbd> again and choose the wand.
<ul>
<li>After the message, cancel or finish the engraving.</li>
</ul></li>
</ol>
<ul>
<li>Squares where the test fails. No charge is used.
<ul>
<li>Fountain, water or lava: you cannot engrave.</li>
<li>Your own god's altar: costs Wisdom and alignment.</li>
<li>Another god's altar: costs Luck.</li>
<li>Undisturbed grave: raises a ghoul.</li>
</ul></li>
<li>Wand with 0 charges: <span class="msg">The wand is too worn out to engrave.</span></li>
<li>One time in 121 you <span class="msg">wrest one last charge</span> instead.</li>
<li>A wand at −1 charges <span class="msg">glows violently, then turns to dust.</span></li>
<li>A cursed wand explodes 1 time in 100.</li>
</ul>
<p class="src">src/engrave.c doengrave() · src/engrave.c u_can_engrave() · src/engrave.c doengrave_sfx_item() · src/zap.c zappable()</p>

<h3>What the messages mean</h3>
<div data-ui="engrave"></div>
<ul>
<li>No message: nothing (base 100), and opening, locking, probing, stasis and undead turning (all base 150).</li>
<li>Light, secret door detection, create monster, enlightenment and wishing do what they do when zapped.</li>
<li>Sleep and death: <span class="msg">The bugs on the floor stop moving!</span>
<ul>
<li>Death is base 500. Sleep is base 175.</li>
<li>Death is generated a tenth as often.</li>
</ul></li>
<li>Cancellation, make invisible and teleportation make an existing engraving vanish.</li>
<li>Polymorph turns an existing engraving into a different one.</li>
<li>Digging, fire and lightning name themselves.</li>
<li>Lightning blinds you for 1 to 50 turns unless you resist blinding.</li>
<li>A wand of cancellation with charges left, put into a bag of holding, blows the bag up. See <a href="#/identify/tool">Tools</a>.</li>
<li>A wand already inside a bag of holding is not a charged wand of cancellation.</li>
</ul>
<p class="src">src/engrave.c doengrave_sfx_item_WAN() · src/zap.c zapnodir() · include/objects.h WAND("sleep" · src/pickup.c mbag_explodes()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="wand"></div>
<p class="src">include/objects.h WAND("light"</p>
` });

NH.addContent("identify/spellbook", { title: "Identify: Spellbooks", route: "identify/spellbook", summary: "",
  html: String.raw`
<p class="lead">Spellbook covers are shuffled every game. A book's base price is always 100 times its spell level.</p>

<h2>Can I read it?</h2>
<ul>
<li>A <strong>blessed</strong> book never backfires.</li>
<li>A <strong>cursed</strong> book always backfires.</li>
<li>An altar shows which is which.</li>
<li>An <strong>uncursed</strong> book backfires when a d20 roll is higher than Intelligence + 4 + half your experience level − 2 × the book's level.
<ul>
<li>Wearing lenses adds 2.</li>
</ul></li>
<li>A book with the "dull" cover can put you to sleep when you start reading it.
<ul>
<li>Not while you are confused or resist sleep.</li>
<li>Higher Wisdom makes it less likely.</li>
</ul></li>
</ul>
<div data-ui="read"></div>
<ul>
<li>A backfire rolls a number below the book's level and takes that entry from this list:
<ul>
<li>Teleports you.</li>
<li>Aggravates monsters.</li>
<li>Blinds you for 250 to 349 turns.</li>
<li>Takes your gold.</li>
<li>Confuses you for 16 to 22 turns.</li>
<li>Poisons you through the pages.</li>
<li>Explodes in your face.</li>
</ul></li>
<li>A level 1 book can only teleport you.</li>
<li>You are then helpless for as long as the reading would have taken.</li>
<li>The book crumbles to dust 1 time in 3.</li>
<li>After an explosion it always crumbles.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c cursed_book()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="spellbook"></div>
<p class="src">include/objects.h #define SPELL(</p>
` });

NH.addContent("identify/amulet", { title: "Identify: Amulets", route: "identify/amulet", summary: "",
  html: String.raw`
<p class="lead">Amulet shapes are shuffled every game. Every amulet has base price 150.</p>
<ul>
<li>Strangulation and restful sleep together make up 23% of randomly generated amulets.</li>
</ul>

<h2>Before you put one on</h2>
<ul>
<li><strong>Curses</strong> show on an altar.
<ul>
<li>Strangulation, change and restful sleep: generated cursed 9 times in 10.</li>
<li>Other amulets: cursed 1 time in 20.</li>
</ul></li>
<li>Strangulation:
<ul>
<li><span class="msg">It constricts your throat!</span></li>
<li>Kills you 6 turns later.</li>
<li><kbd>R</kbd> removes it if it is not cursed.</li>
<li>Counts as major trouble when you pray. A successful prayer removes the amulet.</li>
</ul></li>
<li>Restful sleep:
<ul>
<li>Puts you to sleep for 1 to 20 turns at a time, up to 100 turns apart.</li>
<li>Sleep resistance prevents it.</li>
</ul></li>
<li>Change switches your sex and then disintegrates.</li>
<li>Amulet of Yendor:
<ul>
<li>The real one is carried by the high priest in the Sanctum.</li>
<li>Some player monsters carry the cheap plastic imitation.</li>
<li>A real Amulet left in a bones file becomes an imitation.</li>
<li>The imitation has base price 0. Shopkeepers will not buy it.</li>
</ul></li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c Amulet_on() · src/pray.c fix_worst_trouble() · src/priest.c priestini()</p>

<h2>How each one shows itself</h2>
<ul>
<li>Identified when you put it on: strangulation, change, guarding, and flying if you were not already flying.</li>
<li>Identified when it acts:
<ul>
<li>Life saving: when it saves you.</li>
<li>Reflection: when something bounces off it.</li>
<li>Magical breathing: when you put it on or take it off in poison gas.</li>
<li>Unchanging: when a polymorph wears off while you wear it.</li>
</ul></li>
<li>Never identified through their effects: ESP, versus poison, restful sleep.</li>
<li>ESP shows you monsters' minds while you are blind.</li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/do_wear.c Amulet_off() · src/muse.c ureflects() · src/polyself.c rehumanize()</p>
` });

NH.addContent("identify/armor", { title: "Identify: Armor", route: "identify/armor", summary: "",
  html: String.raw`
<p class="lead">Most armor shows its real name. Four groups have their looks shuffled each game: four helmets, four pairs of gloves, four cloaks and seven pairs of boots.</p>

<h2>Before you wear something unknown</h2>
<ul>
<li>An altar shows curses.</li>
<li>Cursed armor cannot be taken off.</li>
<li>Harmful shuffled pieces: helm of opposite alignment, gauntlets of fumbling, fumble boots and levitation boots.
<ul>
<li>The cloak group has none.</li>
<li>These four are generated cursed with a negative enchantment 9 times in 10.</li>
<li>Other armor is generated cursed about 1 time in 8.</li>
</ul></li>
<li>Base prices within each group:
<ul>
<li>Helmets: 10 for the plain helmet, 50 for the other three.</li>
<li>Gloves: 8 for leather gloves, 50 for the other three.</li>
<li>Cloaks: 50 for protection and displacement, 60 for invisibility and magic resistance.</li>
<li>Boots: 8 for elven and kicking boots, 30 for fumble and levitation boots, 50 for the other three.</li>
</ul></li>
<li>Armor costs 10 more per point of positive enchantment.</li>
</ul>
<div data-ui="calc" data-cls="armor"></div>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c select_off() · include/objects.h BOOTS("speed boots"</p>

<h2>The shuffled groups</h2>
<div data-ui="shuffled" data-cls="armor"></div>
<p class="src">src/o_init.c obj_shuffle_range()</p>

<h2>Same look, different item</h2>
<p>Looks that are not shuffled and are shared by more than one item.</p>
<div data-ui="lookalikes" data-cls="armor"></div>
<ul>
<li>Elven, orcish and dwarvish gear has a fixed unidentified name.</li>
<li>A "hard hat" is always a dwarvish iron helm.</li>
<li>A "faded pall" is always an elven cloak.</li>
<li>Those are listed in the full table.</li>
</ul>
<p class="src">include/objects.h HELM("dwarvish iron helm" · include/objects.h CLOAK("elven cloak"</p>
` });

NH.addContent("identify/tool", { title: "Identify: Tools", route: "identify/tool", summary: "",
  html: String.raw`
<p class="lead">Tool looks are not shuffled. Several tools share one name until identified: every bag is a "bag" and every lamp a "lamp".</p>

<h2>Same look, different tool</h2>
<div data-ui="lookalikes" data-cls="tool"></div>
<p class="src">include/objects.h CONTAINER("sack"</p>

<h2>Tests without a shop</h2>
<h3>Bags</h3>
<ul>
<li><code>#loot</code> a bag lying on the floor:
<ul>
<li>Bag of tricks: <span class="msg">It develops a huge set of teeth and bites you!</span> It deals 1 to 10 damage and is identified.</li>
<li>A bag that opens normally is a sack (base 2), an oilskin sack or a bag of holding (both base 100).</li>
<li>Bags of holding are generated four times as often as oilskin sacks.</li>
</ul></li>
<li>A bag of tricks starts with 3 to 20 charges.
<ul>
<li>Applying a carried one uses a charge and makes a monster appear next to you; 1 time in 23 it makes 2 to 8.</li>
<li><code>#tip</code>ping it uses up every charge at once, one monster per charge.</li>
<li>With no charges left: <span class="msg">Nothing happens.</span></li>
</ul></li>
<li>A bag of holding blows up when one of these is put into it: a bag of holding, a charged bag of tricks, a charged wand of cancellation.
<ul>
<li>The bag and the item put in are destroyed.</li>
<li>Each item that was inside is lost 1 time in 13 and otherwise scattered around you.</li>
</ul></li>
<li><code>#dip</code>ping a bag into a fountain:
<ul>
<li>Oilskin sack: <span class="msg">The water cannot get into your bag.</span> It is identified.</li>
<li>A cursed oilskin sack lets the water in 1 time in 3.</li>
<li>Water that gets into a bag: <span class="msg">Some water gets into your bag!</span> It can blank the scrolls and spellbooks inside and dilute the potions.</li>
<li>Half the time the dip then rolls a fountain effect.</li>
<li>That roll curses the bag 1 time in 30 and dries up the fountain 1 time in 3.</li>
</ul></li>
</ul>
<p class="src">src/pickup.c do_loot_cont() · src/makemon.c bagotricks() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion() · src/fountain.c dipfountain() · src/trap.c water_damage()</p>

<h3>Lamps and candles</h3>
<ul>
<li>Oil lamp: base 10. Burns down and flickers as it runs low.</li>
<li>Magic lamp: base 50. Never burns down.</li>
<li>Tallow candle: base 10.</li>
<li>Wax candle: base 20.</li>
</ul>
<p class="src">include/objects.h TOOL("oil lamp" · src/timeout.c begin_burn() · src/timeout.c see_lamp_flicker()</p>

<h3>Whistles</h3>
<ul>
<li>Both whistles are base 10.</li>
<li>Applying one:
<ul>
<li><span class="msg">You produce a high whistling sound.</span> Tin whistle.</li>
<li><span class="msg">shrill</span> in place of high: cursed tin whistle.</li>
<li><span class="msg">You produce a strange whistling sound.</span> Magic whistle.</li>
</ul></li>
<li>A magic whistle brings your pets next to you.</li>
</ul>
<p class="src">src/apply.c use_whistle() · src/apply.c use_magic_whistle()</p>

<h3>Horns, flutes, harps and drums</h3>
<ul>
<li>Applying a horn, flute or harp asks <span class="msg">Improvise?</span></li>
<li>Answering <kbd>y</kbd> with a charged frost horn or fire horn asks for a direction and fires a ray.</li>
<li>A tooled horn makes a frightful sound that scares nearby monsters.</li>
<li>A horn of plenty asks nothing. With charges left, it produces food or a potion.</li>
<li>A magic flute puts nearby monsters to sleep.</li>
<li>A magic harp tames nearby monsters.</li>
<li>A drum of earthquake opens pits around you and wakes every monster on the level.</li>
<li>Magic flute, magic harp and drum of earthquake: each use takes a charge.</li>
<li>With no charges left, each one plays like the plain instrument.</li>
</ul>
<p class="src">src/music.c do_play_instrument() · src/music.c do_improvisation() · src/mkobj.c hornoplenty()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="tool"></div>
<p class="src">include/objects.h TOOL("tallow candle"</p>
` });

NH.addContent("identify/gem", { title: "Identify: Gems and stones", route: "identify/gem", summary: "",
  html: String.raw`
<p class="lead">An unidentified gem shows only its color. Each color is shared by real gems and worthless glass.</p>
<ul>
<li>Every gem weighs 1.</li>
</ul>

<h2>Gem or glass, by color</h2>
<ul>
<li>"Chance it is glass" is the share of randomly generated stones of that color that are worthless, before depth is taken into account.</li>
<li>Random generation leaves out the 9 most valuable gem types near the top of the dungeon.</li>
<li>One of them returns every 3 levels deeper.</li>
</ul>
<div data-ui="gems"></div>
<p class="src">src/o_init.c setgemprobs() · include/objects.h GEM("worthless piece of white glass"</p>

<h2>Ways to tell</h2>
<ul>
<li><strong>Touchstone:</strong> <code>#rub</code> the touchstone and choose the gem.
<ul>
<li>Glass: <span class="msg">You make scratch marks on the stone.</span></li>
<li>Real gem: streaks in its own color, as in <span class="msg">You see red streaks on the stone.</span></li>
<li>A blessed touchstone names the gem.</li>
<li>A cursed touchstone shatters the gem 1 time in 5.</li>
<li>Any other gray stone only gives scratch marks.</li>
</ul></li>
<li><strong>Engrave test:</strong> <kbd>E</kbd> and choose the gem.
<ul>
<li>A hard gem (marked "hard" in the table) engraves the floor.</li>
<li>Glass is never hard.</li>
<li>Glass and soft gems only write in the dust.</li>
</ul></li>
<li><strong>Shops:</strong>
<ul>
<li>A shopkeeper prices unidentified glass as a valuable gem of that color.</li>
<li>Shopkeepers offer 3 to 8 zorkmids for any unidentified gem.</li>
</ul></li>
</ul>
<p class="src">src/apply.c use_stone() · src/engrave.c doengrave_sfx_item() · src/shk.c get_cost() · src/shk.c set_cost()</p>

<h2>Gray stones</h2>
<p>Four different stones all show as "gray stone".</p>
<table>
<thead><tr><th>Stone</th><th class="num">Base</th><th class="num">Weight</th><th>What it is</th></tr></thead>
<tbody>
<tr><td class="name">luckstone</td><td class="num">60</td><td class="num">10</td><td>Changes how Luck drifts back toward its base value. Blessed: keeps good Luck. Uncursed: keeps good and bad Luck. Cursed: keeps bad Luck. Mines' End has one.</td></tr>
<tr><td class="name">touchstone</td><td class="num">45</td><td class="num">10</td><td>Tests gems, as above.</td></tr>
<tr><td class="name">flint</td><td class="num">1</td><td class="num">10</td><td>Sling ammunition. Deals d6. Other stones deal d3.</td></tr>
<tr><td class="name">loadstone</td><td class="num">1</td><td class="num">500</td><td>Always generated cursed. A cursed loadstone cannot be dropped.</td></tr>
</tbody>
</table>
<ul>
<li>Rocks are listed as "rock".</li>
<li>Each weighs 10 and is worth nothing.</li>
</ul>
<p class="src">include/objects.h ROCK("luckstone" · src/timeout.c nh_timeout() · dat/minend-1.lua id="luckstone"</p>

<h3>Loadstones and the kick test</h3>
<ul>
<li>A kicked gray stone that slides away is not a loadstone.</li>
<li>A kick moves an object when half your Strength minus the object's weight divided by 40 comes to 2 or more.
<ul>
<li>Martial arts, ice and grease add to that.</li>
<li>Kicking an object in water reduces it.</li>
<li>A loadstone's weight of 500 subtracts 12. A kick almost never moves one.</li>
</ul></li>
<li>An object that does not move: <span class="msg">Thump!</span></li>
<li>Dropping a cursed loadstone: <span class="msg">For some reason, you cannot drop the stone!</span></li>
</ul>
<p class="src">src/dokick.c really_kick_object() · src/do.c canletgo() · src/mkobj.c mksobj_init()</p>
` });
