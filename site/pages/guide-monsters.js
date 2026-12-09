/* NetHack helper: the monsters guide page (#/guide/monsters). */
window.NH = window.NH || {};
NH.content = NH.content || {};
NH.addContent = NH.addContent || function (key, page) { NH.content[key] = page; };

NH.addContent("guide/monsters", { title: "Monsters and pets", route: "guide/monsters", summary: "Reading a monster card, rules for most monsters, taming",
  html: String.raw`
<h1><span class="g c-red">d</span>Monsters and pets</h1>
<p class="lead">How to read a monster card, rules that apply to most monsters, and how taming works. Look up a specific monster on the <a href="#/monsters">Monsters</a> page.</p>

<h2>Reading a monster card</h2>
<p>The <a href="#/monsters">Monsters</a> page has a card for every monster. Open one for its full page: hit points at every level it can be created at, each attack, what eating it does, how to tame it, and where the facts come from.</p>
<ul>
<li><strong>The circle</strong> at the top right is its level. A monster can be created a level below that, or up to half again above it. It is created stronger deeper in the dungeon, and when your experience level is well above its own.</li>
<li><strong>The colored squares</strong> beside the circle show what its attacks do. On the Monsters page they sit on the picture. An outlined square is a passive attack. It happens to you when you attack it in melee. The full explanation of each one is under Attacks on the monster's page.</li>
<li><strong>The glyph</strong> on the type line is how it looks on the map, in its map color.</li>
<li><strong>Under the type line</strong>, the first number is the HP it takes from you in one turn next to you if every attack hits, with the average. A <code>+</code> means a weapon adds more. The second number is its hit points when created at its own level, with the average.</li>
<li><strong>The bars</strong> are drawn in inverse video, the way the game's hitpointbar option draws your HP.</li>
<li><strong>Speed</strong> 12 is the speed of a character without intrinsic speed. The mark on the speed bar is at 12. The bar is full at 24.</li>
<li><strong>AC</strong> counts down. Lower is harder to hit. The bar is empty at 10 and full at −10.</li>
<li><strong>MR</strong> is its magic resistance, a percentage. The higher it is, the more often it resists your wands and spells. The bar is full at 100.</li>
<li><strong>Diff</strong> is its difficulty. A monster can be created at random once (dungeon depth + your level) ÷ 2 reaches its difficulty.</li>
<li><strong>Elbereth</strong> says whether Elbereth scares it.</li>
<li><strong>The line under Diff</strong> says how often it is created at random.</li>
<li><strong>Badges</strong> show traits such as groups, taming and corpse effects.</li>
<li><strong>The text</strong> is the game's own encyclopedia entry, the one <kbd>/</kbd> can show when you look a monster up.</li>
<li>Pointing at any part of a card explains it.</li>
<li>Some monster pages also have hand-written Notes on what it does and what eating it does.</li>
</ul>
<p class="src">src/makemon.c adj_lev() · src/makemon.c rndmonst_adj() · src/makemon.c align_shift() · include/monst.h define monmax_difficulty · include/permonst.h define NORMAL_SPEED · src/pager.c do_look()</p>

<h2>Rules that cover most monsters</h2>

<h3>Monsters that never move</h3>
<p>Molds have speed 0 and never move. Blue and spotted jellies have speed 0, and ochre jellies speed 3. Floating eyes and lichens have speed 1. A passive attack only reaches you when you attack the monster in melee. Fire, cold, shock, stun and paralysis passives work 2 times in 3, hit or miss, as long as the monster survives your attack. An acid passive splashes you half the time you hit, even when the hit kills it.</p>
<p class="src">src/uhitm.c passive() · src/uhitm.c hitum()</p>

<h3>Armed monsters</h3>
<p>A monster's weapon attack adds the damage of the weapon it wields to the attack's own dice. An Uruk-hai hits for 1d8, plus 1d5 with an orcish short sword: up to 13 in one blow.</p>
<p class="src">src/uhitm.c mhitm_ad_phys() · include/objects.h WEAPON("orcish short sword"</p>

<h3>Monsters that hold you</h3>
<p>Lichens, large and giant mimics, owlbears and other huggers can hold you. While held, each try to move away frees you 3 times in 40, or 3 times in 8 when the holder is asleep or paralyzed. A hug pins your arms: you cannot reach the floor or engrave. A holder lets go when it flees. Teleporting frees you.</p>
<p class="src">src/hack.c escape_from_sticky_mon() · src/engrave.c can_reach_floor() · src/monmove.c release_hero() · src/teleport.c teleds()</p>

<h3>Mimics</h3>
<p>Outside shops, a mimic can disguise itself as furniture: up or down stairs, an altar, a grave, a throne or a sink. In a doorway it looks like a door. Searching (<kbd>s</kbd>) next to a disguised mimic always reveals it.</p>
<p class="src">src/makemon.c set_mimic_sym() · src/detect.c mfind0()</p>

<h3>Elbereth</h3>
<p>An Elbereth you engrave scares monsters only while you stand on it. One that came with the level also scares them while objects lie on it. Elbereth never scares <span class="g c-white">@</span> (humans and elves), minotaurs, shopkeepers, guards, unique monsters, the Riders, Angels or lawful minions. Blind and peaceful monsters ignore it too. It has no effect in Gehennom or on the Planes.</p>
<p class="src">src/monmove.c onscary()</p>

<h3>Peaceful monsters</h3>
<p>Attacking a peaceful monster asks <span class="msg">Really attack?</span> first while the <code>confirm</code> option is on, which it is by default. Killing a peaceful monster costs 1 Luck half the time. A lawful or neutral character who murders a human, which killing a peaceful one usually is, loses 2 Luck and intrinsic telepathy: <span class="msg">You murderer!</span></p>
<p class="src">src/uhitm.c attack_checks() · src/mon.c xkilled()</p>

<h3>Corpses</h3>
<p>Corpses rot. An uncursed corpse can be tainted from 60 turns old and always is from 174 turns. A blessed one lasts longer and a cursed one less. Eating a tainted corpse gives food poisoning, which kills you unless it is cured. Lichen, lizard and acid blob corpses never rot. Each monster's page says what eating it does.</p>
<p class="src">src/eat.c eatcorpse() · src/eat.c define nonrotting_corpse</p>

<h2>Taming a pet</h2>
<p>Each monster's page says whether it can be tamed and what it likes to eat. In short:</p>
<ul>
<li><strong>Food only tames 11 monsters:</strong> dogs, cats and horses, plus monkeys and apes. The food has to be thrown at it with <kbd>t</kbd>. On the <a href="#/monsters">Monsters</a> page, choose <em>Tameable with food</em> to list them.</li>
<li><strong>Dogs and cats</strong>: tripe rations, meatballs and meat sticks are their favorites. A fresh meat corpse or prepared food such as a food ration also tames them. Fruit and vegetables only make them peaceful. On a full-moon night, a dog refuses food 5 times in 6 and only turns peaceful.</li>
<li><strong>Horses</strong> (pony, horse, warhorse): apples and carrots are their favorites. Other fruit and vegetables and lichen corpses also tame them. Prepared food such as a food ration only makes them peaceful. Meat does neither.</li>
<li><strong>Monkeys and apes</strong>: bananas, and nothing else.</li>
<li><strong>Most other monsters</strong> can be tamed with a scroll of taming, the charm monster spell or a magic harp. Humans and demons only become peaceful, and so do shopkeepers, guards and priests. Monsters with high magic resistance often resist. Each monster's page gives the chance.</li>
<li><strong>Tameness:</strong> each time a pet eats, its tameness rises by 1, up to 20. Pets that eat neither meat nor vegetables (most golems and undead, lights, vortices) never get hungry and never eat, so food cannot raise their tameness.</li>
</ul>
<p>More on pets, leashes and re-taming: <a href="#/guide/survival/taming">Taming</a> in the survival guide.</p>
<p class="src">include/mondata.h define befriend_with_obj · src/dog.c dogfood() · src/dog.c tamedog() · src/dogmove.c dog_eat()</p>
` });
