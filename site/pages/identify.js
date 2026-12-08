/* NetHack helper — Identify: one section per item class, chosen with the
   buttons at the top of the page (js/items.js draws the page). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("identify/price", { title: "Identify by price", route: "identify/price", summary: "",
  html: String.raw`
<p class="lead">Every item type has a fixed base price. A shopkeeper's quote is that base price run through a few fixed adjustments. Working backwards from a quote leaves the handful of items with a matching base price.</p>

<div data-ui="calc"></div>

<h2>How to get a price</h2>
<ul>
<li><strong>Buy price:</strong> stand on an item in a shop and look with <kbd>:</kbd>. The item is listed with "(for sale, N zorkmids)". Picking it up also gets a quote and puts the item on your bill. Dropping it again takes it off the bill.</li>
<li><strong>Sell offer:</strong> drop your own item on any shop square except the one just inside the door, where the shopkeeper stands. The shopkeeper makes an offer. Answer <kbd>n</kbd> to keep the item.</li>
<li>A shopkeeper only buys the kinds of item the shop sells. A general store buys anything.</li>
<li>Quotes and offers are for the whole stack. Put the stack size in the calculator, or divide by it.</li>
<li>Blessed, uncursed and cursed copies of an item have the same price. Water is the one exception.</li>
</ul>
<p class="src">src/objnam.c "for sale" · src/shk.c costly_spot() · src/shknam.c saleable() · src/shk.c getprice()</p>

<h2>How the price is worked out</h2>
<h3>When you buy</h3>
<ul>
<li>Start with the base price. An item with base price 0 starts at 5.</li>
<li><strong>Unidentified surcharge:</strong> an item of a type you have not identified costs a third more when its object number is a multiple of 4. That is one item in four. The number is fixed when the item is created. The same item always gets the same price.</li>
<li><strong>Tourist surcharge:</strong> a third more if you wear a dunce cap, are a Tourist below experience level 15, or wear a shirt with no body armor or cloak over it. Only one of these counts.</li>
<li><strong>Charisma:</strong> see the table below.</li>
<li>The adjustments multiply together. The result is rounded to the nearest whole number once, at the end. With one surcharge, bases 20, 50, 80 and 200 come to 27, 67, 107 and 267.</li>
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
<li>The offer is <strong>half</strong> the base price. A dunce cap or the tourist condition above makes it a third. Charisma does not change it.</li>
<li>A shopkeeper whose monster number is a multiple of 4 pays a quarter less for any item of a type you have not identified. That is one shopkeeper in four. The offer comes to <strong>three eighths</strong> of base, which is 38 for a base-100 item. The number belongs to the shopkeeper. Dropping the item again gives the same offer. A different shopkeeper may give the other one.</li>
<li>When the shopkeeper has less gold than the offer, you are offered all the gold they have, with the word "only". A shopkeeper with no gold offers 90% of the price as store credit.</li>
</ul>
<p class="src">src/shk.c set_cost() · src/shk.c sellobj()</p>

<h2>Special cases</h2>
<ul>
<li><strong>Weapons and armor</strong> cost 10 more per point of positive enchantment. An armor price 10 or 20 above a normal one fits a +1 or +2 piece.</li>
<li><strong>Uncursed water</strong> has base price 0. A shopkeeper charges 5 for it before the adjustments above. Shopkeepers will not buy it. Holy and unholy water are base 100.</li>
<li><strong>A wand at −1 charges</strong> (cancelled, or after its last charge was wrested) has base price 0, like uncursed water.</li>
<li><strong>Food</strong> costs twice as much while you are Hungry, three times while Weak and four times while Fainting. Partly eaten food has base price 0.</li>
<li><strong>Gems</strong> follow their own rules. An unidentified piece of worthless glass is priced as one of two valuable gems of the same color, picked once per game. Shopkeepers offer 3 to 8 zorkmids for any gem you have not identified. See <a href="#/identify/gem">Gems</a>.</li>
<li><strong>Artifacts</strong> cost four times their artifact price.</li>
<li>An angry shopkeeper adds another third, rounded up.</li>
</ul>
<p class="src">src/shk.c getprice() · src/shk.c get_cost() · src/shk.c set_cost()</p>
` });

NH.addContent("identify/scroll", { title: "Identify: Scrolls", route: "identify/scroll", summary: "",
  html: String.raw`
<p class="lead">Scroll labels such as ZELGO MER are shuffled every game. Blank paper is always "unlabeled". A price narrows a label down to the scrolls in one price group.</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="scroll"></div>
<p class="src">include/objects.h SCROLL("enchant armor" · src/o_init.c obj_shuffle_range()</p>

<h2>Read-testing</h2>
<p>What the scrolls in each price group do when read:</p>
<ul>
<li><strong>Base 20:</strong> identify. <strong>Base 50:</strong> light.</li>
<li><strong>Base 60:</strong> enchant weapon adds +1 to the wielded weapon. Read while the weapon is above +5, the weapon evaporates 2 times in 3. A cursed one takes 1 away.</li>
<li><strong>Base 80:</strong> enchant armor and remove curse. Enchant armor picks one worn piece: the cloak, else the body armor, else the shirt. A worn helmet, pair of gloves, pair of boots and shield then each take over the pick 1 time in 4, checked in that order. A cursed enchant armor lowers that piece's enchantment.</li>
<li><strong>Base 100:</strong> confuse monster, destroy armor, fire, food detection, gold detection, magic mapping, scare monster and teleportation. Destroy armor erodes random worn pieces 1 to 4 times. A piece that is already fully eroded is destroyed. A blessed one with two or more pieces worn asks which piece to destroy. A cursed one destroys the piece enchant armor would pick. If that piece is cursed too, it loses 1 point of enchantment instead and you are stunned.</li>
<li>Reading scare monster makes nearby monsters flee.</li>
<li><strong>Base 200:</strong> amnesia, create monster, earth and taming. Amnesia forgets anywhere from none to all of your known spells and takes back 1 to 5 weapon skill advances. A blessed one keeps your spells and takes back 1 to 3 advances. It does not touch your map.</li>
<li><strong>Base 300:</strong> charging, genocide, punishment and stinking cloud. Punishment chains a heavy iron ball to you.</li>
<li>A cursed scroll of teleportation, or one read while confused, sends you to another level.</li>
<li>Most scrolls do something different when read while confused.</li>
</ul>
<p class="src">src/wield.c chwepon() · src/do_wear.c some_armor() · src/read.c seffect_destroy_armor() · src/read.c forget()</p>

<h2>Other ways to tell</h2>
<ul>
<li>Dropped on an altar, a blessed scroll gives an amber flash and a cursed one a black flash.</li>
<li>A scroll of scare monster turns to dust when picked up if it is cursed or an uncursed one has been picked up before. A blessed one becomes uncursed instead. Lying on the floor, it keeps most monsters from stepping onto its square.</li>
<li>"unlabeled" is always blank paper.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/pickup.c pickup_object() · src/monmove.c onscary() · include/objects.h SCROLL("blank paper"</p>
` });

NH.addContent("identify/potion", { title: "Identify: Potions", route: "identify/potion", summary: "",
  html: String.raw`
<p class="lead">Potion colors are shuffled every game. Water is always "clear". A price narrows a color down to the potions in one price group.</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="potion"></div>
<p class="src">include/objects.h POTION("gain ability" · src/o_init.c obj_shuffle_range()</p>

<h2>Drinking an unknown potion</h2>
<p>Times are for uncursed potions. For sleeping and paralysis, a blessed potion takes 12 turns off and a cursed one adds 12.</p>
<table>
<thead><tr><th>Base</th><th>Potions</th><th>What drinking does</th></tr></thead>
<tbody>
<tr><td class="num">20</td><td>healing</td><td>Restores HP.</td></tr>
<tr><td class="num">50</td><td>booze, fruit juice, see invisible, sickness</td><td>Fruit juice and see invisible both say <span class="msg">This tastes like</span> your fruit. Booze confuses you unless it is blessed. Sickness takes 3 to 6 points from a random attribute and 1 to 10 HP. Poison resistance cuts that to 1 point and 1 or 2 HP.</td></tr>
<tr><td class="num">100</td><td>confusion, extra healing, hallucination, restore ability, sleeping</td><td>Confusion lasts 16 to 22 turns and hallucination 600 to 799. Sleeping puts you to sleep for 25 to 34 turns. Sleep resistance or free action prevents it.</td></tr>
<tr><td class="num">150</td><td>blindness, gain energy, invisibility, monster detection, object detection</td><td>Blindness lasts 250 to 449 turns.</td></tr>
<tr><td class="num">200</td><td>enlightenment, full healing, levitation, polymorph, speed</td><td>Levitation lasts 10 to 149 turns. You cannot come down before it ends. A cursed one bumps your head on the ceiling. Polymorph turns you into a random monster. A form too big or too small for your armor breaks it or makes it fall off.</td></tr>
<tr><td class="num">250</td><td>acid, oil</td><td>Acid deals 1d8 damage unless you resist acid. It also cures stoning. Unlit oil does nothing.</td></tr>
<tr><td class="num">300</td><td>gain ability, gain level, paralysis</td><td>Paralysis freezes you for 25 to 34 turns unless you have free action. A cursed gain level carries you up through the ceiling to the level above.</td></tr>
</tbody>
</table>
<p class="src">src/potion.c peffect_sickness() · src/potion.c peffect_sleeping() · src/potion.c peffect_levitation() · src/polyself.c break_armor()</p>

<h2>Other ways to tell</h2>
<ul>
<li><strong>Altar:</strong> dropped on an altar, a blessed potion gives an amber flash and a cursed one a black flash.</li>
<li><strong>Clear potions</strong> are water. A blessed one is holy water and a cursed one is unholy water.</li>
<li><strong>Dipping into uncursed water</strong> dilutes a potion. Dipping a diluted potion again turns it into uncursed water. A potion of acid is destroyed instead.</li>
<li><strong>Holy water:</strong> a successful prayer while you stand on an altar of your own alignment turns the potions of water on that altar into holy water. Dipping an item into holy water uncurses it if it is cursed and blesses it if it is uncursed.</li>
<li><strong>Oil:</strong> applying an unknown potion lights it if it is oil. Any other potion gives <span class="msg">Sorry, I don't know how to use that.</span></li>
<li><strong>Monsters:</strong> a potion of healing, extra healing, full healing, polymorph or gain level is identified when you see a monster drink it. A cursed gain level is the exception. For that one the game only asks you to name the potion. Invisibility is identified when you see the monster turn invisible. Speed is identified when you see the monster speed up.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/potion.c H2Opotion_dip() · src/pray.c water_prayer() · src/apply.c apply_ok() · src/muse.c use_defensive() · src/muse.c use_misc()</p>
` });

NH.addContent("identify/ring", { title: "Identify: Rings", route: "identify/ring", summary: "",
  html: String.raw`
<p class="lead">Ring materials are shuffled every game. All 28 rings are equally likely when a random ring is made. A cursed ring cannot be taken off.</p>

<h2>Before you put one on</h2>
<ul>
<li><strong>Curses:</strong> dropped on an altar, a cursed ring gives a black flash.</li>
<li>Rings of hunger, aggravate monster, teleportation and polymorph are generated cursed 9 times in 10. Other rings without a +/− number are cursed 1 time in 10. A ring whose number is negative is cursed at least 4 times in 5.</li>
<li>A pet moving onto a square that holds a cursed object gives the message <span class="msg">Your kitten steps reluctantly onto</span> followed by the top item there.</li>
<li>Six rings have a +/− number: adornment, gain constitution, gain strength, increase accuracy, increase damage and protection. A negative number works against you.</li>
<li><strong>Fountain:</strong> <code>#dip</code>ping a ring into a fountain uncurses a cursed ring 4 times in 30. While you can see, the message is <span class="msg">The water glows for a moment.</span> On the same rolls a ring that is not cursed gives <span class="msg">A feeling of loss comes over you.</span> 1 time in 30 a ring that is not cursed becomes cursed with no message. A water demon, a water nymph and water moccasins each come 1 time in 30. A dip that rusts an iron ring skips these rolls half the time. After the rolls the fountain dries up 1 time in 3.</li>
</ul>
<p class="src">src/do.c doaltarobj() · src/mkobj.c mksobj_init() · src/dogmove.c dog_move() · src/do_wear.c select_off() · src/fountain.c dipfountain()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="ring"></div>
<p class="src">include/objects.h RING("adornment"</p>

<h2>Clues without a shop</h2>
<ul>
<li><span class="msg">Your ring spins clockwise for a moment.</span> means its number went up. <span class="msg">counterclockwise</span> means it went down. Only the six numbered rings do this. A scroll of charging adds 1 (uncursed), 1 to 3 (blessed) or −1 to −2 (cursed). The ring explodes instead when its number is above a random roll of 0 to 6, or is −5 or lower.</li>
<li><strong>Shock damage</strong>, such as a lightning bolt or an electric attack, can reach the rings you carry. A numbered ring is charged as if by an uncursed scroll 2 times in 3. Otherwise the ring turns to dust 1 time in 3. A ring of shock resistance is never affected. A worn ring under gloves that are not metal is also safe. Wearing or wielding an item that gives shock resistance protects your inventory 99 times in 100.</li>
<li>Each worn ring uses 1 nutrition every 20 turns on average. A +0 numbered ring uses none, except a +0 ring of protection that is your only protection. Rings of hunger, regeneration and conflict use 1 more every 2 turns on average.</li>
</ul>
<p class="src">src/read.c recharge() · src/zap.c maybe_destroy_item() · src/zap.c u_adtyp_resistance_obj() · src/eat.c gethungry()</p>

<h2>The sink test</h2>
<p>Stand on a sink (<span class="g c-gray">#</span> in a room) and drop the ring. Most ring types give their own message, listed below. While blind you see only some of them. The game then offers to name the ring type. Rings of searching and slow digestion always come back. Any other ring comes back 1 time in 20. A ring that does not come back is buried under the sink 1 time in 5. Otherwise it is gone.</p>
<div data-ui="sink"></div>
<p class="src">src/do.c dosinkring()</p>
` });

NH.addContent("identify/wand", { title: "Identify: Wands", route: "identify/wand", summary: "",
  html: String.raw`
<p class="lead">Wand materials are shuffled every game. Engraving with an unknown wand uses one charge. The message narrows the wand down or names it.</p>

<h2>The engrave test</h2>
<ol>
<li>Write something in the dust first: <kbd>E</kbd>, then <kbd>-</kbd> for your fingers, and write <code>x</code>. Four wands only show themselves by changing an engraving that is already there.</li>
<li><kbd>E</kbd> again and choose the wand. Read the message, then cancel or finish the engraving.</li>
</ol>
<ul>
<li>You cannot engrave on a fountain, water or lava. Engraving on an altar costs Wisdom and alignment on your own god's altar and Luck on another god's. Engraving on an undisturbed grave raises a ghoul. No charge is used.</li>
<li>A wand with 0 charges says <span class="msg">The wand is too worn out to engrave.</span> One time in 121 you <span class="msg">wrest one last charge</span> instead. A wand at −1 charges <span class="msg">glows violently, then turns to dust.</span></li>
<li>A cursed wand explodes 1 time in 100.</li>
</ul>
<p class="src">src/engrave.c doengrave() · src/engrave.c u_can_engrave() · src/engrave.c doengrave_sfx_item() · src/zap.c zappable()</p>

<h3>What the messages mean</h3>
<div data-ui="engrave"></div>
<ul>
<li>The wands that give no message are nothing (base 100) and opening, locking, probing, stasis and undead turning (all base 150).</li>
<li>Light, secret door detection, create monster, enlightenment and wishing do what they do when zapped.</li>
<li>Sleep and death both say <span class="msg">The bugs on the floor stop moving!</span> Death is base 500 and sleep base 175. Death is generated a tenth as often.</li>
<li>Cancellation, make invisible and teleportation make an existing engraving vanish. Polymorph turns it into a different engraving.</li>
<li>Digging, fire and lightning name themselves. Lightning also blinds you for 1 to 50 turns unless you resist blinding.</li>
<li>Putting a wand of cancellation with charges left into a bag of holding blows the bag up. A wand already inside a bag of holding is not a charged wand of cancellation.</li>
</ul>
<p class="src">src/engrave.c doengrave_sfx_item_WAN() · src/zap.c zapnodir() · include/objects.h WAND("sleep" · src/pickup.c mbag_explodes()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="wand"></div>
<p class="src">include/objects.h WAND("light"</p>
` });

NH.addContent("identify/spellbook", { title: "Identify: Spellbooks", route: "identify/spellbook", summary: "",
  html: String.raw`
<p class="lead">Spellbook covers are shuffled every game. A book's base price is always 100 times its spell level. A price gives the level of the book.</p>

<h2>Can I read it?</h2>
<ul>
<li>A <strong>blessed</strong> book never backfires. A <strong>cursed</strong> book always backfires. An altar shows which is which.</li>
<li>An <strong>uncursed</strong> book backfires when a d20 roll is higher than Intelligence + 4 + half your experience level − 2 × the book's level. Wearing lenses adds 2.</li>
<li>A book with the "dull" cover can put you to sleep when you start reading it, unless you are confused or resist sleep. Higher Wisdom makes it less likely.</li>
</ul>
<div data-ui="read"></div>
<p>A backfire rolls a number below the book's level and takes that entry from this list: teleports you, aggravates monsters, blinds you for 250 to 349 turns, takes your gold, confuses you for 16 to 22 turns, poisons you through the pages, or explodes in your face. A level 1 book can only teleport you. You are then helpless for as long as the reading would have taken. The book crumbles to dust 1 time in 3. After an explosion it always does.</p>
<p class="src">src/spell.c study_book() · src/spell.c cursed_book()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="spellbook"></div>
<p class="src">include/objects.h #define SPELL(</p>
` });

NH.addContent("identify/amulet", { title: "Identify: Amulets", route: "identify/amulet", summary: "",
  html: String.raw`
<p class="lead">Amulet shapes are shuffled every game. Every amulet has base price 150. A price does not tell amulets apart. Strangulation and restful sleep together make up 23% of randomly generated amulets.</p>

<h2>Before you put one on</h2>
<ul>
<li><strong>Curses</strong> show on an altar. Strangulation, change and restful sleep are generated cursed 9 times in 10. Other amulets are cursed 1 time in 20.</li>
<li>Strangulation says <span class="msg">It constricts your throat!</span> and kills you 6 turns later. <kbd>R</kbd> removes it if it is not cursed. Strangulation counts as major trouble when you pray. A successful prayer removes the amulet.</li>
<li>Restful sleep puts you to sleep for 1 to 20 turns at a time, up to 100 turns apart. Sleep resistance prevents it.</li>
<li>Change switches your sex and then disintegrates.</li>
<li>The real Amulet of Yendor is carried by the high priest in the Sanctum. Some player monsters carry the cheap plastic imitation. A real Amulet left in a bones file also becomes one. The imitation has base price 0. Shopkeepers will not buy it.</li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c Amulet_on() · src/pray.c fix_worst_trouble() · src/priest.c priestini()</p>

<h2>How each one shows itself</h2>
<ul>
<li>Identified when you put it on: strangulation, change, guarding, and flying if you were not already flying.</li>
<li>Identified when it acts: life saving (when it saves you), reflection (when something bounces off it), magical breathing (when you put it on or take it off in poison gas), unchanging (when a polymorph wears off while you wear it).</li>
<li>The game does not identify ESP, versus poison or restful sleep through their effects. ESP shows you monsters' minds while you are blind.</li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/do_wear.c Amulet_off() · src/muse.c ureflects() · src/polyself.c rehumanize()</p>
` });

NH.addContent("identify/armor", { title: "Identify: Armor", route: "identify/armor", summary: "",
  html: String.raw`
<p class="lead">Most armor shows its real name. Four groups have their looks shuffled each game: four helmets, four pairs of gloves, four cloaks and seven pairs of boots.</p>

<h2>Before you wear something unknown</h2>
<ul>
<li>An altar shows curses. Cursed armor cannot be taken off.</li>
<li>The harmful shuffled pieces are the helm of opposite alignment, gauntlets of fumbling, fumble boots and levitation boots. The cloak group has none. These four are generated cursed with a negative enchantment 9 times in 10. Other armor is generated cursed about 1 time in 8.</li>
<li>Price splits each group. Helmets: 10 for the plain helmet, 50 for the other three. Gloves: 8 for leather gloves, 50 for the other three. Cloaks: 50 for protection and displacement, 60 for invisibility and magic resistance. Boots: 8 for elven and kicking boots, 30 for fumble and levitation boots, 50 for the other three.</li>
<li>Armor costs 10 more per point of positive enchantment.</li>
</ul>
<div data-ui="calc" data-cls="armor"></div>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c select_off() · include/objects.h BOOTS("speed boots"</p>

<h2>The shuffled groups</h2>
<div data-ui="shuffled" data-cls="armor"></div>
<p class="src">src/o_init.c obj_shuffle_range()</p>

<h2>Same look, different item</h2>
<p>These looks are not shuffled, but more than one item shares them.</p>
<div data-ui="lookalikes" data-cls="armor"></div>
<p>Elven, orcish and dwarvish gear has a fixed unidentified name. A "hard hat" is always a dwarvish iron helm. A "faded pall" is always an elven cloak. Those are listed in the full table.</p>
<p class="src">include/objects.h HELM("dwarvish iron helm" · include/objects.h CLOAK("elven cloak"</p>
` });

NH.addContent("identify/tool", { title: "Identify: Tools", route: "identify/tool", summary: "",
  html: String.raw`
<p class="lead">Tool looks are not shuffled. Several different tools share one name until identified: every bag is a "bag" and every lamp a "lamp". A price or a test tells them apart.</p>

<h2>Same look, different tool</h2>
<div data-ui="lookalikes" data-cls="tool"></div>
<p class="src">include/objects.h CONTAINER("sack"</p>

<h2>Tests without a shop</h2>
<h3>Bags</h3>
<p>Use <code>#loot</code> on a bag lying on the floor. A bag of tricks says <span class="msg">It develops a huge set of teeth and bites you!</span>, deals 1 to 10 damage and is identified. Applying a carried bag of tricks that has charges makes a monster appear. A bag that opens normally is a sack (base 2), an oilskin sack or a bag of holding (both base 100). Bags of holding are generated four times as often as oilskin sacks. Putting a bag of holding, a charged bag of tricks or a charged wand of cancellation into a bag of holding blows the bag up. The bag and the item put in are destroyed. Each item that was inside is lost 1 time in 13 and otherwise scattered around you.</p>
<p><code>#dip</code>ping a bag into a fountain picks out the oilskin sack. It gives <span class="msg">The water cannot get into your bag.</span> and is identified. A cursed oilskin sack lets the water in 1 time in 3. Water that gets into a bag gives <span class="msg">Some water gets into your bag!</span> and can blank the scrolls and spellbooks inside and dilute the potions. Half the time the dip then rolls a fountain effect. That roll curses the bag 1 time in 30 and dries up the fountain 1 time in 3.</p>
<p class="src">src/pickup.c do_loot_cont() · src/makemon.c bagotricks() · src/pickup.c mbag_explodes() · src/pickup.c do_boh_explosion() · src/fountain.c dipfountain() · src/trap.c water_damage()</p>

<h3>Lamps and candles</h3>
<p>An oil lamp is base 10 and a magic lamp base 50. An oil lamp burns down and flickers as it runs low. A magic lamp never burns down. Tallow candles are base 10 and wax candles base 20.</p>
<p class="src">include/objects.h TOOL("oil lamp" · src/timeout.c begin_burn() · src/timeout.c see_lamp_flicker()</p>

<h3>Whistles</h3>
<p>Both whistles are base 10. Apply one. <span class="msg">You produce a high whistling sound.</span> is a tin whistle, or <span class="msg">shrill</span> for a cursed one. <span class="msg">You produce a strange whistling sound.</span> is a magic whistle. A magic whistle brings your pets next to you.</p>
<p class="src">src/apply.c use_whistle() · src/apply.c use_magic_whistle()</p>

<h3>Horns, flutes, harps and drums</h3>
<ul>
<li>Applying a horn, flute or harp asks <span class="msg">Improvise?</span> Answering <kbd>y</kbd> with a charged frost horn or fire horn asks for a direction and fires a ray. A tooled horn makes a frightful sound that scares nearby monsters.</li>
<li>A horn of plenty asks nothing. Applied with charges left, it produces food or a potion.</li>
<li>A magic flute puts nearby monsters to sleep. A magic harp tames nearby monsters. A drum of earthquake opens pits around you and wakes every monster on the level. Each use takes a charge. With no charges left, each one plays like the plain instrument.</li>
</ul>
<p class="src">src/music.c do_play_instrument() · src/music.c do_improvisation() · src/mkobj.c hornoplenty()</p>

<h2>Narrow it down by price</h2>
<div data-ui="calc" data-cls="tool"></div>
<p class="src">include/objects.h TOOL("tallow candle"</p>
` });

NH.addContent("identify/gem", { title: "Identify: Gems and stones", route: "identify/gem", summary: "",
  html: String.raw`
<p class="lead">An unidentified gem shows only its color. Each color is shared by real gems and worthless glass. Every gem weighs 1.</p>

<h2>Gem or glass, by color</h2>
<p>"Chance it is glass" is the share of randomly generated stones of that color that are worthless, before depth is taken into account. Random generation leaves out the 9 most valuable gem types near the top of the dungeon. One of them returns every 3 levels deeper.</p>
<div data-ui="gems"></div>
<p class="src">src/o_init.c setgemprobs() · include/objects.h GEM("worthless piece of white glass"</p>

<h2>Ways to tell</h2>
<ul>
<li><strong>Touchstone:</strong> <code>#rub</code> the touchstone and choose the gem. <span class="msg">You make scratch marks on the stone.</span> means glass. A real gem leaves streaks in its own color, as in <span class="msg">You see red streaks on the stone.</span> A blessed touchstone names the gem outright. A cursed touchstone shatters the gem 1 time in 5. Any other gray stone only ever gives scratch marks.</li>
<li><strong>Engrave test:</strong> <kbd>E</kbd> and choose the gem. A hard gem (marked "hard" in the table) lets you engrave the floor. Glass is never hard. Glass and soft gems only write in the dust.</li>
<li><strong>Shops:</strong> a shopkeeper prices unidentified glass as a valuable gem of that color. Shopkeepers offer 3 to 8 zorkmids for any gem you have not identified.</li>
</ul>
<p class="src">src/apply.c use_stone() · src/engrave.c doengrave_sfx_item() · src/shk.c get_cost() · src/shk.c set_cost()</p>

<h2>Gray stones</h2>
<p>Four different stones all show as "gray stone".</p>
<table>
<thead><tr><th>Stone</th><th class="num">Base</th><th class="num">Weight</th><th>What it is</th></tr></thead>
<tbody>
<tr><td class="name">luckstone</td><td class="num">60</td><td class="num">10</td><td>Changes how your Luck drifts back toward its base value. Blessed, it keeps good Luck. Uncursed, it keeps both good and bad Luck. Cursed, it keeps bad Luck. Mines' End has one.</td></tr>
<tr><td class="name">touchstone</td><td class="num">45</td><td class="num">10</td><td>Tests gems, as above.</td></tr>
<tr><td class="name">flint</td><td class="num">1</td><td class="num">10</td><td>Sling ammunition that deals d6. Other stones deal d3.</td></tr>
<tr><td class="name">loadstone</td><td class="num">1</td><td class="num">500</td><td>Always generated cursed. A cursed loadstone cannot be dropped.</td></tr>
</tbody>
</table>
<p>Rocks are listed as "rock". Each weighs 10 and is worth nothing.</p>
<p class="src">include/objects.h ROCK("luckstone" · src/timeout.c nh_timeout() · dat/minend-1.lua id="luckstone"</p>

<h3>Loadstones and the kick test</h3>
<p>A kicked gray stone that slides away is not a loadstone. A kick moves an object when half your Strength minus the object's weight divided by 40 comes to 2 or more. Martial arts, ice and grease add to that. Kicking an object in water reduces it. An object that does not move gives <span class="msg">Thump!</span> A loadstone weighs 500, which subtracts 12. A kick almost never moves one. A cursed loadstone you try to drop gives <span class="msg">For some reason, you cannot drop the stone!</span></p>
<p class="src">src/dokick.c really_kick_object() · src/do.c canletgo() · src/mkobj.c mksobj_init()</p>
` });
