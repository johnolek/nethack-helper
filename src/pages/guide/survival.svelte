<script module lang="ts">
  export const title = "Survival";
  export const summary = "Prayer, Luck, Elbereth, pets, eating, stoning";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="_" color="gray">
<h2 id="emergencies">Emergencies</h2>
<ul>
<li>A successful prayer fixes major trouble. Every emergency here is major trouble except being held.</li>
<li><a href="#/guide/survival/prayer">Prayer</a> says when a prayer succeeds.</li>
</ul>
<h3>Low HP</h3>
<ul>
<li>No countdown runs.</li>
<li>Prayer counts HP as low at 5 or less, or at this share of your maximum HP or less:</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Experience level</th><th>Low HP</th></tr></thead>
<tbody>
<tr><td>1 to 5</td><td>a fifth of your maximum</td></tr>
<tr><td>6 to 13</td><td>a sixth</td></tr>
<tr><td>14 to 21</td><td>a seventh</td></tr>
<tr><td>22 to 29</td><td>an eighth</td></tr>
<tr><td>30</td><td>a ninth</td></tr>
</tbody>
</table>
</div>
<ul>
<li>A maximum above 15 &times; your level counts as 15 &times; your level.</li>
<li>Polymorphed: low HP does not count unless you have unchanging.</li>
<li><strong>Prayer</strong> sets your HP to its maximum.</li>
<li><strong>Healing potions:</strong> an uncursed potion of healing restores 12 to 24 HP, extra healing 20 to 48, full healing 400.</li>
<li><strong>Elbereth</strong> engraved under you scares most monsters next to you. See <a href="#/guide/survival/elbereth">Elbereth</a>.</li>
<li><strong>Stairs:</strong> only a monster next to you can follow. See <a href="#/guide/survival/leaving-a-level">Leaving a level</a>.</li>
</ul>
<p class="src">src/pray.c critically_low_hp() · src/pray.c fix_worst_trouble() · src/potion.c peffect_healing() · src/potion.c peffect_extra_healing() · src/potion.c peffect_full_healing()</p>
<h3 id="emergency-stoning">Stoning</h3>
<ul>
<li><span class="msg">You are slowing down.</span> starts a 5-turn countdown. You can act in the first 2 of those turns.</li>
<li>Standing on a cockatrice or chickatrice corpse, <kbd>e</kbd> asks about the floor first: <span class="msg">There is a chickatrice corpse here; eat it?</span>
<ul>
<li><kbd>y</kbd> eats that corpse. It turns you to stone with no countdown.</li>
<li><kbd>n</kbd> goes on to your pack.</li>
<li>Blind and without gloves, <kbd>e</kbd> there touches the corpse before the question.</li>
</ul></li>
<li><strong>Lizard corpse or acidic corpse:</strong> eating one cures on the first bite.</li>
<li><strong>Potion of acid:</strong> drinking one cures.</li>
<li><strong>Stone to flesh</strong> cast at yourself cures.</li>
<li><strong>Prayer</strong> cures.</li>
<li><a href="#/guide/survival/stoning">Stoning</a> has the countdown&rsquo;s messages and the ways it starts.</li>
</ul>
<p class="src">src/timeout.c stoned_dialogue() · src/eat.c floorfood() · src/eat.c fix_petrification() · src/potion.c peffect_acid() · src/zap.c zapyourself() · src/pray.c fix_worst_trouble()</p>
<h3>Sliming</h3>
<ul>
<li>It starts when a green slime hits you or you eat a glob of green slime.</li>
<li>You have 10 turns. The warnings run from <span class="msg">You are turning a little green.</span> to <span class="msg">You have become green slime.</span></li>
<li><strong>Fire</strong> that hits you burns the slime away: <span class="msg">The slime that covers you is burned away!</span> A scroll of fire, a fiery explosion and a monster&rsquo;s fire attack all count.</li>
<li><strong>Prayer</strong> cures.</li>
<li><strong>The spell of cure sickness</strong> cures.</li>
<li><strong>Polymorphing</strong> into a fiery form cures: <span class="msg">The slime burns away!</span></li>
</ul>
<p class="src">src/timeout.c slime_dialogue() · src/timeout.c burn_away_slime() · src/eat.c make_slimed(10L · src/pray.c The slime disappears. · src/spell.c The slime disappears! · src/polyself.c The slime burns away!</p>
<h3>Food poisoning</h3>
<ul>
<li>A tainted corpse gives it: <span class="msg">Ulch - that meat was tainted!</span> The status line shows FoodPois.</li>
<li>It kills you 10 to 19 turns later.</li>
<li>When the turns run out, a roll from 0 to 99 below your Constitution saves you at the cost of 1 Constitution.</li>
<li><strong>Prayer</strong> cures.</li>
<li><strong>Unicorn horn:</strong> applying one that is not cursed can cure. See <a href="#/guide/items/unicorn-horn">Unicorn horn</a>.</li>
<li><strong>Healing potions:</strong> a blessed potion of healing cures. So does a potion of extra healing or full healing that is not cursed.</li>
<li><strong>Holy water</strong> cures a lawful or neutral character who drinks it.</li>
<li><strong>Eucalyptus leaf:</strong> eating one that is not cursed cures.</li>
<li><strong>The spell of cure sickness</strong> cures.</li>
<li><strong>Vomiting</strong> cures food poisoning. It does not cure illness from a monster&rsquo;s attack. The status line shows that as TermIll.</li>
</ul>
<p class="src">src/eat.c eatcorpse() · src/timeout.c have recovered from your illness · src/apply.c use_unicorn_horn() · src/potion.c healup() · src/potion.c peffect_water() · src/eat.c fpostfx() · src/spell.c SPE_CURE_SICKNESS · src/eat.c vomit() · src/botl.c FoodPois</p>
<h3>Strangulation</h3>
<ul>
<li>An amulet of strangulation kills 6 turns after you put it on: <span class="msg">You find it hard to breathe.</span> then <span class="msg">You suffocate.</span></li>
<li><strong>Taking the amulet off</strong> stops it. A cursed one cannot be taken off.</li>
<li><strong>Prayer</strong> destroys the amulet: <span class="msg">Your amulet vanishes!</span></li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/timeout.c choke_dialogue() · src/pray.c fix_worst_trouble()</p>
<h3>Weak from hunger or Fainting</h3>
<ul>
<li>Weak starts at 50 nutrition. Fainting starts at most 50 turns later.</li>
<li>Each faint leaves you helpless for 10 turns or more.</li>
<li><strong>Food:</strong> anything you eat adds its nutrition.</li>
<li><strong>Prayer</strong> cures. Hungry is only minor trouble.</li>
<li><a href="#/guide/basics/hunger-in-numbers">Hunger in numbers</a> has when you starve.</li>
</ul>
<p class="src">src/eat.c newuhs() · src/eat.c gethungry() · src/pray.c in_trouble()</p>
<h3>Held or drowning</h3>
<ul>
<li>A giant eel, electric eel or kraken wraps around you on 1 hit in 10.</li>
<li>Once it holds you, its next hit drowns you at once: <span class="msg">[The monster] drowns you...</span></li>
<li>Being held is not trouble for prayer.</li>
<li><strong>Moving away</strong> pulls you free 3 tries in 40.</li>
<li><strong>Teleporting</strong> frees you.</li>
<li>Swimming or not needing to breathe prevents the drowning.</li>
<li>A greased or oilskin cloak makes it slip off. A cursed one fails 1 time in 3.</li>
<li><a href="#/guide/survival/drowning">Drowning</a> has what happens when you fall into water.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_wrap() · src/mhitu.c u_slip_free() · src/hack.c escape_from_sticky_mon() · src/teleport.c teleds() · src/pray.c in_trouble()</p>
<h3 id="emergency-lycanthropy">Lycanthropy</h3>
<ul>
<li><span class="msg">You feel feverish.</span> means you have caught it.</li>
<li>No countdown runs. You turn into the animal at random times.</li>
<li><strong>Prayer</strong> cures.</li>
<li><strong>Sprig of wolfsbane:</strong> eating one cures.</li>
<li><strong>Holy water:</strong> drinking it cures.</li>
<li><a href="#/guide/survival/lycanthropy">Lycanthropy (were-creatures)</a> has how you catch it, the change and getting back to human form.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_were() · src/were.c you_unwere() · src/pray.c fix_worst_trouble() · src/eat.c fpostfx() · src/potion.c peffect_water()</p>

<h2 id="prayer">Prayer</h2>
<ul>
<li>The prayer timeout is hidden. It starts at 300 and drops by 1 each turn.</li>
<li>A prayer is too soon when the timeout is:
<ul>
<li>above 200 with major trouble,</li>
<li>above 100 with only minor trouble,</li>
<li>above 0 with no trouble.</li>
</ul></li>
<li>A first prayer for major trouble works from about turn 100.</li>
<li>Low HP is major trouble. <a href="#/guide/survival/low-hp">Low HP</a> has the HP that counts at each level.</li>
</ul>
<p class="src">src/pray.c can_pray() · src/u_init.c u.ublesscnt = 300</p>
<h3>Prayer timeout</h3>
<ul>
<li>A successful prayer sets the timeout to a random value centered on 350:
<ul>
<li>350 or less: half the time.</li>
<li>Above 1,200: about 1 time in 18. Prayer for major trouble then waits more than 1,000 turns.</li>
<li>Crowned or a demigod: each successful prayer adds a further random amount centered on 1,000.</li>
</ul></li>
<li>In Gehennom your god cannot help.</li>
<li>Praying in Gehennom angers your god unless your alignment is above 0 and a roll from 0 to alignment &minus; 1, shifted by Luck, comes up 0.</li>
</ul>
<h4>Praying too soon</h4>
<ul>
<li>Raises the timeout by a random amount centered on 250.</li>
<li>Costs 3 Luck.</li>
<li>Angers your god.</li>
<li>A prayer also fails and angers your god when:
<ul>
<li>your Luck is below 0,</li>
<li>your alignment is below 0, or</li>
<li>your god is already angry.</li>
</ul></li>
</ul>
<p class="src">src/pray.c prayer_done() · src/pray.c pleased() · src/rnd.c rnz()</p>
<h3>Trouble</h3>
<h4>Major trouble</h4>
<ul>
<li>Turning to stone.</li>
<li>Turning to slime.</li>
<li>Being strangled.</li>
<li>Sinking in lava.</li>
<li>Food poisoning or illness.</li>
<li>Weak from hunger.</li>
<li>Standing in a harmful gas cloud.</li>
<li>Low HP.</li>
<li>Lycanthropy.</li>
<li>Overtaxed with Strength more than 3 below its maximum.</li>
<li>Walled in on all eight sides by rock, walls or boulders.</li>
<li>Cursed levitation.</li>
<li>Hands you cannot use: a welded two-handed weapon, or a welded weapon with a cursed shield.</li>
<li>A cursed blindfold.</li>
</ul>
<h4>Minor trouble</h4>
<ul>
<li>Punished with a ball and chain.</li>
<li>Cursed gauntlets of fumbling or fumble boots.</li>
<li>Other cursed worn or wielded items.</li>
<li>A cursed loadstone or luckstone in your pack.</li>
<li>A cursed saddle on your steed.</li>
<li>Temporary blindness or deafness.</li>
<li>An attribute below its maximum.</li>
<li>Wounded legs.</li>
<li>Hungry.</li>
<li>Stunned, confused or hallucinating.</li>
</ul>
<p class="src">src/pray.c in_trouble() · src/pray.c worst_cursed_item()</p>
<h3>What your god fixes</h3>
<ul>
<li>The message shows your alignment. Your god is:
<ul>
<li><span class="msg">well-pleased</span> at 14 or more,</li>
<li><span class="msg">pleased</span> at 4 to 13,</li>
<li><span class="msg">satisfied</span> below 4.</li>
</ul></li>
<li>Alignment below 4: a successful prayer fixes only your worst major trouble.</li>
<li>Alignment 0 or below: a coin flip shifted by Luck decides whether it fixes that.</li>
<li>Alignment 4 or more: the result is a roll from 1 to Luck + 2.
<ul>
<li>Away from an altar the roll is capped at 3.</li>
<li>1: fixes your worst major trouble.</li>
<li>2: fixes all major troubles.</li>
<li>3: fixes your worst trouble of either kind, then all major troubles.</li>
</ul></li>
<li>A minor trouble is fixed only when it is your worst trouble and the roll is 3 or more.
<ul>
<li>Away from an altar the chance is L &divide; (L + 2) at Luck L: 1 in 3 at Luck 1, 3 in 5 at Luck 3.</li>
<li>Luck 0: no chance away from an altar.</li>
</ul></li>
<li>Praying with no trouble at alignment 14 or more can bring a boon.</li>
</ul>
<h4>On an altar of your own alignment</h4>
<ul>
<li>The roll runs from 1 to Luck + 3, or Luck + 4 in a temple, with no cap.</li>
<li>4: fixes every trouble.</li>
<li>5 or more: can also bring a boon.</li>
</ul>
<p class="src">src/pray.c pleased() · src/pray.c fix_worst_trouble()</p>

<h2 id="luck">Luck</h2>
<ul>
<li>Luck is hidden.</li>
<li>Your own Luck: &minus;10 to 10.</li>
<li>With a luckstone&rsquo;s 3 added or subtracted: &minus;13 to 13.</li>
<li>Many random rolls go through <code>rnl()</code>. Good Luck shifts them in your favor. Bad Luck shifts them against you.</li>
</ul>
<p class="src">src/attrib.c change_luck() · src/rnd.c rnl()</p>
<h3>Luck over time</h3>
<ul>
<li>Every 600 turns, Luck moves 1 point toward its base value.</li>
<li>Carrying the Amulet of Yendor, or with your god angry: every 300 turns.</li>
<li>Base value: 0.
<ul>
<li>Full moon: +1.</li>
<li>Friday the 13th: &minus;1.</li>
<li>Killing your quest leader lowers it by 4 for the rest of the game.</li>
<li>An Archeologist wearing a fedora has it 1 higher (see <a href="#/role/archeologist">Archeologist</a>).</li>
</ul></li>
</ul>
<h4>Luckstones</h4>
<ul>
<li>A luckstone changes which Luck wears off.</li>
<li>Blessed: bad Luck wears off. Good Luck stays.</li>
<li>Cursed: good Luck wears off. Bad Luck stays.</li>
<li>Uncursed: neither wears off.</li>
<li>A luckstone&rsquo;s own Luck:
<ul>
<li>Uncursed or blessed: adds 3.</li>
<li>Cursed: subtracts 3.</li>
<li>It works only in your main inventory. Inside a bag it does nothing.</li>
<li>Mines&rsquo; End always has one.</li>
</ul></li>
</ul>
<p class="src">src/timeout.c nh_timeout() · src/attrib.c set_moreluck() · src/attrib.c stone_luck() · dat/minend-1.lua luckstone</p>
<h3>Raising Luck</h3>
<h4>Gems thrown to a unicorn of your alignment</h4>
<ul>
<li>White is lawful, gray neutral, black chaotic.</li>
<li>Gem whose type you have identified: +5.</li>
<li>Gem whose type you have named with <kbd>#name</kbd>, or that has its own name: +2.</li>
<li>Unknown real gem: +1.</li>
<li>Glass: nothing.</li>
<li>Unicorn of another alignment: a random &minus;3 to +3 for an identified gem, &minus;1 to +1 for any other real gem.</li>
</ul>
<h4>Sacrifice (<kbd>#offer</kbd>) at an altar of your alignment</h4>
<ul>
<li>A corpse is worth its monster&rsquo;s difficulty + 1 if it died no more than 50 turns ago.</li>
<li>An acid blob corpse counts at any age.</li>
<li>The sacrifice does the first of these that applies:
<ul>
<li>God angry: reduces the anger.</li>
<li>Alignment negative: raises your alignment.</li>
<li>Prayer timeout above 0: lowers the timeout.</li>
<li>None of those: may give you an artifact. If not, it raises Luck (<span class="msg">You glimpse a four-leaf clover at your feet.</span>).</li>
</ul></li>
<li>Luck gained from a sacrifice: value &times; 10 &divide; 48, rounded down.
<ul>
<li>+1 for values 5&ndash;9, +2 for 10&ndash;14, +3 for 15&ndash;19, +4 for 20&ndash;23, +5 for 24&ndash;28.</li>
<li>Value under 5: nothing.</li>
<li>A sacrifice cannot raise your Luck above the corpse&rsquo;s value.</li>
<li>Reaching Luck 10 takes a monster of difficulty 9 or more.</li>
</ul></li>
</ul>
<p class="src">src/dothrow.c gem_accept() · src/pray.c sacrifice_value() · src/pray.c offer_corpse()</p>
<h3>Losing Luck</h3>
<ul>
<li>Praying too soon: &minus;3.</li>
<li>Killing a unicorn of your alignment: &minus;5 (<span class="msg">You feel guilty...</span>).</li>
<li>Killing a peaceful human as a lawful or neutral character: &minus;2 (<span class="msg">You murderer!</span>). You also lose intrinsic telepathy.</li>
<li>Killing any peaceful monster, a murdered human included: &minus;1 half the time.</li>
<li>Killing your pet: &minus;1.</li>
<li>Killing your quest leader: &minus;20.</li>
<li>Killing one of the leader&rsquo;s guardians: &minus;4.</li>
<li>Breaking a mirror: &minus;2.</li>
<li>Each Sokoban cheat (squeezing past a boulder, destroying one, reading a scroll of earth): &minus;1.</li>
<li>Eating your own race: see <a href="#eating">Eating</a>.</li>
</ul>
<p class="src">src/mon.c xkilled() · src/pray.c prayer_done() · src/dothrow.c breakobj() · src/trap.c sokoban_guilt()</p>

<h2 id="elbereth">Elbereth</h2>
<ul>
<li><kbd>E</kbd> then <kbd>-</kbd> writes in the dust with your fingers.</li>
<li>The engraving must read <code>Elbereth</code> and nothing else.</li>
<li>Upper and lower case both count.</li>
<li>While you stand on it, a monster next to you that respects it becomes scared and flees.</li>
<li>A scared monster does not attack you.</li>
<li>A scared monster with nowhere to move attacks you.</li>
<li>A monster that is not next to you is not scared. It can shoot, zap, breathe or cast at you.</li>
<li><strong>Ignored by:</strong> <span class="g c-white">@</span> humans and elves, minotaurs, shopkeepers, vault guards, blind monsters, peaceful monsters, unique monsters, the Riders, Angels and lawful minions.</li>
<li>No effect in Gehennom, on the Elemental Planes or on the Astral Plane.</li>
<li>You cannot engrave while engulfed, levitating, or held by a monster with a hug attack such as an owlbear.</li>
</ul>
<h3>Attacking from an Elbereth square</h3>
<ul>
<li>These apply when the monster you attack respects Elbereth.</li>
<li>Erases the engraving, a burned one included (<span class="msg">You feel like a hypocrite.</span>).</li>
<li>Costs 5 alignment, or 1 to 5 if your alignment is 5 or less.</li>
<li>Melee, thrown and fired objects, wands and attack spells all count.</li>
<li>Attacking a peaceful monster from the square does the same.</li>
<li>Attacking a hostile monster that ignores Elbereth does neither.</li>
</ul>
<p class="src">src/monmove.c onscary() · src/monmove.c dochug() · src/mon.c setmangry() · src/engrave.c can_reach_floor()</p>
<h3>Smudging</h3>
<ul>
<li>A dust engraving under you smudges when you:
<ul>
<li>fight in melee,</li>
<li>throw or fire,</li>
<li>kick,</li>
<li>apply a polearm, grappling hook or pick-axe.</li>
</ul></li>
<li>Walking onto or off a dust engraving smudges up to 5 letters.</li>
<li>Each turn, up to 3 letters under you smudge with chance 1 in (40 + 3 &times; Dexterity).</li>
<li>Being hit by a monster does not smudge it.</li>
<li>A burned engraving (wand of fire or lightning) smudges from none of these, except on ice.</li>
<li>Other engravings cut into the floor smudge rarely.</li>
<li><kbd>:</kbd> shows what is written on the floor now.</li>
</ul>
<p class="src">src/engrave.c wipe_engr_at() · src/engrave.c u_wipe_engr() · src/hack.c maybe_smudge_engr() · src/allmain.c moveloop_core()</p>

<h2>Leaving a level</h2>
<ul>
<li>Taking the stairs brings along a monster next to you if it is:
<ul>
<li>your pet,</li>
<li>your steed, or</li>
<li>a monster that follows you between levels and is not fleeing.</li>
</ul></li>
<li>Every other monster stays on the level.</li>
<li>A pet next to you stays behind while it is eating or stuck in a trap.</li>
<li>Teleportation does not work on Sokoban levels.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/mondata.c levl_follower() · dat/soko1-1.lua noteleport</p>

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
<li><span class="g c-gray">#</span> is a corridor.</li>
<li><span class="g c-brown">+</span> is a door or a spellbook.</li>
<li><span class="g c-white">&gt;</span> is a staircase down.</li>
<li>An object lying on the stairs hides the <span class="g c-white">&gt;</span>.</li>
<li>Secret doors and secret corridors look like wall or rock until searching finds them.</li>
<li>The Gnomish Mines branch off from dungeon level 2, 3 or 4. That level has a second staircase down.</li>
<li><kbd>Ctrl</kbd>+<kbd>D</kbd> kicks.</li>
<li>A kick can break open a locked door.</li>
<li>Breaking a shop door makes the shopkeeper demand payment.</li>
<li>A shopkeeper you cannot pay, or refuse to pay, gets angry.</li>
<li>A count before <kbd>s</kbd> searches for that many turns: <kbd>2</kbd><kbd>0</kbd><kbd>s</kbd> searches for 20 turns.</li>
<li>With <code>number_pad</code> on: <kbd>n</kbd><kbd>2</kbd><kbd>0</kbd><kbd>s</kbd>.</li>
</ul>
<p class="src">dat/dungeon.lua The Gnomish Mines · src/dokick.c kick_door() · src/shk.c pay_for_damage()</p>

<h2>Pets</h2>
<h3>Your pet</h3>
<ul>
<li>A pet takes the stairs with you only if it is next to you when you leave. See <a href="#leaving-a-level">Leaving a level</a>.</li>
<li>A pet steps <span class="msg">reluctantly</span> onto a square that holds a cursed object.</li>
<li>Walking into a pet swaps places with it.</li>
<li><span class="msg">You have a sad feeling for a moment, then it passes.</span> Your pet died where you could not see it.</li>
</ul>
<h4>Hitting your pet</h4>
<ul>
<li>Each hit lowers its tameness by 1.</li>
<li>With aggravate monster or Conflict, each hit halves it.</li>
<li>At tameness 0 it is no longer tame.</li>
<li>Killing it costs 15 alignment and 1 Luck.</li>
</ul>
<h4>What a pet attacks</h4>
<ul>
<li>A pet attacks monsters next to it on its own.</li>
<li>At full HP it attacks monsters up to 2 levels above its own.</li>
<li>The lower its HP, the lower the levels it attacks.</li>
<li>It skips floating eyes 9 times in 10.</li>
<li>It skips cockatrices unless it resists stoning.</li>
<li>It skips anything whose passive attack could kill it.</li>
</ul>
<h4>A pet left on another level</h4>
<ul>
<li>It is frozen in time until you return. Then it catches up.</li>
<li>Tameness drops by 1 for every 150 turns you were gone.</li>
<li>Hungry for more than 750 of those turns: it turns hostile.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/dog.c abuse_dog() · src/dogmove.c dog_move() · src/dog.c mon_catchup_elapsed_time()</p>
<h3>Taming</h3>
<ul>
<li>There is no limit on the number of pets.</li>
<li>You can lead at most 2 pets on leashes.</li>
<li>A magic whistle brings every pet on the level next to you.</li>
<li>Each time a pet eats, its tameness rises by 1, to a maximum of 20.</li>
<li>Kills made by pets give you no experience.</li>
<li>A pet killing a peaceful monster costs you nothing.</li>
<li>Pets grow as they gain levels: little dog &rarr; dog &rarr; large dog, kitten &rarr; housecat &rarr; large cat.</li>
</ul>
<h4>Thrown food</h4>
<ul>
<li>Thrown food tames dogs, cats and horses (little dog, dog, large dog, kitten, housecat, large cat, pony, horse, warhorse) if it is food they will eat.</li>
<li>Horses eat only vegetarian food.</li>
<li>It works on hostile ones, a former pet included.</li>
<li>A banana thrown at a monkey or ape tames it.</li>
<li>At night under a full moon, a dog refuses 5 times in 6.</li>
</ul>
<h4>Scroll of taming, spell of charm monster, magic harp</h4>
<ul>
<li>Each tames monsters next to you that fail a resistance check.</li>
<li>A scroll of taming read while confused reaches monsters up to 5 squares away.</li>
</ul>
<h4>Never tamed</h4>
<ul>
<li>Humans, shopkeepers, guards, priests and minions.</li>
<li>Demons, unless you are polymorphed into one.</li>
<li>Your quest leader.</li>
<li>Monsters that seek the Amulet or artifacts, such as the Wizard of Yendor and quest nemeses.</li>
<li>Taming magic calms an angry shopkeeper.</li>
<li>The <a href="#/monster/wizard-of-yendor">Wizard</a>, Medusa and quest nemeses do not become peaceful either.</li>
</ul>
<p class="src">src/dog.c tamedog() · include/mondata.h befriend_with_obj · src/read.c seffect_taming() · src/mondata.c grownups</p>
<h3>Using pets</h3>
<h4>Shop theft</h4>
<ul>
<li>An item a pet carries out of a shop and drops outside is yours without paying.</li>
<li>A pet brings items to you more often after it eats a treat you threw or dropped soon after it dropped something.</li>
<li>The sooner the treat, the bigger the change.</li>
</ul>
<h4>Pet stuck in a web</h4>
<ul>
<li>Each move it gets free 1 time in 40.</li>
<li><code>#untrap</code> toward it frees it 1 time in 7 (<span class="msg">You extract your kitten from the web.</span>).</li>
<li>On a failure with <span class="msg">Whoops...</span>, the web spreads onto you 1 time in 3.</li>
</ul>
<h4>Polymorphing a pet</h4>
<ul>
<li>Polymorphing a pet with a wand of polymorph is permanent and picks a random monster.</li>
<li>It stays tame.</li>
<li>Each zap it does not resist kills it 1 time in 25, at the cost of killing a pet.</li>
<li>A pet wearing dragon scales or dragon scale mail becomes that dragon.</li>
</ul>
<p class="src">src/dogmove.c dog_eat() · src/trap.c untrap_prob() · src/trap.c try_disarm() · src/zap.c bhitm()</p>

<h2>Fighting</h2>
<ul>
<li><kbd>F</kbd> plus a direction attacks that square even if you see nothing there.</li>
<li><kbd>m</kbd> plus a direction moves without attacking.</li>
<li>A monster attacking with a wielded weapon adds the weapon&rsquo;s damage to its attack.</li>
<li>A monster with a launcher can fire several missiles in one turn.</li>
<li>A monster with a hug attack, such as an owlbear, holds you.
<ul>
<li>While held you cannot engrave.</li>
<li>Each try to move away frees you 3 times in 40.</li>
</ul></li>
<li>A <strong>stethoscope</strong> shows an adjacent monster&rsquo;s HP and AC.
<ul>
<li>The first use on each of your moves takes no time.</li>
</ul></li>
</ul>
<h3>Slow monsters</h3>
<ul>
<li>Speed 0, never move: molds, blue jellies, spotted jellies.</li>
<li>Speed 1: lichens, floating eyes.</li>
<li>Speed 3: ochre jellies.</li>
</ul>
<h3>Carrying weight cuts your speed</h3>
<ul>
<li>Burdened: by a quarter.</li>
<li>Stressed: by half.</li>
<li>Strained: by three quarters.</li>
<li>Overtaxed: by seven eighths.</li>
</ul>
<p class="src">src/apply.c use_stethoscope() · src/mthrowu.c monmulti() · src/allmain.c u_calc_moveamt() · src/uhitm.c mhitm_ad_phys()</p>
<h3>Waking sleeping monsters (zoos, Sokoban treasure room)</h3>
<ul>
<li>Hitting a sleeping monster wakes it.</li>
<li>A sleeping monster woken by your attack cries out (hisses, growls, roars, screams) unless it is silent.
<ul>
<li>The noise wakes monsters within &radic;(its level &times; 18) squares of it.</li>
<li>About 4 squares for a level-1 monster, about 9 for level 5.</li>
</ul></li>
<li><strong>Stealth</strong> (elven boots or cloak, a ring, or intrinsic): sleeping monsters other than ettins do not wake because you are nearby.</li>
<li><strong>Kicking is loud.</strong> Any <kbd>#kick</kbd> wakes everything within about &radic;(XL &times; 20) squares of you: about 13 squares at XL9.</li>
</ul>
<h4>Without Stealth</h4>
<ul>
<li>A sleeping monster in line of sight within 10 squares wakes 1 time in 7 each time it gets a move.</li>
<li>Dogs and <span class="g c-white">@</span> humans and elves always wake.</li>
<li>Nymphs, leprechauns and jabberwocks wake 1 time in 50 of that.</li>
<li>Aggravate monster wakes them all.</li>
</ul>
<p class="src">src/monmove.c disturb() · src/sounds.c growl() · src/mon.c wakeup() · src/mon.c wake_nearby()</p>

<h2>Hazards</h2>
<ul>
<li>A randomly generated monster has a difficulty between the level&rsquo;s depth &divide; 6 and (depth + your experience level) &divide; 2.</li>
<li>Meleeing a <span class="g c-blue">e</span> floating eye that survives the attack, hit or miss, paralyzes you 2 times in 3 if you can see it and it can see you.
<ul>
<li>The paralysis lasts d(level + 1, 70) turns: 3d70 for a level-2 eye.</li>
<li>With Wisdom 12 or less, 1 time in 4 it lasts 127 turns instead.</li>
<li>Reflection or free action prevents it.</li>
</ul></li>
<li>A <span class="g c-gray">e</span> gas spore explodes when it dies, for 4d6 damage on every square next to it.</li>
<li>A cursed ring, amulet or piece of armor cannot be taken off.</li>
</ul>
<p class="src">src/makemon.c rndmonst_adj() · src/uhitm.c passive() · src/mon.c corpse_chance() · src/do_wear.c cursed()</p>
<h3>Fountains</h3>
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
<tr><td>24</td><td>Each uncursed item in your pack is cursed with chance 1 in 5.</td></tr>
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
<li>The water demon grants a wish with chance (20 &minus; level difficulty) in 100: 19 in 100 on dungeon level 1, none from level 20 down.</li>
<li>A magic fountain, on a roll of 10 or more with Luck 0 or more, restores your attributes and raises one.</li>
</ul>
<p class="src">src/fountain.c drinkfountain() · src/fountain.c dowaterdemon()</p>

<h2 id="eating">Eating</h2>
<ul>
<li>A corpse&rsquo;s age counts from when the monster died.</li>
</ul>
<h3>Tainted corpses</h3>
<ul>
<li>An uncursed corpse can be tainted from 60 turns old, and is always tainted from 174.</li>
<li>The threshold is 80 turns for a blessed corpse and 40 for a cursed one.</li>
<li>A tainted corpse gives food poisoning. See <a href="#/guide/survival/food-poisoning">Food poisoning</a>.</li>
<li>Sickness resistance prevents it.</li>
<li>From 40 turns old (20 if cursed, 60 if blessed), a corpse can instead make you feel sick and lose up to 8 HP.</li>
<li>Zombie and mummy corpses are more than 100 turns old when they drop.</li>
<li>A corpse you did not see die can be any age.</li>
<li>Lichen, lizard and acid blob corpses never rot.</li>
</ul>
<h3>Rotten food</h3>
<ul>
<li>Any corpse except lichen, lizard and acid blob, however fresh, tastes rotten 1 time in 7.</li>
<li>That can confuse you, blind you or knock you out for up to 10 turns, or do nothing more.</li>
<li>Other food can taste rotten the same way:
<ul>
<li>Cursed food: always.</li>
<li>Lembas wafers and cram rations: never.</li>
<li>Other food: 1 time in 7 once it is more than 30 turns old, or 50 if blessed.</li>
</ul></li>
</ul>
<h3>Harmful to eat</h3>
<ul>
<li>A cockatrice, chickatrice or Medusa corpse turns you to stone at once.</li>
<li>A were-creature corpse gives lycanthropy.</li>
<li>Green slime starts turning you into slime.</li>
<li><a href="#/monster/death">Death</a>, Pestilence and Famine kill you.</li>
<li><strong>Poisonous corpses</strong> (kobolds, killer bees, rabid rats and others): 4 times in 5 you lose 1&ndash;4 Strength and 1&ndash;15 HP unless you resist poison.</li>
<li><strong>Acidic corpses</strong> cost 1&ndash;15 HP unless you resist acid.
<ul>
<li>They cure stoning. See <a href="#stoning">Stoning</a>.</li>
</ul></li>
<li>Touching a cockatrice or its corpse with bare hands, or hitting one bare-handed, turns you to stone. See <a href="#stoning">Stoning</a>.</li>
</ul>
<h3>Harmful for most characters</h3>
<ul>
<li>Eating your own race (<span class="msg">You cannibal!</span>) costs 2 to 5 Luck and gives permanent aggravate monster.</li>
<li>Eating a dog or cat gives permanent aggravate monster.</li>
</ul>
<h3>Corpses that give something</h3>
<ul>
<li>Floating eye: telepathy, always.</li>
<li>Blue jelly: sometimes cold resistance.</li>
<li>Tengu: teleportitis or teleport control.</li>
<li>Giants: Strength.</li>
<li>Wraith: an experience level.</li>
<li>Newt: a little magical energy.</li>
<li>The <a href="#/monsters">Monsters</a> table lists what each corpse can give.</li>
</ul>
<h3>Choking</h3>
<ul>
<li>If you start eating while Satiated and your nutrition reaches 2,000, you choke to death.</li>
<li>One time in 20 you vomit instead.</li>
<li>A character who does not breathe always vomits instead.</li>
</ul>
<p class="src">src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c start_eating() · src/eat.c choke()</p>

<h2 id="lycanthropy">Lycanthropy (were-creatures)</h2>
<h3>Catching it</h3>
<ul>
<li>A werejackal, wererat or werewolf in animal form passes it on 1 time in 4 with each bite that hits.</li>
<li>Magic cancellation from armor can stop it.</li>
<li>Eating a were-creature&rsquo;s corpse also passes it on.</li>
<li>Only the human form leaves a corpse.</li>
<li>The message is <span class="msg">You feel feverish.</span></li>
</ul>
<h3>Changing</h3>
<ul>
<li>While you are not polymorphed, each turn you turn into the animal 1 time in 80, or 1 in 60 at night.</li>
<li>The game reads night from your computer&rsquo;s clock.</li>
<li>The change lasts 500 to 999 turns, less if your experience level is below the animal&rsquo;s level.</li>
<li>In animal form your armor falls off or bursts, you drop your weapon and you cannot use most items.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_were() · src/eat.c cpostfx() · src/allmain.c moveloop_core() · src/polyself.c polymon()</p>
<h3>Curing it for good</h3>
<ul>
<li>Killing the were-creature that bit you does nothing.</li>
</ul>
<h4>Pray</h4>
<ul>
<li>Lycanthropy is major trouble, under the same rules as low HP. See <a href="#prayer">Prayer</a>.</li>
<li>You get <span class="msg">You feel purified.</span></li>
</ul>
<h4>Eat a sprig of wolfsbane</h4>
<ul>
<li>It always cures.</li>
<li>Random food is a sprig of wolfsbane 7 times in 1,000.</li>
<li>You can eat it in animal form.</li>
</ul>
<h4>Drink holy water</h4>
<ul>
<li>Drink holy water (blessed water).</li>
<li>It cures you at any alignment.</li>
<li>A chaotic character also takes 2d6 damage from it.</li>
<li>Unholy (cursed) water can set off a change.</li>
</ul>
<p class="src">src/pray.c fix_worst_trouble() · src/eat.c fpostfx() · src/potion.c peffect_water() · include/objects.h sprig of wolfsbane</p>
<h3>Getting back to human form right now</h3>
<ul>
<li>Every cure above also turns you back, unless a monster is next to you.</li>
<li>If the animal form runs out while a monster is next to you, you stay changed for another 200&ndash;399 turns.</li>
<li>At 0 HP in animal form you change back to human form with the HP you had before the change.</li>
<li>With polymorph control you are asked <span class="msg">Do you want to change into a jackal?</span> and can say no.</li>
<li>In animal form, <kbd>#monster</kbd> spends 10 power to summon up to 5 tame jackals, rats or wolves.</li>
</ul>
<p class="src">src/were.c you_unwere() · src/were.c you_were() · src/polyself.c rehumanize() · src/polyself.c dosummon()</p>

<h2 id="stoning">Stoning</h2>
<ul>
<li>Cockatrices and chickatrices turn you to stone in two ways.</li>
<li>One kills on the spot.</li>
<li>The other starts a five-turn countdown. You can act in the first two of those turns.</li>
</ul>
<p class="src">src/timeout.c stoned_dialogue()</p>
<h3>Instant</h3>
<p>No warning message and no turn in which to cure it:</p>
<ul>
<li>Hitting one in melee with no gloves on and nothing wielded.</li>
<li>Kicking one without boots.
<ul>
<li>Gloves do not cover kicks.</li>
<li>Kicking a cockatrice corpse barefoot is the same.</li>
</ul></li>
<li>Picking up or wielding a cockatrice corpse without gloves (<span class="msg">Touching the cockatrice corpse is a fatal mistake.</span>).</li>
<li>Eating a cockatrice or chickatrice corpse, or Medusa&rsquo;s.</li>
</ul>
<ul>
<li>Stone resistance prevents all of these.</li>
<li>An amulet of life saving brings you back from one.</li>
</ul>
<p class="src">src/uhitm.c passive() · src/dokick.c really_kick_object() · src/pickup.c fatal_corpse_mistake() · src/eat.c cprefx()</p>
<h3>Delayed: the countdown</h3>
<ul>
<li>A cockatrice&rsquo;s touch attack hisses on about a third of its hits.</li>
<li>A hiss starts stoning 1 time in 10, or every time during a new moon.</li>
<li>In 5.0, carrying a lizard corpse no longer protects you at new moon.</li>
<li>Eating a cockatrice or chickatrice egg also starts the countdown.</li>
</ul>
<p>The countdown shows one message a turn:</p>
<div class="table-wrap">
<table>
<thead><tr><th>Message</th><th>What it means</th></tr></thead>
<tbody>
<tr><td><span class="msg">You are slowing down.</span></td><td>The countdown has started. You can act this turn. Intrinsic speed is gone from now on. Speed boots and the potion still work. This turn&rsquo;s movement was handed out before the message, so a fast character may get two actions in it.</td></tr>
<tr><td><span class="msg">Your limbs are stiffening.</span></td><td>Your last turn to act. The source comment calls it &ldquo;just one move left to save oneself&rdquo;.</td></tr>
<tr><td><span class="msg">Your limbs have turned to stone.</span></td><td>Frozen for three moves. At normal speed that is the rest of the countdown.</td></tr>
<tr><td><span class="msg">You have turned to stone.</span></td><td>Still frozen.</td></tr>
<tr><td><span class="msg">You are a statue.</span></td><td>Death at the end of this turn.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Killing the cockatrice does not stop the countdown.</li>
<li>An attack spent on it uses up one of the two turns you have.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/eat.c fpostfx() · src/timeout.c stoned_dialogue()</p>
<h3>What stops it</h3>
<p>Each works in either of the two turns you can act in:</p>
<ul>
<li><strong>Drinking a potion of acid.</strong></li>
<li><strong>Casting stone to flesh</strong> at yourself.</li>
</ul>
<h4>Eating a lizard corpse or an acidic corpse</h4>
<ul>
<li>Acidic corpses include acid blob, spotted or ochre jelly, green mold, and gray ooze or brown pudding globs.</li>
<li>The cure happens on the first bite. The turns a corpse takes to eat do not matter.</li>
<li>An acidic corpse costs up to 15 HP unless you resist acid.</li>
<li>Lizard and acid blob corpses never rot. Other acidic corpses do.</li>
<li>Globs shrink instead of rotting.</li>
</ul>
<h4>Praying</h4>
<ul>
<li>Praying, if prayer is safe.</li>
<li>Stoning is major trouble, under the same rule as low HP (see <a href="#prayer">Prayer</a>).</li>
<li>The countdown pauses while you pray.</li>
</ul>
<p class="src">src/eat.c cprefx() · src/potion.c peffect_acid() · src/zap.c zapyourself()</p>

<h2>Drowning</h2>
<ul>
<li>Falling into water wets everything you carry. Scrolls can blank, potions can dilute and iron can rust.</li>
<li>With teleportitis you may teleport out. It works with teleport control, and otherwise depends on Luck.</li>
<li>Otherwise you crawl to a dry square next to you. If you carry too much you drop gear to make it: <span class="msg">You dump some of your gear to lose weight...</span></li>
<li>With no dry square to reach, or if you cannot move, you drown.</li>
<li>Swimming, or not needing to breathe, keeps you alive in the water.</li>
</ul>
<p class="src">src/trap.c drown()</p>

<h2>Level drain</h2>
<ul>
<li>A draining hit takes one experience level: <span class="msg">Goodbye level 8.</span></li>
<li>You lose the hit points and energy that level gave you, and any intrinsic it gave.</li>
<li>At level 1 it kills.</li>
<li>Drain resistance prevents it.</li>
<li>A potion of restore ability brings back one lost level, or all of them if blessed. A blessed potion of full healing brings back one.</li>
</ul>
<p class="src">src/exper.c losexp() · src/potion.c peffect_restore_ability() · src/potion.c peffect_full_healing()</p>

<h2>When you die</h2>
<ul>
<li>Answering yes to <span class="msg">Do you want your possessions identified?</span> shows what every unknown item you carried was.</li>
<li>Restoring a saved game deletes the save file.</li>
</ul>
<p class="src">src/end.c disclose() · src/restore.c dorecover()</p>
</GuidePage>