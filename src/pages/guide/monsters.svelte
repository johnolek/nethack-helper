<script module lang="ts">
  export const title = "Monsters and pets";
  export const summary = "Reading a monster card, monsters created on a level, rules for most monsters, mid-game threats, taming";
</script>

<script lang="ts">
  import AppearsHere from "../../components/AppearsHere.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="d" color="red">
  {#snippet lead()}What a monster&rsquo;s card tells you, which monsters a level can create, and how monsters and pets behave.{/snippet}

<h2>Reading a monster card</h2>
<p>Every monster has a card on the <a href="#/monsters">Monsters</a> page. Its own page adds each attack, eating it and taming it.</p>
<ul>
<li>The <strong>circle</strong> holds the monster's level.
<ul>
<li>The monster can be created a level below that, or up to half again above it.</li>
<li>Its level is higher deeper in the dungeon, and when your experience level is well above its own.</li>
</ul></li>
<li>Each <strong>colored square</strong> is one of its special attributes.
<ul>
<li>An outlined square is an attack that happens when you attack the monster in melee.</li>
<li>Attacks on the monster's page explains each one.</li>
</ul></li>
<li>The <strong>glyph</strong> is how the monster looks on the map, in its map color.</li>
<li>The <strong>sword</strong> is the HP the monster takes from you in one turn next to you if every attack hits, with the average. A <code>+</code> means its weapon adds more.</li>
<li>The <strong>heart</strong> is the monster's HP when it is created at its own level, with the average.</li>
<li>Each <strong>bar</strong> spans the full possible range of its number.</li>
<li>The <strong>Speed</strong> bar is full at 24. The mark is at 12, a character's speed without intrinsic speed.</li>
<li>A lower <strong>AC</strong> is harder to hit. The bar is empty at 10 and full at −10.</li>
<li><strong>MR</strong> is magic resistance, how often the monster resists wands and spells. The bar is full at 100.</li>
<li><strong>Diff</strong> is difficulty. The monster can be created at random when its difficulty is from dungeon level ÷ 6 up to (dungeon level + your experience level) ÷ 2. The bar is full at 30.</li>
<li>The <strong>Elbereth</strong> line says whether Elbereth scares the monster.</li>
<li>The <strong>pips</strong> are how often the monster is created at random, from 1 (very rare) to 5 (very common). A monster with no pips is never created at random.</li>
<li>The <strong>badges</strong> name its groups, how it is tamed and what its corpse does.</li>
<li>The <strong>text</strong> is the game's encyclopedia entry, the one <kbd>/</kbd> shows.</li>
<li>Pointing at any part of a card says what it means.</li>
<li>Some monster pages also have hand-written Notes.</li>
</ul>
<p class="src">src/makemon.c adj_lev() · src/makemon.c rndmonst_adj() · src/makemon.c align_shift() · include/monst.h define monmax_difficulty · include/permonst.h define NORMAL_SPEED · src/pager.c do_look()</p>

<h2>Monsters created on a level</h2>
<ul>
<li>This section&rsquo;s table lists every monster the game can pick when it creates one of no set kind, with the chance of each pick.</li>
<li>The game picks this way for the monsters a level starts with and for the ones that arrive while you play.</li>
<li>A monster can be picked when its difficulty is between dungeon level &divide; 6 and (dungeon level + your experience level) &divide; 2, both rounded down.</li>
<li>Its chance is its frequency, the pips on its card, out of the total for every monster that can be picked.</li>
<li>Gehennom leaves out lawful monsters and adds 3 to the frequency of each fire-resistant one.</li>
</ul>
<AppearsHere />
<p class="src">src/makemon.c rndmonst_adj() · src/makemon.c uncommon() · src/makemon.c temperature_shift() · src/mklev.c fill_ordinary_room() · src/allmain.c maybe_generate_rnd_mon()</p>
<h3>How fast it gets harder</h3>
<ul>
<li>Each dungeon level descended and each experience level gained raises the maximum difficulty by half a point.</li>
</ul>
<h4>Experience levels</h4>
<ul>
<li>Experience level 11 needs 10,000 points.</li>
<li>Each level from 12 to 20 needs twice as many as the one before. Level 14 needs 80,000.</li>
<li>Level 21 needs 10,000,000, and each level after it needs 10,000,000 more.</li>
</ul>
<p class="src">include/monst.h monmax_difficulty · src/exper.c newuexp()</p>

<h2>Rules that cover most monsters</h2>
<ul>
<li><a href="#/guide/survival/elbereth">Elbereth</a> lists the monsters it does not scare.</li>
<li><a href="#/guide/survival/tainted-corpses">Tainted corpses</a> has how fast a corpse rots.</li>
<li>Each monster's page says what eating it does.</li>
</ul>

<h3>Slow monsters</h3>
<ul>
<li>Molds have speed 0 and never move.</li>
<li>Blue and spotted jellies have speed 0.</li>
<li>Ochre jellies have speed 3.</li>
<li>Floating eyes and lichens have speed 1.</li>
</ul>
<p class="src">include/monsters.h MON(NAM("brown mold") · include/monsters.h MON(NAM("blue jelly") · include/monsters.h MON(NAM("ochre jelly") · include/monsters.h MON(NAM("floating eye") · include/monsters.h MON(NAM("lichen")</p>

<h3>When you hit it</h3>
<ul>
<li>Some monsters have an attack that reaches you only when you attack them in melee.</li>
<li>The fire, cold, shock, stun and paralysis kinds work 67% of the time, whether you hit or miss, as long as the monster survives your attack.</li>
<li>The acid kind splashes you 50% of the times you hit, even when the hit kills the monster.</li>
</ul>
<p class="src">src/uhitm.c passive() · src/uhitm.c hitum()</p>

<h3>Armed monsters</h3>
<ul>
<li>A weapon attack adds the damage of the weapon the monster wields to the attack's own dice.</li>
<li>An Uruk-hai hits for 1d8, plus 1d5 when it is wielding an orcish short sword. That is up to 13 in one blow.</li>
<li>A monster with a launcher can fire several missiles in one turn.</li>
</ul>
<p class="src">src/uhitm.c mhitm_ad_phys() · include/objects.h WEAPON("orcish short sword" · src/mthrowu.c monmulti()</p>

<h3>Breath attacks</h3>
<ul>
<li>A breath weapon is a ray. A monster never breathes while it is next to you.</li>
<li>The monster must be lined up with you (same row, column or diagonal) and within 7 squares.</li>
<li>When it can breathe, it does so 67% of the time.</li>
<li>After breathing at you it rests for 8 to 25 turns 33% of the time. The other 67% of the time it can breathe again next turn.</li>
<li>The ray can bounce off walls. Negative AC does not reduce its damage.</li>
</ul>
<p class="src">src/mhitu.c mattacku() · src/mthrowu.c breamm() · src/mthrowu.c linedup()</p>

<h3>Monsters that hold you</h3>
<ul>
<li>Lichens, large and giant mimics, owlbears and other monsters that hug can hold you.</li>
<li>While you are held, each try to move away frees you 7.5% of the time.</li>
<li>When the holder cannot move, each try frees you 38% of the time. Paralysis stops it from moving. So does sleep from a wand, a spell, a potion, a trap or a magic flute.</li>
<li>A hug pins your arms. You cannot reach the floor or engrave.</li>
<li>A holder lets go when it flees.</li>
<li>Teleporting frees you.</li>
</ul>
<p class="src">src/hack.c escape_from_sticky_mon() · src/mhitm.c paralyze_monst() · src/mhitm.c sleep_monst() · src/engrave.c can_reach_floor() · src/monmove.c release_hero() · src/teleport.c teleds()</p>

<h3>Mimics</h3>
<ul>
<li>Outside shops, a mimic can disguise itself as furniture: up or down stairs, an altar, a grave, a throne or a sink.</li>
<li>In a doorway it looks like a door.</li>
<li>Searching (<kbd>s</kbd>) next to a disguised mimic always reveals it.</li>
</ul>
<p class="src">src/makemon.c set_mimic_sym() · src/detect.c mfind0()</p>

<h3>A monster's carrying limit</h3>
<ul>
<li>A monster can carry 1,000 &times; its body weight &divide; 1,450. A human weighs 1,450.</li>
<li>A strong monster no heavier than a human can carry 1,000.</li>
<li>A monster that is not strong can carry half its amount.</li>
<li>Nymphs have no limit.</li>
</ul>
<p class="src">src/mon.c max_mon_load()</p>

<h3>Waking sleeping monsters (zoos, Sokoban treasure room)</h3>
<ul>
<li>Hitting a sleeping monster wakes it.</li>
<li>A sleeping monster woken by your attack cries out (hisses, growls, roars, screams) unless it is silent.
<ul>
<li>The noise wakes monsters within &radic;(its level &times; 18) squares of it.</li>
<li>That is about 4 squares for a level-1 monster and about 9 for a level-5 one.</li>
</ul></li>
<li><strong>Stealth</strong> (from elven boots, an elven cloak, a ring or an intrinsic) keeps sleeping monsters other than ettins from waking because you are nearby.</li>
<li><strong>Kicking is loud.</strong> Any <kbd>#kick</kbd> wakes everything within about &radic;(experience level &times; 20) squares of you. That is about 13 squares at experience level 9.</li>
</ul>
<h4>Without Stealth</h4>
<ul>
<li>A sleeping monster in line of sight within 10 squares wakes 14% of the times it gets a move.</li>
<li>Dogs and <span class="g c-white">@</span> humans and elves always wake.</li>
<li>Nymphs, leprechauns and jabberwocks wake 2% as often.</li>
<li>Aggravate monster wakes them all.</li>
</ul>
<p class="src">src/monmove.c disturb() · src/sounds.c growl() · src/mon.c wakeup() · src/mon.c wake_nearby()</p>

<h3>Peaceful monsters</h3>
<ul>
<li>Attacking a peaceful monster asks <span class="msg">Really attack?</span> first while the <code>confirm</code> option is on. It is on by default.</li>
<li>Killing a peaceful monster costs 1 Luck 50% of the time.</li>
<li>Killing a peaceful human is murder, unless the human is one of the thirteen roles, such as an archeologist or a valkyrie.</li>
<li>A lawful or neutral character who murders loses 2 Luck and intrinsic telepathy: <span class="msg">You murderer!</span></li>
</ul>
<p class="src">src/uhitm.c attack_checks() · src/mon.c xkilled()</p>

<h2>Mid-game threats</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Threat</th><th>Difficulty</th><th>What it does</th></tr></thead>
<tbody>
<tr><td>Soldier ant</td><td>7</td><td>It has speed 18. Each turn it bites for 2d4 and stings for 3d4 with poison.</td></tr>
<tr><td>Cockatrice, chickatrice</td><td>8, 7</td><td>Hitting one with bare hands turns you to stone at once. When its touch hits, it hisses 33% of the time. A hiss starts the stoning countdown 10% of the time. At new moon every hiss starts it. Eating a lizard corpse or an acidic corpse stops the countdown. A lizard corpse never rots.</td></tr>
<tr><td>Mind flayer</td><td>13</td><td>It has three tentacle attacks that lower Intelligence. A tentacle hit at minimum Intelligence kills you. A worn helmet blocks each tentacle hit 88% of the time. A master mind flayer (difficulty 19) has five tentacles.</td></tr>
<tr><td>Soldiers</td><td>8&ndash;14</td><td>Soldiers and sergeants are created in groups. They are human. Elbereth does not scare humans.</td></tr>
<tr><td>Energy vortex</td><td>9</td><td>It engulfs you. While you are inside, it shocks you 50% of the time unless you resist shock, and it drains energy 75% of the time. Hitting it shocks you.</td></tr>
<tr><td>Nymphs</td><td>5</td><td>A nymph steals one item and teleports away.</td></tr>
<tr><td>Wands</td><td>&ndash;</td><td>A hostile monster with hands that is neither an animal nor mindless can pick up and zap wands. It zaps only along a straight line to you. A death ray kills you unless you have magic resistance. Reflection bounces any ray.</td></tr>
<tr><td>Medusa</td><td>25</td><td>Her gaze turns you to stone. See <a href="#/guide/special-levels/medusa">Medusa</a>.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/uhitm.c mhitm_ad_ston() · src/uhitm.c mhitm_ad_drin() · src/mhitu.c gulpmu() · src/muse.c find_offensive()</p>

<h2>Taming a pet</h2>
<p>Each monster's page says whether it can be tamed and what it likes to eat.</p>
<h3>Taming with food</h3>
<ul>
<li>Food tames 11 monsters: the three dogs, the three cats, the three horses, the monkey and the ape.</li>
<li>You throw the food at the monster with <kbd>t</kbd>.</li>
<li>Thrown food tames a hostile one too, a former pet included.</li>
<li>On the <a href="#/monsters">Monsters</a> page, <em>Tameable with food</em> lists them.</li>
<li>Only a banana tames a monkey or an ape.</li>
</ul>
<h3>Dogs and cats</h3>
<ul>
<li>Their favorites are tripe rations, meatballs and meat sticks.</li>
<li>A fresh meat corpse, or prepared food such as a food ration, also tames them.</li>
<li>Fruit and vegetables only make them peaceful.</li>
<li>On a full-moon night, a dog refuses food 83% of the time and only turns peaceful.</li>
</ul>
<h3>Horses (pony, horse, warhorse)</h3>
<ul>
<li>Their favorites are apples and carrots.</li>
<li>Other fruit and vegetables and lichen corpses also tame them.</li>
<li>Prepared food such as a food ration only makes them peaceful.</li>
<li>Meat neither tames them nor makes them peaceful.</li>
</ul>
<h3>Most other monsters</h3>
<ul>
<li>Most other monsters can be tamed with a scroll of taming, the charm monster spell or a magic harp.</li>
<li>Each tames monsters next to you that fail a resistance check.</li>
<li>A scroll of taming read while confused reaches monsters up to 5 squares away.</li>
<li>Monsters with high magic resistance often resist.</li>
<li>Each monster's page gives the chance.</li>
</ul>
<h4>Never tamed</h4>
<ul>
<li>Humans, shopkeepers, guards, priests and minions.</li>
<li>Demons, unless you are polymorphed into one.</li>
<li>Your quest leader.</li>
<li>Monsters that seek the Amulet or artifacts, such as the Wizard of Yendor and quest nemeses.</li>
<li>Taming magic makes these peaceful.</li>
<li>Taming magic calms an angry shopkeeper.</li>
<li>The <a href="#/monster/wizard-of-yendor">Wizard</a>, Medusa and quest nemeses do not become peaceful either.</li>
</ul>
<h3>Tameness</h3>
<ul>
<li>Each time a pet eats, its tameness rises by 1, up to 20.</li>
<li>Pets that eat neither meat nor vegetables (most golems and undead, lights, vortices) never get hungry and never eat.</li>
<li>Food cannot raise their tameness.</li>
</ul>
<p>More on pets and leashes: <a href="#/guide/survival/pets">Pets</a> in the survival guide.</p>
<p class="src">include/mondata.h define befriend_with_obj · src/dog.c dogfood() · src/dog.c tamedog() · src/dogmove.c dog_eat() · src/read.c seffect_taming()</p>
</GuidePage>
