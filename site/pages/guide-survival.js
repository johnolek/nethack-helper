/* NetHack helper: the survival guide page (#/guide/survival). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/survival", { title: "Survival", route: "guide/survival", summary: "Prayer, Luck, Elbereth, pets, eating, stoning",
  html: String.raw`
<h1><span class="g c-gray">_</span>Survival</h1>
<p class="lead">Prayer, Luck, Elbereth, pets, food, stoning and lycanthropy: the rules that decide whether a character lives.</p>

<h2>Leaving a level</h2>
<ul>
<li>When you take the stairs, a monster next to you comes along if it is your pet, your steed, or a monster that follows you between levels and is not fleeing. Every other monster stays on the level.</li>
<li>A pet next to you stays behind while it is eating or cannot get out of a trap.</li>
<li>Teleportation does not work on Sokoban levels.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/mondata.c levl_follower() · dat/soko1-1.lua noteleport</p>

<h2 id="prayer">Prayer</h2>
<h3>Trouble</h3>
<ul>
<li><strong>Major trouble:</strong> turning to stone, turning to slime, being strangled, sinking in lava, food poisoning or illness, Weak from hunger, standing in a harmful gas cloud, low HP, lycanthropy, being Overtaxed with Strength more than 3 below its maximum, being walled in on all eight sides by rock, walls or boulders, cursed levitation, hands you cannot use (a welded two-handed weapon, or a welded weapon with a cursed shield), and a cursed blindfold.</li>
<li><strong>Low HP</strong> counts when your HP is 5 or less, or when HP &times; N is at most your maximum HP. N is 5 at experience levels 1&ndash;5, 6 at 6&ndash;13, 7 at 14&ndash;21, 8 at 22&ndash;29 and 9 at 30. A maximum above 15 &times; your level counts as 15 &times; your level. While you are polymorphed, low HP does not count unless you have unchanging.</li>
<li><strong>Minor trouble:</strong> being punished with a ball and chain, cursed gauntlets of fumbling or fumble boots, other cursed worn or wielded items, a cursed loadstone or luckstone in your pack, a cursed saddle on your steed, temporary blindness or deafness, an attribute below its maximum, wounded legs, Hungry, stunned, confused and hallucinating.</li>
</ul>
<p class="src">src/pray.c in_trouble() · src/pray.c critically_low_hp() · src/pray.c worst_cursed_item()</p>
<h3>Prayer timeout</h3>
<ul>
<li>A hidden prayer timeout starts at 300 and drops by 1 each turn.</li>
<li>A prayer is too soon if the timeout is above 200 with major trouble, above 100 with only minor trouble, or above 0 with no trouble. A first prayer for major trouble works from about turn 100.</li>
<li>A successful prayer sets the timeout to a random value centered on 350. Half the time it is 350 or less. About 1 time in 18 it is above 1,200, and prayer for major trouble then has to wait more than 1,000 turns. Once you have been crowned or become a demigod, each successful prayer adds a further random amount centered on 1,000.</li>
<li>Praying too soon raises the timeout by a random amount centered on 250, costs 3 Luck and angers your god.</li>
<li>A prayer also fails, and angers your god, when your Luck is below 0, your alignment is below 0 or your god is already angry.</li>
<li>In Gehennom your god cannot help. Praying there angers your god unless your alignment is above 0 and a roll from 0 to alignment &minus; 1, shifted by Luck, comes up 0.</li>
</ul>
<p class="src">src/pray.c can_pray() · src/pray.c prayer_done() · src/pray.c pleased() · src/rnd.c rnz()</p>
<h3>What your god fixes</h3>
<ul>
<li>The message shows your alignment: your god is <span class="msg">well-pleased</span> at 14 or more, <span class="msg">pleased</span> at 4 to 13 and <span class="msg">satisfied</span> below 4.</li>
<li>Below alignment 4, a successful prayer fixes only your worst major trouble. At alignment 0 or below, a coin flip shifted by Luck decides whether it does even that.</li>
<li>At alignment 4 or more, the result is a roll from 1 to Luck + 2. Away from an altar the roll is capped at 3. A 1 fixes your worst major trouble. A 2 fixes all major troubles. A 3 fixes your worst trouble of either kind, then all major troubles.</li>
<li>A minor trouble is fixed only when it is your worst trouble and the roll is 3 or more. Away from an altar that happens with chance L &divide; (L + 2) at Luck L: 1 in 3 at Luck 1, 3 in 5 at Luck 3. At Luck 0 it never happens away from an altar.</li>
<li>On an altar of your own alignment the roll runs from 1 to Luck + 3, or Luck + 4 in a temple, with no cap. A 4 fixes every trouble. A 5 or more can also bring a boon. So can praying with no trouble at alignment 14 or more.</li>
</ul>
<p class="src">src/pray.c pleased() · src/pray.c fix_worst_trouble()</p>

<h2 id="luck">Luck</h2>
<p>Luck is hidden. Your own Luck runs from &minus;10 to 10. A luckstone adds or subtracts 3, so the total runs from &minus;13 to 13. Many random rolls in the game go through <code>rnl()</code>, which good Luck shifts in your favor and bad Luck shifts against you.</p>
<p class="src">src/attrib.c change_luck() · src/rnd.c rnl()</p>
<h3>Luck over time</h3>
<ul>
<li>Every 600 turns, Luck moves 1 point toward its base value. While you carry the Amulet of Yendor or your god is angry, it moves every 300 turns.</li>
<li>The base value is 0. It is +1 at full moon and &minus;1 on Friday the 13th. Killing your quest leader lowers it by 4 for the rest of the game. An Archeologist wearing a fedora has it 1 higher (see <a href="#/role/archeologist">Archeologist</a>).</li>
<li>A luckstone changes the drift. A blessed one stops good Luck from wearing off and lets bad Luck wear off. A cursed one stops bad Luck from wearing off and lets good Luck wear off. An uncursed one stops both.</li>
<li>An uncursed or blessed luckstone adds 3 to your Luck. A cursed one subtracts 3. It works only in your main inventory, not inside a bag. Mines&rsquo; End always has one.</li>
</ul>
<p class="src">src/timeout.c nh_timeout() · src/attrib.c set_moreluck() · src/attrib.c stone_luck() · dat/minend-1.lua luckstone</p>
<h3>Raising Luck</h3>
<ul>
<li><strong>Gems thrown to a unicorn of your alignment</strong> (white is lawful, gray neutral, black chaotic): +5 for a gem whose type you have identified, +2 for one whose type you have named with <kbd>#name</kbd> or that has its own name, +1 for an unknown real gem. Glass gives nothing. A unicorn of another alignment changes Luck by a random &minus;3 to +3 for an identified gem, and &minus;1 to +1 for any other real gem.</li>
<li><strong>Sacrifice</strong> (<kbd>#offer</kbd>) at an altar of your alignment. A corpse is worth its monster&rsquo;s difficulty + 1 if it died no more than 50 turns ago. An acid blob corpse counts at any age. If your god is angry, a sacrifice reduces the anger. Otherwise, if your alignment is negative, it raises your alignment. Otherwise, if the prayer timeout is above 0, it lowers the timeout. With none of those, it may give you an artifact, and if not, it raises Luck (<span class="msg">You glimpse a four-leaf clover at your feet.</span>).</li>
<li>The Luck gain is value &times; 10 &divide; 48, rounded down: +1 for values 5&ndash;9, +2 for 10&ndash;14, +3 for 15&ndash;19, +4 for 20&ndash;23, +5 for 24&ndash;28. Corpses worth under 5 give nothing. A sacrifice cannot raise your Luck above the corpse&rsquo;s value. Reaching Luck 10 this way takes a monster of difficulty 9 or more.</li>
</ul>
<p class="src">src/dothrow.c gem_accept() · src/pray.c sacrifice_value() · src/pray.c offer_corpse()</p>
<h3>Losing Luck</h3>
<ul>
<li>Praying too soon: &minus;3.</li>
<li>Killing a unicorn of your alignment: &minus;5 (<span class="msg">You feel guilty...</span>).</li>
<li>Killing a peaceful human as a lawful or neutral character: &minus;2, and you lose intrinsic telepathy (<span class="msg">You murderer!</span>).</li>
<li>Killing any peaceful monster, a murdered human included: &minus;1 half the time. Killing your pet: &minus;1.</li>
<li>Killing your quest leader: &minus;20. Killing one of the leader&rsquo;s guardians: &minus;4.</li>
<li>Breaking a mirror: &minus;2.</li>
<li>Each Sokoban cheat, such as squeezing past or destroying a boulder, or reading a scroll of earth: &minus;1.</li>
<li>Eating your own race: see <a href="#eating">Eating</a>.</li>
</ul>
<p class="src">src/mon.c xkilled() · src/pray.c prayer_done() · src/dothrow.c breakobj() · src/trap.c sokoban_guilt()</p>

<h2 id="elbereth">Elbereth</h2>
<ul>
<li>Press <kbd>E</kbd> and choose <kbd>-</kbd> to write in the dust with your fingers. The engraving must read <code>Elbereth</code> and nothing else. Upper and lower case both count.</li>
<li>While you stand on it, a monster next to you that respects it becomes scared and flees. A scared monster does not attack you.</li>
<li>A monster that is not next to you is not scared by it. It can still shoot, zap, breathe or cast at you.</li>
<li><strong>Ignored by:</strong> <span class="g c-white">@</span> humans and elves, minotaurs, shopkeepers, vault guards, blind monsters, peaceful monsters, unique monsters, the Riders, Angels and lawful minions. It has no effect in Gehennom, on the Elemental Planes or on the Astral Plane.</li>
<li>A scared monster with nowhere to move attacks you anyway.</li>
<li>Attacking a monster that respects Elbereth while you stand on it erases the engraving, even a burned one (<span class="msg">You feel like a hypocrite.</span>). It costs 5 alignment, or 1 to 5 if your alignment is 5 or less. Melee, thrown and fired objects, wands and attack spells all count. Attacking a peaceful monster from the square has the same result. Attacking a hostile monster that ignores Elbereth does not.</li>
<li>You cannot engrave while engulfed, while levitating, or while held by a monster with a hug attack such as an owlbear.</li>
</ul>
<p class="src">src/monmove.c onscary() · src/monmove.c dochug() · src/mon.c setmangry() · src/engrave.c can_reach_floor()</p>
<h3>Smudging</h3>
<ul>
<li>Letters of a dust engraving under you get smudged when you fight in melee, throw or fire, kick, or apply a polearm, grappling hook or pick-axe.</li>
<li>Walking onto or off a square with a dust engraving smudges up to 5 letters.</li>
<li>Each turn there is also a 1 in (40 + 3 &times; Dexterity) chance that up to 3 letters under you smudge.</li>
<li>Being hit by a monster does not smudge it.</li>
<li>A burned engraving (wand of fire or lightning) does not smudge from any of these, except on ice. Other engravings cut into the floor smudge only rarely.</li>
<li>Look at the floor with <kbd>:</kbd> to read what is written there now.</li>
</ul>
<p class="src">src/engrave.c wipe_engr_at() · src/engrave.c u_wipe_engr() · src/hack.c maybe_smudge_engr() · src/allmain.c moveloop_core()</p>

<h2>Starting out</h2>
<h3>Looking around</h3>
<ul>
<li><kbd>i</kbd> lists your inventory.</li>
<li><kbd>;</kbd> then a map position names what is shown there and whether a monster is peaceful or tame.</li>
<li>5.0 offers a short tutorial when a new game starts.</li>
</ul>
<p class="src">src/pager.c doquickwhatis() · src/allmain.c maybe_do_tutorial()</p>
<h3>Level layout</h3>
<ul>
<li><span class="g c-gray">#</span> is a corridor, <span class="g c-brown">+</span> is a door or a spellbook, and <span class="g c-white">&gt;</span> is a staircase down.</li>
<li>An object lying on the stairs hides the <span class="g c-white">&gt;</span>. Secret doors and secret corridors look like wall or rock until searching finds them.</li>
<li>The Gnomish Mines branch off from dungeon level 2, 3 or 4. That level has a second staircase down.</li>
<li><kbd>Ctrl</kbd>+<kbd>D</kbd> kicks. A kick can break open a locked door.</li>
<li>Breaking a shop door makes the shopkeeper demand payment. A shopkeeper you cannot pay, or refuse to pay, gets angry.</li>
<li>A count before <kbd>s</kbd> searches for that many turns: <kbd>2</kbd><kbd>0</kbd><kbd>s</kbd> searches for 20 turns. With <code>number_pad</code> on, type <kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>.</li>
</ul>
<p class="src">dat/dungeon.lua The Gnomish Mines · src/dokick.c kick_door() · src/shk.c pay_for_damage()</p>

<h2>Pets</h2>
<h3>Your pet</h3>
<ul>
<li>A pet goes down the stairs with you only if it is next to you when you leave. See <a href="#leaving-a-level">Leaving a level</a>.</li>
<li>When a pet steps <span class="msg">reluctantly</span> onto a square, a cursed object is there.</li>
<li>Walking into a pet swaps places with it.</li>
<li>Each hit you land on your pet lowers its tameness by 1. With aggravate monster or Conflict, each hit halves it. At tameness 0 it is no longer tame. Killing it costs 15 alignment and 1 Luck.</li>
<li>A pet attacks monsters next to it on its own. At full HP it attacks monsters up to 2 levels above its own. The lower its HP, the lower the levels it will attack. It skips floating eyes 9 times in 10, cockatrices unless it resists stoning, and anything whose passive attack could kill it.</li>
<li>A pet left on another level is frozen in time until you return. Then it catches up. Its tameness drops by 1 for every 150 turns you were gone. If it would have been hungry for more than 750 turns, it turns hostile.</li>
<li><span class="msg">You have a sad feeling for a moment, then it passes.</span> means your pet died where you could not see it.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/dog.c abuse_dog() · src/dogmove.c dog_move() · src/dog.c mon_catchup_elapsed_time()</p>
<h3>Taming</h3>
<ul>
<li>There is no limit on the number of pets. You can lead at most 2 pets on leashes. A magic whistle brings every pet on the level next to you.</li>
<li><strong>Thrown food</strong> tames dogs, cats and horses (little dog, dog, large dog, kitten, housecat, large cat, pony, horse, warhorse) if it is food they will eat. Horses eat only vegetarian food. It works on hostile ones too, including a former pet. A banana thrown at a monkey or ape tames it. At night under a full moon, a dog refuses 5 times in 6.</li>
<li><strong>Scroll of taming, spell of charm monster, magic harp:</strong> each tames monsters next to you that fail a resistance check. A scroll of taming read while confused reaches monsters up to 5 squares away.</li>
<li><strong>Never tamed:</strong> humans, shopkeepers, guards, priests, minions, demons (unless you are polymorphed into one), your quest leader, and monsters that seek the Amulet or artifacts, such as the Wizard of Yendor and quest nemeses. Taming magic calms an angry shopkeeper. The Wizard, Medusa and quest nemeses do not even become peaceful.</li>
<li>Each time a pet eats, its tameness rises by 1, up to a maximum of 20.</li>
<li>Kills made by pets give you no experience. A pet killing a peaceful monster costs you nothing.</li>
<li>Pets grow as they gain levels: little dog &rarr; dog &rarr; large dog, kitten &rarr; housecat &rarr; large cat.</li>
</ul>
<p class="src">src/dog.c tamedog() · include/mondata.h befriend_with_obj · src/read.c seffect_taming() · src/mondata.c grownups</p>
<h3>Using pets</h3>
<ul>
<li><strong>Shop theft:</strong> an item a pet carries out of a shop and drops outside is yours without paying. When a pet eats a treat you threw or dropped soon after it dropped something, it brings items to you more often. The sooner the treat, the bigger the change.</li>
<li><strong>Pet stuck in a web:</strong> each move it has a 1 in 40 chance of getting free. <code>#untrap</code> toward it frees it 1 time in 7 (<span class="msg">You extract your kitten from the web.</span>). On a failure that comes with <span class="msg">Whoops...</span>, the web has a 1 in 3 chance of spreading onto you.</li>
<li><strong>Polymorphing a pet</strong> with a wand of polymorph is permanent and picks a random monster. It stays tame. Each zap it does not resist has a 1 in 25 chance of killing it, with the usual cost of killing a pet. A pet wearing dragon scales or dragon scale mail becomes that dragon.</li>
</ul>
<p class="src">src/dogmove.c dog_eat() · src/trap.c untrap_prob() · src/trap.c try_disarm() · src/zap.c bhitm()</p>

<h2>Fighting</h2>
<ul>
<li><kbd>F</kbd> plus a direction attacks that square even if you see nothing there. <kbd>m</kbd> plus a direction moves without attacking.</li>
<li>Molds and blue and spotted jellies have speed 0 and never move. Lichens and floating eyes have speed 1. Ochre jellies have speed 3.</li>
<li>A monster attacking with a wielded weapon adds the weapon&rsquo;s damage to its attack.</li>
<li>A monster with a launcher can fire several missiles in one turn.</li>
<li>A monster with a hug attack, such as an owlbear, holds you. While held you cannot engrave. Each try to move away frees you 3 times in 40.</li>
<li>A <strong>stethoscope</strong> shows an adjacent monster&rsquo;s HP and AC. The first use on each of your moves takes no time.</li>
<li>Carrying weight slows you. Burdened cuts your speed by a quarter, Stressed by half, Strained by three quarters and Overtaxed by seven eighths.</li>
</ul>
<p class="src">src/apply.c use_stethoscope() · src/mthrowu.c monmulti() · src/allmain.c u_calc_moveamt() · src/uhitm.c mhitm_ad_phys()</p>
<h3>Waking sleeping monsters (zoos, Sokoban treasure room)</h3>
<ul>
<li>Hitting a sleeping monster wakes that monster.</li>
<li>A sleeping monster woken by your attack cries out unless it is silent: it hisses, growls, roars, screams and so on. The noise wakes monsters within &radic;(its level &times; 18) squares of it: about 4 squares for a level-1 monster, about 9 for level 5.</li>
<li><strong>Stealth</strong> (elven boots or cloak, a ring, or intrinsic): sleeping monsters never wake just because you are nearby, except ettins.</li>
<li>Without Stealth, a sleeping monster in line of sight within 10 squares wakes 1 time in 7 each time it gets a move. Dogs and <span class="g c-white">@</span> humans and elves always wake. Nymphs, leprechauns and jabberwocks wake only 1 time in 50 of that. Aggravate monster wakes them all.</li>
<li><strong>Kicking is loud.</strong> Any <kbd>#kick</kbd> wakes everything within about &radic;(XL &times; 20) squares of you: about 13 squares at XL9.</li>
</ul>
<p class="src">src/monmove.c disturb() · src/sounds.c growl() · src/mon.c wakeup() · src/mon.c wake_nearby()</p>

<h2>Hazards</h2>
<ul>
<li>A randomly generated monster has a difficulty between the level&rsquo;s depth &divide; 6 and (depth + your experience level) &divide; 2.</li>
<li>Meleeing a <span class="g c-blue">e</span> floating eye that survives the attack, hit or miss, paralyzes you 2 times in 3 if you can see it and it can see you. The paralysis lasts d(level + 1, 70) turns: 3d70 for a level-2 eye. With Wisdom 12 or less, 1 time in 4 it lasts 127 turns instead. Reflection or free action prevents it.</li>
<li>A <span class="g c-gray">e</span> gas spore explodes when it dies, for 4d6 damage on every square next to it.</li>
<li>A cursed ring, amulet or piece of armor cannot be taken off. An amulet of strangulation kills you 6 turns after you put it on unless you remove it.</li>
</ul>
<p class="src">src/makemon.c rndmonst_adj() · src/uhitm.c passive() · src/mon.c corpse_chance() · src/do_wear.c Amulet_on()</p>
<h3>Fountains</h3>
<ul>
<li>Each drink from a fountain rolls 1 to 30. On 1&ndash;9 the water refreshes you slightly. On 10&ndash;18 nothing happens.</li>
<li>The other rolls have one result each: 19 self-knowledge, 20 foul water that makes you vomit, 21 contaminated water that costs Strength and HP unless you resist poison, 22 water moccasins, 23 a water demon, 24 each uncursed item in your pack cursed with chance 1 in 5, 25 see invisible, 26 monster detection, 27 a gem, or a water nymph if the fountain has already given its gem, 28 a water nymph, 29 nearby monsters flee and 30 water gushes out around you.</li>
<li>The water demon grants a wish with chance (20 &minus; level difficulty) in 100: 19 in 100 on dungeon level 1, and none from level 20 down.</li>
<li>A magic fountain, on a roll of 10 or more with Luck 0 or more, restores your attributes and raises one.</li>
</ul>
<p class="src">src/fountain.c drinkfountain() · src/fountain.c dowaterdemon()</p>

<h2 id="eating">Eating</h2>
<ul>
<li>A corpse&rsquo;s age counts from when the monster died. An uncursed corpse can be tainted from 60 turns old, and is always tainted from 174. The threshold is 80 turns for a blessed corpse and 40 for a cursed one.</li>
<li>A tainted corpse gives food poisoning, which kills you 10 to 19 turns later unless it is cured. Sickness resistance prevents it.</li>
<li>From 40 turns old (20 if cursed, 60 if blessed), a corpse can instead make you feel sick and lose up to 8 HP.</li>
<li>Zombie and mummy corpses are already more than 100 turns old when they drop. A corpse you did not see die can be any age.</li>
<li>Lichen, lizard and acid blob corpses never rot.</li>
<li>Any other corpse, however fresh, has a 1 in 7 chance of tasting rotten. That can confuse you, blind you or knock you out for up to 10 turns, or do nothing more.</li>
<li>Other food can taste rotten the same way. Cursed food always does. Lembas wafers and cram rations never do. Other food does 1 time in 7 once it is more than 30 turns old, or 50 if blessed.</li>
<li><strong>Harmful to eat:</strong> a cockatrice, chickatrice or Medusa corpse turns you to stone at once. A were-creature corpse gives lycanthropy. Green slime starts turning you into slime. Death, Pestilence and Famine kill you.</li>
<li><strong>Harmful for most characters:</strong> eating your own race (<span class="msg">You cannibal!</span>) costs 2 to 5 Luck and gives permanent aggravate monster. Eating a dog or cat also gives permanent aggravate monster.</li>
<li><strong>Poisonous corpses</strong> (kobolds, killer bees, rabid rats and others): 4 times in 5 you lose 1&ndash;4 Strength and 1&ndash;15 HP unless you resist poison.</li>
<li><strong>Acidic corpses</strong> cost 1&ndash;15 HP unless you resist acid. They also cure stoning. See <a href="#stoning">Stoning</a>.</li>
<li><strong>Corpses that give something:</strong> floating eye (telepathy, always), blue jelly (sometimes cold resistance), tengu (teleportitis or teleport control), giants (Strength), wraith (an experience level), newt (a little magical energy). The <a href="#/monsters">Monsters</a> table lists what each corpse can give.</li>
<li>Touching a cockatrice or its corpse with bare hands turns you to stone. That includes hitting one bare-handed. See <a href="#stoning">Stoning</a>.</li>
<li>If you start eating while Satiated and your nutrition reaches 2,000, you choke to death. One time in 20 you vomit instead. A character who does not breathe always vomits instead.</li>
<li>Weak from hunger is major trouble for prayer, and Hungry is minor trouble. See <a href="#prayer">Prayer</a>.</li>
</ul>
<p class="src">src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c start_eating() · src/eat.c choke()</p>

<h2 id="lycanthropy">Lycanthropy (were-creatures)</h2>
<p>A werejackal, wererat or werewolf in animal form has a bite that passes it on: each bite that hits has a 1 in 4 chance. Magic cancellation from armor can stop it. Eating a were-creature&rsquo;s corpse also passes it on. Only the human form leaves a corpse. The message is <span class="msg">You feel feverish.</span></p>
<p>While you are not polymorphed, each turn you have a 1 in 80 chance of turning into the animal, or 1 in 60 at night. The game reads night from your computer&rsquo;s clock. The change lasts 500 to 999 turns, less if your experience level is below the animal&rsquo;s level. In animal form your armor falls off or bursts, you drop your weapon and you cannot use most items.</p>
<p class="src">src/uhitm.c mhitm_ad_were() · src/eat.c cpostfx() · src/allmain.c moveloop_core() · src/polyself.c polymon()</p>
<h3>Curing it for good</h3>
<ul>
<li><strong>Pray.</strong> Lycanthropy is major trouble, so the rules for low HP apply. See <a href="#prayer">Prayer</a>. You get <span class="msg">You feel purified.</span></li>
<li><strong>Eat a sprig of wolfsbane.</strong> It always cures. Random food is a sprig of wolfsbane 7 times in 1,000. You can eat it in animal form.</li>
<li><strong>Drink holy water</strong> (blessed water). It cures you at any alignment. A chaotic character also takes 2d6 damage from it. Unholy (cursed) water can set off a change.</li>
<li>Killing the were-creature that bit you does nothing.</li>
</ul>
<p class="src">src/pray.c fix_worst_trouble() · src/eat.c fpostfx() · src/potion.c peffect_water() · include/objects.h sprig of wolfsbane</p>
<h3>Getting back to human form right now</h3>
<ul>
<li>Every cure above also turns you back, unless a monster is next to you.</li>
<li>When the animal form runs out while a monster is next to you, you stay changed for another 200&ndash;399 turns.</li>
<li>If your HP in animal form drops to 0, you change back to human form with the HP you had before the change.</li>
<li>With polymorph control you are asked <span class="msg">Do you want to change into a jackal?</span> and can say no.</li>
<li>In animal form, <kbd>#monster</kbd> spends 10 power to summon up to 5 tame jackals, rats or wolves.</li>
</ul>
<p class="src">src/were.c you_unwere() · src/were.c you_were() · src/polyself.c rehumanize() · src/polyself.c dosummon()</p>

<h2 id="stoning">Stoning</h2>
<p>Cockatrices and chickatrices turn you to stone in two ways. One kills on the spot. The other starts a five-turn countdown, and you can act in only the first two of those turns.</p>
<p class="src">src/timeout.c stoned_dialogue()</p>
<h3>Instant</h3>
<p>There is no warning message and no turn in which to cure it:</p>
<ul>
<li>Hitting one in melee with no gloves on and nothing wielded.</li>
<li>Kicking one without boots. Gloves do not cover kicks. Kicking a cockatrice corpse barefoot is the same.</li>
<li>Picking up or wielding a cockatrice corpse without gloves (<span class="msg">Touching the cockatrice corpse is a fatal mistake.</span>).</li>
<li>Eating a cockatrice or chickatrice corpse, or Medusa&rsquo;s.</li>
</ul>
<p>Stone resistance prevents all of these, and an amulet of life saving brings you back from one.</p>
<p class="src">src/uhitm.c passive() · src/dokick.c really_kick_object() · src/pickup.c fatal_corpse_mistake() · src/eat.c cprefx()</p>
<h3>Delayed: the countdown</h3>
<p>A cockatrice&rsquo;s touch attack hisses on about a third of its hits. A hiss starts stoning 1 time in 10, or every time during a new moon. In 5.0, carrying a lizard corpse no longer protects you at new moon. Eating a cockatrice or chickatrice egg also starts the countdown. It then runs one message a turn:</p>
<table>
<thead><tr><th>Message</th><th>What it means</th></tr></thead>
<tbody>
<tr><td><span class="msg">You are slowing down.</span></td><td>The countdown has started, and you can act this turn. Intrinsic speed is gone from now on. Speed boots and the potion still work. This turn&rsquo;s movement was handed out before the message, so a fast character may still get two actions in it.</td></tr>
<tr><td><span class="msg">Your limbs are stiffening.</span></td><td>Your last turn to act. The source comment calls it &ldquo;just one move left to save oneself&rdquo;.</td></tr>
<tr><td><span class="msg">Your limbs have turned to stone.</span></td><td>You are frozen for three moves, which at normal speed is the rest of the countdown.</td></tr>
<tr><td><span class="msg">You have turned to stone.</span></td><td>Still frozen.</td></tr>
<tr><td><span class="msg">You are a statue.</span></td><td>Death at the end of this turn.</td></tr>
</tbody>
</table>
<p>Killing the cockatrice does not stop the countdown. An attack spent on it uses up one of the two turns you have.</p>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/eat.c fpostfx() · src/timeout.c stoned_dialogue()</p>
<h3>What stops it</h3>
<p>Each of these works in either of the two turns you can still act in:</p>
<ul>
<li><strong>Eating a lizard corpse or an acidic corpse</strong> (acid blob, spotted or ochre jelly, green mold, and gray ooze or brown pudding globs, among others). The cure happens on the first bite, so the turns a corpse takes to eat do not matter. An acidic corpse costs up to 15 HP unless you resist acid. Lizard and acid blob corpses never rot. Other acidic corpses do. Globs shrink instead of rotting.</li>
<li>Standing on a cockatrice or chickatrice corpse, <kbd>e</kbd> asks about the floor first: <span class="msg">There is a chickatrice corpse here; eat it?</span> Answering <kbd>n</kbd> goes on to your pack. Answering <kbd>y</kbd> is the instant kind. Blind and without gloves, <kbd>e</kbd> there touches the corpse before the question.</li>
<li><strong>Drinking a potion of acid.</strong></li>
<li><strong>Praying</strong>, if prayer is safe. Stoning is major trouble, so the rule is the same as for low HP (see <a href="#prayer">Prayer</a>). The countdown pauses while you pray.</li>
<li><strong>Casting stone to flesh</strong> at yourself.</li>
</ul>
<p class="src">src/eat.c cprefx() · src/eat.c floorfood() · src/potion.c peffect_acid() · src/zap.c zapyourself()</p>

<h2>When you die</h2>
<p>Answering yes to <span class="msg">Do you want your possessions identified?</span> shows what every unknown item you carried actually was. Restoring a saved game deletes the save file.</p>
<p class="src">src/end.c disclose() · src/restore.c dorecover()</p>
` });
