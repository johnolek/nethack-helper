<script module lang="ts">
  export const title = "Survival";
  export const summary = "Emergencies, prayer, Luck, Elbereth, pets, eating, stoning";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="_" color="gray">
  {#snippet lead()}What to do when something is about to kill you, and how prayer, Luck, Elbereth, pets and food work.{/snippet}

<h2 id="emergencies">Emergencies</h2>
<ul>
<li>A successful prayer fixes major trouble. Every emergency in this section except being held is major trouble.</li>
<li><a href="#/guide/survival/prayer">Prayer</a> says when a prayer succeeds.</li>
</ul>
<h3>Low HP</h3>
<ul>
<li>Low HP runs no countdown.</li>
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
<li>A maximum above 15 &times; your experience level counts as 15 &times; your experience level.</li>
<li>While you are polymorphed, low HP does not count unless you have unchanging.</li>
<li><strong>Prayer</strong> sets your HP to its maximum.</li>
<li>An uncursed <strong>potion of healing</strong> restores 12 to 24 HP. Extra healing restores 20 to 48 and full healing restores 400.</li>
<li><strong>Elbereth</strong> engraved under you scares most monsters next to you. See <a href="#/guide/survival/elbereth">Elbereth</a>.</li>
<li>Only a monster next to you can follow you on the <strong>stairs</strong>. See <a href="#/guide/survival/leaving-a-level">Leaving a level</a>.</li>
</ul>
<p class="src">src/pray.c critically_low_hp() · src/pray.c fix_worst_trouble() · src/potion.c peffect_healing() · src/potion.c peffect_extra_healing() · src/potion.c peffect_full_healing()</p>
<h3 id="emergency-stoning">Stoning</h3>
<ul>
<li><span class="msg">You are slowing down.</span> starts a 5-turn countdown. You can act in the first 2 of those turns.</li>
<li>When you stand on a cockatrice or chickatrice corpse, <kbd>e</kbd> asks about the floor first: <span class="msg">There is a chickatrice corpse here; eat it?</span>
<ul>
<li><kbd>y</kbd> eats that corpse. It turns you to stone with no countdown.</li>
<li><kbd>n</kbd> goes on to your pack.</li>
<li>If you are blind and wear no gloves, <kbd>e</kbd> there touches the corpse before the question.</li>
</ul></li>
<li>Eating a <strong>lizard corpse or an acidic corpse</strong> cures on the first bite.</li>
<li>Drinking a <strong>potion of acid</strong> cures.</li>
<li><strong>Stone to flesh</strong> cast at yourself cures.</li>
<li><strong>Prayer</strong> cures.</li>
<li><a href="#/guide/survival/stoning">Stoning</a> has the countdown&rsquo;s messages and the ways it starts.</li>
</ul>
<p class="src">src/timeout.c stoned_dialogue() · src/eat.c floorfood() · src/eat.c fix_petrification() · src/potion.c peffect_acid() · src/zap.c zapyourself() · src/pray.c fix_worst_trouble()</p>
<h3>Sliming</h3>
<ul>
<li>Sliming starts when a green slime hits you or you eat a glob of green slime.</li>
<li>You have 10 turns. The warnings run from <span class="msg">You are turning a little green.</span> to <span class="msg">You have become green slime.</span></li>
<li><strong>Fire</strong> that hits you burns the slime away: <span class="msg">The slime that covers you is burned away!</span> A scroll of fire, a fiery explosion and a monster&rsquo;s fire attack all count.</li>
<li><strong>Prayer</strong> cures.</li>
<li><strong>The spell of cure sickness</strong> cures.</li>
<li><strong>Polymorphing</strong> into a fiery form cures: <span class="msg">The slime burns away!</span></li>
</ul>
<p class="src">src/timeout.c slime_dialogue() · src/timeout.c burn_away_slime() · src/eat.c make_slimed(10L · src/pray.c The slime disappears. · src/spell.c The slime disappears! · src/polyself.c The slime burns away!</p>
<h3>Food poisoning</h3>
<ul>
<li>A tainted corpse gives food poisoning: <span class="msg">Ulch - that meat was tainted!</span> The status line shows FoodPois.</li>
<li>Food poisoning kills you 10 to 19 turns later.</li>
<li>When the turns run out, a roll from 0 to 99 below your Constitution saves you at the cost of 1 Constitution.</li>
<li><strong>Prayer</strong> cures.</li>
<li>Applying a <strong>unicorn horn</strong> that is not cursed can cure. See <a href="#/guide/items/unicorn-horn">Unicorn horn</a>.</li>
<li>A <span class="blessed">blessed</span> <strong>potion of healing</strong> cures. So does a potion of extra healing or full healing that is not cursed.</li>
<li><strong>Holy water</strong> cures a lawful or neutral character who drinks it.</li>
<li>Eating a <strong>eucalyptus leaf</strong> that is not cursed cures.</li>
<li><strong>The spell of cure sickness</strong> cures.</li>
<li><strong>Vomiting</strong> cures food poisoning. It does not cure illness from a monster&rsquo;s attack. The status line shows that as TermIll.</li>
</ul>
<p class="src">src/eat.c eatcorpse() · src/timeout.c have recovered from your illness · src/apply.c use_unicorn_horn() · src/potion.c healup() · src/potion.c peffect_water() · src/eat.c fpostfx() · src/spell.c SPE_CURE_SICKNESS · src/eat.c vomit() · src/botl.c FoodPois</p>
<h3>Strangulation</h3>
<ul>
<li>An amulet of strangulation kills 6 turns after you put it on: <span class="msg">You find it hard to breathe.</span> then <span class="msg">You suffocate.</span></li>
<li><strong>Taking the amulet off</strong> stops it. A <span class="cursed">cursed</span> one cannot be taken off.</li>
<li><strong>Prayer</strong> destroys the amulet: <span class="msg">Your amulet vanishes!</span></li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/timeout.c choke_dialogue() · src/pray.c fix_worst_trouble()</p>
<h3>Weak from hunger or Fainting</h3>
<ul>
<li>Weak starts at 50 nutrition. Fainting starts at most 50 turns later.</li>
<li>Each faint leaves you helpless for 10 turns or more.</li>
<li>Anything you <strong>eat</strong> adds its nutrition.</li>
<li><strong>Prayer</strong> cures. Hungry is only minor trouble.</li>
<li><a href="#/guide/survival/hunger-in-numbers">Hunger in numbers</a> has when you starve.</li>
</ul>
<p class="src">src/eat.c newuhs() · src/eat.c gethungry() · src/pray.c in_trouble()</p>
<h3>Held or drowning</h3>
<ul>
<li>A giant eel, electric eel or kraken wraps around you on 10% of its hits.</li>
<li>Once it holds you, its next hit drowns you at once: <span class="msg">[The monster] drowns you...</span></li>
<li>Prayer does not count being held as trouble.</li>
<li><strong>Moving away</strong> pulls you free 7.5% of the time.</li>
<li><strong>Teleporting</strong> frees you.</li>
<li>Swimming or not needing to breathe prevents the drowning.</li>
<li>A greased or oilskin cloak makes the monster slip off. A <span class="cursed">cursed</span> one fails 33% of the time.</li>
<li><a href="#/guide/survival/drowning">Drowning</a> has what happens when you fall into water.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_wrap() · src/mhitu.c u_slip_free() · src/hack.c escape_from_sticky_mon() · src/teleport.c teleds() · src/pray.c in_trouble()</p>
<h3 id="emergency-lycanthropy">Lycanthropy</h3>
<ul>
<li><span class="msg">You feel feverish.</span> means you have caught it.</li>
<li>Lycanthropy runs no countdown. You turn into the animal at random times.</li>
<li><strong>Prayer</strong> cures.</li>
<li>Eating a <strong>sprig of wolfsbane</strong> cures.</li>
<li>Drinking <strong>holy water</strong> cures.</li>
<li><a href="#/guide/survival/lycanthropy">Lycanthropy (were-creatures)</a> has how you catch it, the change and getting back to human form.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_were() · src/were.c you_unwere() · src/pray.c fix_worst_trouble() · src/eat.c fpostfx() · src/potion.c peffect_water()</p>

<h2 id="prayer">Prayer</h2>
<ul>
<li>A prayer is too soon when the timeout is:
<ul>
<li>above 200 with major trouble,</li>
<li>above 100 with only minor trouble,</li>
<li>above 0 with no trouble.</li>
</ul></li>
<li>The prayer timeout is hidden. It starts at 300 and drops by 1 each turn.</li>
<li>A first prayer for major trouble works from about turn 100.</li>
<li>Low HP is major trouble. <a href="#/guide/survival/low-hp">Low HP</a> has the HP that counts at each level.</li>
</ul>
<p class="src">src/pray.c can_pray() · src/u_init.c u.ublesscnt = 300</p>
<h3>Prayer timeout</h3>
<ul>
<li>A successful prayer sets the timeout to a random value centered on 350.</li>
<li>The value is 350 or less 50% of the time.</li>
<li>It is above 1,200 about 5.6% of the time. Prayer for major trouble then waits more than 1,000 turns.</li>
<li>If you are crowned or a demigod, each successful prayer adds a further random amount centered on 1,000.</li>
</ul>
<h4>Praying in Gehennom</h4>
<ul>
<li>In Gehennom your god cannot help.</li>
<li>With an alignment record of 0 or below, praying there angers your god.</li>
<li>With an alignment record above 0, the game rolls from 0 to one less than the record and shifts the roll by Luck. Any result except 0 angers your god.</li>
</ul>
<h4>Praying too soon</h4>
<ul>
<li>Praying too soon raises the timeout by a random amount centered on 250.</li>
<li>It costs 3 Luck.</li>
<li>It angers your god.</li>
<li>A prayer also fails and angers your god when:
<ul>
<li>your Luck is below 0,</li>
<li>your alignment record is below 0, or</li>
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
<li><span class="cursed">Cursed</span> levitation.</li>
<li>Hands you cannot use: a welded two-handed weapon, or a welded weapon with a <span class="cursed">cursed</span> shield.</li>
<li>A <span class="cursed">cursed</span> blindfold.</li>
</ul>
<h4>Minor trouble</h4>
<ul>
<li>Punished with a ball and chain.</li>
<li><span class="cursed">Cursed</span> gauntlets of fumbling or fumble boots.</li>
<li>Other <span class="cursed">cursed</span> worn or wielded items.</li>
<li>A <span class="cursed">cursed</span> loadstone or luckstone in your pack.</li>
<li>A <span class="cursed">cursed</span> saddle on your steed.</li>
<li>Temporary blindness or deafness.</li>
<li>An attribute below its maximum.</li>
<li>Wounded legs.</li>
<li>Hungry.</li>
<li>Stunned, confused or hallucinating.</li>
</ul>
<p class="src">src/pray.c in_trouble() · src/pray.c worst_cursed_item()</p>
<h3>What your god fixes</h3>
<ul>
<li>The message shows your alignment record. Your god is:
<ul>
<li><span class="msg">well-pleased</span> at 14 or more,</li>
<li><span class="msg">pleased</span> at 4 to 13,</li>
<li><span class="msg">satisfied</span> below 4.</li>
</ul></li>
<li>With an alignment record below 4, a successful prayer fixes only your worst major trouble.</li>
<li>With a record of 0 or below, it fixes that trouble 50% of the time, shifted by Luck.</li>
<li>With a record of 4 or more, the result is a roll from 1 to Luck + 2.
<ul>
<li>Away from an altar the roll is capped at 3.</li>
<li>A 1 fixes your worst major trouble.</li>
<li>A 2 fixes all major troubles.</li>
<li>A 3 fixes your worst trouble of either kind, then all major troubles.</li>
</ul></li>
<li>A minor trouble is fixed only when it is your worst trouble and the roll is 3 or more.
<ul>
<li>Away from an altar the chance is 33% at Luck 1, 60% at Luck 3 and 83% at Luck 10.</li>
<li>At Luck 0 there is no chance away from an altar.</li>
</ul></li>
<li>Praying with no trouble at an alignment record of 14 or more can bring a boon.</li>
</ul>
<h4>On an altar of your own alignment</h4>
<ul>
<li>The roll runs from 1 to Luck + 3, or Luck + 4 in a temple. It has no cap.</li>
<li>A 4 fixes every trouble.</li>
<li>A 5 or more can also bring a boon.</li>
</ul>
<p class="src">src/pray.c pleased() · src/pray.c fix_worst_trouble()</p>

<h2 id="luck">Luck</h2>
<ul>
<li>Luck is hidden.</li>
<li>Your own Luck runs from &minus;10 to 10.</li>
<li>A luckstone adds or subtracts 3. With one the range is &minus;13 to 13.</li>
<li>Luck shifts many random rolls. Good Luck shifts them in your favor. Bad Luck shifts them against you.</li>
</ul>
<p class="src">src/attrib.c change_luck() · src/rnd.c rnl()</p>
<h3>Luck over time</h3>
<ul>
<li>Every 600 turns, Luck moves 1 point toward its base value.</li>
<li>While you carry the Amulet of Yendor or your god is angry, it moves every 300 turns.</li>
<li>The base value is 0.
<ul>
<li>A full moon raises it by 1.</li>
<li>Friday the 13th lowers it by 1.</li>
<li>Killing your quest leader lowers it by 4 for the rest of the game.</li>
<li>An Archeologist wearing a fedora has it 1 higher (see <a href="#/role/archeologist">Archeologist</a>).</li>
</ul></li>
</ul>
<h4>Luckstones</h4>
<ul>
<li>A luckstone changes which Luck wears off.</li>
<li>With a <span class="blessed">blessed</span> luckstone, bad Luck wears off and good Luck stays.</li>
<li>With a <span class="cursed">cursed</span> luckstone, good Luck wears off and bad Luck stays.</li>
<li>With an uncursed luckstone, neither wears off.</li>
<li>A luckstone that is not cursed adds 3 Luck. A <span class="cursed">cursed</span> one subtracts 3.</li>
<li>A luckstone works only in your main inventory. Inside a bag it does nothing.</li>
<li>Mines&rsquo; End always has one.</li>
</ul>
<p class="src">src/timeout.c nh_timeout() · src/attrib.c set_moreluck() · src/attrib.c stone_luck() · dat/minend-1.lua luckstone</p>
<h3>Raising Luck</h3>
<h4>Gems thrown to a unicorn of your alignment</h4>
<ul>
<li>A white unicorn is lawful, a gray one neutral and a black one chaotic.</li>
<li>A gem whose type you have identified gives +5 Luck.</li>
<li>A gem whose type you have named with <kbd>#name</kbd>, or that has its own name, gives +2.</li>
<li>An unknown real gem gives +1.</li>
<li>Glass gives nothing.</li>
<li>A unicorn of another alignment changes your Luck by a random &minus;3 to +3 for an identified gem and &minus;1 to +1 for any other real gem.</li>
</ul>
<h4>Sacrifice (<kbd>#offer</kbd>) at an altar of your alignment</h4>
<ul>
<li><a href="#/guide/dungeon/sacrificing-at-a-co-aligned-altar">Sacrificing at a co-aligned altar</a> has what a corpse is worth and what a sacrifice does first.</li>
<li>A sacrifice raises Luck by the corpse&rsquo;s value &times; 10 &divide; 48, rounded down.
<ul>
<li>That is +1 for values 5&ndash;9, +2 for 10&ndash;14, +3 for 15&ndash;19, +4 for 20&ndash;23 and +5 for 24&ndash;28.</li>
<li>A value under 5 gives nothing.</li>
<li>A sacrifice cannot raise your Luck above the corpse&rsquo;s value.</li>
<li>Reaching Luck 10 takes a monster of difficulty 9 or more.</li>
</ul></li>
</ul>
<p class="src">src/dothrow.c gem_accept() · src/pray.c offer_corpse()</p>
<h3>Losing Luck</h3>
<ul>
<li>Praying too soon costs 3 Luck.</li>
<li>Killing a unicorn of your alignment costs 5 (<span class="msg">You feel guilty...</span>).</li>
<li>Killing a peaceful human as a lawful or neutral character costs 2 (<span class="msg">You murderer!</span>). You also lose intrinsic telepathy.</li>
<li>Killing any peaceful monster, a murdered human included, costs 1 Luck 50% of the time.</li>
<li>Killing your pet costs 1.</li>
<li>Killing your quest leader costs 20.</li>
<li>Killing one of the leader&rsquo;s guardians costs 4.</li>
<li>Breaking a mirror costs 2.</li>
<li>In Sokoban, squeezing past a boulder, destroying one or reading a scroll of earth costs 1 each time.</li>
<li>Eating your own race costs Luck. See <a href="#/guide/survival/harmful-for-most-characters">Harmful for most characters</a>.</li>
</ul>
<p class="src">src/mon.c xkilled() · src/pray.c prayer_done() · src/dothrow.c breakobj() · src/trap.c sokoban_guilt()</p>

<h2 id="elbereth">Elbereth</h2>
<ul>
<li><kbd>E</kbd> then <kbd>-</kbd> writes in the dust with your fingers.</li>
<li>The engraving must read <code>Elbereth</code> and nothing else.</li>
<li>Upper and lower case both count.</li>
<li>While you stand on it, a monster next to you that Elbereth scares flees and does not attack in melee. One with nowhere to move still attacks.</li>
<li>An Elbereth that came with the level also scares monsters while objects lie on it.</li>
<li>A monster that is not next to you is not scared. It can shoot, zap, breathe or cast at you.</li>
<li>Elbereth does not scare <span class="g c-white">@</span> humans and elves, minotaurs, shopkeepers, vault guards, priests in their own temples, blind monsters, peaceful monsters, unique monsters, the Riders, Angels and lawful minions.</li>
<li>Elbereth has no effect in Gehennom, on the Elemental Planes or on the Astral Plane.</li>
<li>You cannot engrave while engulfed, levitating, or held by a monster with a hug attack such as an owlbear.</li>
</ul>
<h3>Attacking from an Elbereth square</h3>
<ul>
<li>Attacking a monster that Elbereth scares while you stand on the engraving erases it, a burned one included (<span class="msg">You feel like a hypocrite.</span>).</li>
<li>The attack also lowers your alignment record by 5, or by 1 to 5 if the record is 5 or less.</li>
<li>Melee, thrown and fired objects, wands and attack spells all count.</li>
<li>Attacking a peaceful monster from the square does the same.</li>
<li>Attacking a hostile monster that Elbereth does not scare does neither.</li>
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
<li>Each turn there is a chance that up to 3 letters under you smudge: 1.7% at Dexterity 6 and 1.1% at Dexterity 18.</li>
<li>Being hit by a monster does not smudge the engraving.</li>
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
<li>Monsters that follow you to other levels include soldiers and the Watch, trolls, zombies, vampires, wraiths and most demons.</li>
<li>Every other monster stays on the level.</li>
<li>A pet next to you stays behind while it is eating or stuck in a trap.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/mondata.c levl_follower()</p>

<h2>Pets</h2>
<ul>
<li><a href="#/guide/monsters/taming-a-pet">Taming a pet</a> has what tames each monster.</li>
</ul>
<h3>Your pet</h3>
<ul>
<li>There is no limit on the number of pets.</li>
<li>You can lead at most 2 pets on leashes.</li>
<li>A magic whistle brings every pet on the level next to you.</li>
<li>Kills made by pets give you no experience.</li>
<li>A pet killing a peaceful monster costs you nothing.</li>
<li>Pets grow as they gain levels: little dog &rarr; dog &rarr; large dog, kitten &rarr; housecat &rarr; large cat.</li>
<li>A pet takes the stairs with you only if it is next to you when you leave. See <a href="#/guide/survival/leaving-a-level">Leaving a level</a>.</li>
<li>A pet steps <span class="msg">reluctantly</span> onto a square that holds a <span class="cursed">cursed</span> object.</li>
<li>Walking into a pet swaps places with it.</li>
<li><span class="msg">You have a sad feeling for a moment, then it passes.</span> means your pet died where you could not see it.</li>
</ul>
<h4>Hitting your pet</h4>
<ul>
<li>Each hit lowers the pet&rsquo;s tameness by 1.</li>
<li>With aggravate monster or Conflict, each hit halves it.</li>
<li>At tameness 0 the pet is no longer tame.</li>
<li>Killing your pet lowers your alignment record by 15 and costs 1 Luck.</li>
</ul>
<h4>What a pet attacks</h4>
<ul>
<li>A pet attacks monsters next to it on its own.</li>
<li>At full HP it attacks monsters up to 2 levels above its own.</li>
<li>The lower its HP, the lower the levels it attacks.</li>
<li>It skips floating eyes 90% of the time.</li>
<li>It skips cockatrices unless it resists stoning.</li>
<li>It skips any monster that could kill the pet when the pet hits it.</li>
</ul>
<h4>A pet left on another level</h4>
<ul>
<li>The pet is frozen in time until you return. Then it catches up.</li>
<li>Its tameness drops by 1 for every 150 turns you were gone.</li>
<li>A pet that was hungry for more than 750 of those turns becomes hostile.</li>
</ul>
<p class="src">src/dog.c keepdogs() · src/dog.c abuse_dog() · src/dogmove.c dog_move() · src/dog.c mon_catchup_elapsed_time() · src/mondata.c grownups</p>
<h3>Using pets</h3>
<h4>Shop theft</h4>
<ul>
<li>An item a pet carries out of a shop and drops outside is yours without paying.</li>
<li>A pet brings items to you more often after it drops an item and then eats a treat that you throw or drop.</li>
<li>The sooner the pet eats the treat after it drops the item, the more often it brings items.</li>
</ul>
<h4>Pet stuck in a web</h4>
<ul>
<li>Each move the pet gets free 2.5% of the time.</li>
<li><code>#untrap</code> toward the pet frees it 14% of the time (<span class="msg">You extract your kitten from the web.</span>).</li>
<li>On a failure with <span class="msg">Whoops...</span>, the web spreads onto you 33% of the time.</li>
</ul>
<h4>Polymorphing a pet</h4>
<ul>
<li>Polymorphing a pet with a wand of polymorph is permanent and picks a random monster.</li>
<li>The pet stays tame.</li>
<li>Each zap that the pet does not resist kills it 4% of the time. The death lowers your alignment record by 15 and costs 1 Luck.</li>
<li>A pet wearing dragon scales or dragon scale mail becomes that dragon.</li>
</ul>
<p class="src">src/dogmove.c dog_eat() · src/trap.c untrap_prob() · src/trap.c try_disarm() · src/zap.c bhitm()</p>

<h2>Hazards</h2>
<ul>
<li>Meleeing a <span class="g c-blue">e</span> floating eye that survives the attack, hit or miss, paralyzes you 67% of the time if you can see it and it can see you.
<ul>
<li>The paralysis lasts 3d70 turns for a level-2 eye. Each level above 2 adds 1d70.</li>
<li>With Wisdom 12 or less, it lasts 127 turns instead 25% of the time.</li>
<li>Reflection or free action prevents it.</li>
</ul></li>
<li>A <span class="g c-gray">e</span> gas spore explodes when it dies, for 4d6 damage on every square next to it.</li>
<li>A <span class="cursed">cursed</span> ring, amulet or piece of armor cannot be taken off.</li>
</ul>
<p class="src">src/uhitm.c passive() · src/mon.c corpse_chance() · src/do_wear.c cursed()</p>

<h2 id="eating">Eating</h2>
<ul>
<li>A corpse&rsquo;s age counts from when the monster died.</li>
</ul>
<h3>Hunger in numbers</h3>
<ul>
<li>You start with 900 nutrition.</li>
<li>Nutrition drops by 1 each turn, whether you move or wait.</li>
<li>Each melee attack costs 1 more.</li>
<li>Worn rings and amulets, regeneration, Hunger, Conflict and being Stressed or worse cost extra.</li>
<li>Fainting lasts 10 turns plus 1 per 10 nutrition below 0.</li>
<li>You starve below &minus;(100 + 10 &times; Constitution). That is &minus;280 at Constitution 18.</li>
<li>A food ration is 800 nutrition.</li>
<li>A prayer that fixes your hunger sets nutrition back to 900.</li>
</ul>
<h4>What the status line shows</h4>
<ul>
<li>Hungry shows at 150 nutrition or less.</li>
<li>Weak shows at 50 or less.</li>
<li>Fainting shows at 0 or less.</li>
<li>Satiated shows above 1,000.</li>
</ul>
<p class="src">src/eat.c gethungry() · src/eat.c newuhs() · src/pray.c fix_worst_trouble()</p>
<h3>Tainted corpses</h3>
<ul>
<li>An uncursed corpse can be tainted from 60 turns old, and is always tainted from 174.</li>
<li>The threshold is 80 turns for a <span class="blessed">blessed</span> corpse and 40 for a <span class="cursed">cursed</span> one.</li>
<li>A tainted corpse gives food poisoning. See <a href="#/guide/survival/food-poisoning">Food poisoning</a>.</li>
<li>Sickness resistance prevents it.</li>
<li>From 40 turns old (20 if <span class="cursed">cursed</span>, 60 if <span class="blessed">blessed</span>), a corpse can instead make you feel sick and lose up to 8 HP.</li>
<li>Zombie and mummy corpses are more than 50 turns old when they drop.</li>
<li>A corpse you did not see die can be any age.</li>
<li>Lichen, lizard and acid blob corpses never rot.</li>
</ul>
<h3>Rotten food</h3>
<ul>
<li>Any corpse except lichen, lizard and acid blob, however fresh, tastes rotten 14% of the time.</li>
<li>Rotten food can confuse you, blind you or knock you out for up to 10 turns, or do nothing more.</li>
<li>Other food can taste rotten the same way.
<ul>
<li><span class="cursed">Cursed</span> food always does.</li>
<li>Lembas wafers and cram rations never do.</li>
<li>Other food does 14% of the time once it is more than 30 turns old, or 50 if <span class="blessed">blessed</span>.</li>
</ul></li>
</ul>
<h3>Harmful to eat</h3>
<ul>
<li>A cockatrice, chickatrice or Medusa corpse turns you to stone at once.</li>
<li>A were-creature corpse gives lycanthropy.</li>
<li>Green slime starts turning you into slime.</li>
<li><a href="#/monster/death">Death</a>, Pestilence and Famine kill you.</li>
<li><strong>Poisonous corpses</strong> (kobolds, killer bees, rabid rats and others) cost 1&ndash;4 Strength and 1&ndash;15 HP 80% of the time unless you resist poison.</li>
<li><strong>Acidic corpses</strong> cost 1&ndash;15 HP unless you resist acid. They cure stoning. See <a href="#/guide/survival/stoning">Stoning</a>.</li>
<li>Touching a cockatrice or its corpse with bare hands, or hitting a cockatrice with bare hands, turns you to stone. See <a href="#/guide/survival/stoning">Stoning</a>.</li>
</ul>
<h3>Harmful for most characters</h3>
<ul>
<li>Eating your own race (<span class="msg">You cannibal!</span>) costs 2 to 5 Luck and gives permanent aggravate monster.</li>
<li>Eating a dog or cat gives permanent aggravate monster.</li>
</ul>
<h3>Corpses that give something</h3>
<ul>
<li>A floating eye corpse always gives telepathy.</li>
<li>A blue jelly corpse sometimes gives cold resistance.</li>
<li>A tengu corpse can give teleportitis or teleport control.</li>
<li>A giant&rsquo;s corpse gives Strength.</li>
<li>A wraith corpse gives an experience level.</li>
<li>A newt corpse gives a little energy.</li>
<li>The <a href="#/monsters">Monsters</a> table lists what each corpse can give.</li>
</ul>
<h3>Choking</h3>
<ul>
<li>If you start eating while Satiated and your nutrition reaches 2,000, you choke to death.</li>
<li>5% of the time you vomit instead.</li>
<li>A character who does not breathe always vomits instead.</li>
</ul>
<p class="src">src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c start_eating() · src/eat.c choke() · src/mon.c make_corpse() · include/hack.h #define TAINT_AGE</p>

<h2 id="lycanthropy">Lycanthropy (were-creatures)</h2>
<h3>Catching it</h3>
<ul>
<li>A werejackal, wererat or werewolf in animal form passes it on with 25% of the bites that hit.</li>
<li>Magic cancellation from armor can stop it.</li>
<li>Eating a were-creature&rsquo;s corpse also passes it on.</li>
<li>Only the human form leaves a corpse.</li>
<li>The message is <span class="msg">You feel feverish.</span></li>
</ul>
<h3>Changing</h3>
<ul>
<li>While you are not polymorphed, each turn has a 1.3% chance of turning you into the animal, or 1.7% at night.</li>
<li>The game reads night from your computer&rsquo;s clock.</li>
<li>The change lasts 500 to 999 turns, less if your experience level is below the animal&rsquo;s level.</li>
<li>In animal form your armor falls off or bursts, you drop your weapon and you cannot use most items.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_were() · src/eat.c cpostfx() · src/allmain.c moveloop_core() · src/polyself.c polymon()</p>
<h3>Curing it for good</h3>
<ul>
<li>Killing the were-creature that bit you does not cure it.</li>
</ul>
<h4>Prayer</h4>
<ul>
<li>Lycanthropy is major trouble, under the same rules as low HP. See <a href="#/guide/survival/prayer">Prayer</a>.</li>
<li>The message is <span class="msg">You feel purified.</span></li>
</ul>
<h4>A sprig of wolfsbane</h4>
<ul>
<li>Eating a sprig of wolfsbane always cures.</li>
<li>Random food is a sprig of wolfsbane 0.7% of the time.</li>
<li>You can eat it in animal form.</li>
</ul>
<h4>Holy water</h4>
<ul>
<li>Drinking holy water (<span class="blessed">blessed</span> water) cures you at any alignment.</li>
<li>A chaotic character also takes 2d6 damage from it.</li>
<li>Unholy (<span class="cursed">cursed</span>) water can set off a change.</li>
</ul>
<p class="src">src/pray.c fix_worst_trouble() · src/eat.c fpostfx() · src/potion.c peffect_water() · include/objects.h sprig of wolfsbane</p>
<h3>Getting back to human form right now</h3>
<ul>
<li>Prayer, a sprig of wolfsbane and holy water also turn you back to human form, unless a monster is next to you.</li>
<li>If the animal form runs out while a monster is next to you, you stay changed for another 200&ndash;399 turns.</li>
<li>At 0 HP in animal form you change back to human form with the HP you had before the change.</li>
<li>With polymorph control you are asked <span class="msg">Do you want to change into a jackal?</span> and can say no.</li>
<li>In animal form, <kbd>#monster</kbd> spends 10 energy to summon up to 5 tame jackals, rats or wolves.</li>
</ul>
<p class="src">src/were.c you_unwere() · src/were.c you_were() · src/polyself.c rehumanize() · src/polyself.c dosummon()</p>

<h2 id="stoning">Stoning</h2>
<ul>
<li>A cockatrice or chickatrice turns you to stone at once or after a five-turn countdown.</li>
<li>You can act in the first two turns of the countdown.</li>
</ul>
<p class="src">src/timeout.c stoned_dialogue()</p>
<h3>Instant</h3>
<p>These give no warning message and no turn in which to cure the stoning:</p>
<ul>
<li>Hitting one in melee with no gloves on and nothing wielded.</li>
<li>Kicking one without boots.
<ul>
<li>Gloves do not cover kicks.</li>
<li>Kicking a cockatrice corpse barefoot does the same.</li>
</ul></li>
<li>Picking up or wielding a cockatrice corpse without gloves (<span class="msg">Touching the cockatrice corpse is a fatal mistake.</span>).</li>
<li>Eating a cockatrice or chickatrice corpse, or Medusa&rsquo;s.</li>
</ul>
<ul>
<li>Stone resistance prevents all of these.</li>
<li>An amulet of life saving brings you back from one of them.</li>
</ul>
<p class="src">src/uhitm.c passive() · src/dokick.c really_kick_object() · src/pickup.c fatal_corpse_mistake() · src/eat.c cprefx()</p>
<h3>Gradual stoning</h3>
<ul>
<li>A cockatrice hisses on 33% of the hits of its touch attack.</li>
<li>A hiss starts the countdown 10% of the time, or every time during a new moon.</li>
<li>In 5.0, carrying a lizard corpse no longer protects you at new moon.</li>
<li>Eating a cockatrice or chickatrice egg also starts the countdown.</li>
</ul>
<p>The countdown shows one message a turn:</p>
<div class="table-wrap">
<table>
<thead><tr><th>Message</th><th>What it means</th></tr></thead>
<tbody>
<tr><td><span class="msg">You are slowing down.</span></td><td>The countdown has started. You can act this turn. Intrinsic speed is gone from now on. Speed boots and the potion still work. This turn&rsquo;s movement was handed out before the message, so a fast character may get two actions in it.</td></tr>
<tr><td><span class="msg">Your limbs are stiffening.</span></td><td>This is your last turn to act.</td></tr>
<tr><td><span class="msg">Your limbs have turned to stone.</span></td><td>Frozen for three moves. At normal speed that is the rest of the countdown.</td></tr>
<tr><td><span class="msg">You have turned to stone.</span></td><td>Still frozen.</td></tr>
<tr><td><span class="msg">You are a statue.</span></td><td>Death at the end of this turn.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Killing the cockatrice does not stop the countdown.</li>
<li>Attacking the cockatrice uses up one of the two turns you have.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/eat.c fpostfx() · src/timeout.c stoned_dialogue()</p>
<h3>What stops it</h3>
<ul>
<li>Each of these works in either of the two turns in which you can act.</li>
<li>Drinking a <strong>potion of acid</strong> stops the countdown.</li>
<li>Casting <strong>stone to flesh</strong> at yourself stops it.</li>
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
<li>A prayer that succeeds cures stoning.</li>
<li>Stoning is major trouble, under the same rule as low HP (see <a href="#/guide/survival/prayer">Prayer</a>).</li>
<li>The countdown pauses during a prayer that succeeds. It keeps running during one that fails.</li>
</ul>
<p class="src">src/eat.c cprefx() · src/potion.c peffect_acid() · src/zap.c zapyourself()</p>

<h2>Drowning</h2>
<ul>
<li>Falling into water wets everything you carry. Scrolls can blank, potions can dilute and iron can rust.</li>
<li>With teleportitis you may teleport out. The teleport works if you have teleport control. Without teleport control it depends on Luck.</li>
<li>Otherwise you crawl to a dry square next to you. If you carry too much you drop gear to make it: <span class="msg">You dump some of your gear to lose weight...</span></li>
<li>With no dry square to reach, or if you cannot move, you drown.</li>
<li>Swimming, or not needing to breathe, keeps you alive in the water.</li>
</ul>
<p class="src">src/trap.c drown()</p>

<h2>Level drain</h2>
<ul>
<li>A draining hit takes one experience level: <span class="msg">Goodbye level 8.</span></li>
<li>You lose the HP and energy that level gave you, and any intrinsic it gave.</li>
<li>At experience level 1 a draining hit kills you.</li>
<li>Drain resistance prevents it.</li>
<li>A potion of restore ability brings back one lost level, or all of them if <span class="blessed">blessed</span>. A <span class="blessed">blessed</span> potion of full healing brings back one.</li>
</ul>
<p class="src">src/exper.c losexp() · src/potion.c peffect_restore_ability() · src/potion.c peffect_full_healing()</p>

<h2>When you die</h2>
<ul>
<li>Answering yes to <span class="msg">Do you want your possessions identified?</span> shows what every unknown item you carried was.</li>
<li>Death is permanent. See <a href="#/guide/basics/what-nethack-is">What NetHack is</a>.</li>
</ul>
<p class="src">src/end.c disclose()</p>
</GuidePage>