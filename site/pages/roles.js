/* NetHack helper — hand-written notes for each role.  The role pages
   (#/role/<name>) put these next to the tables generated from the source in
   data/roles-data.js: starting kit, intrinsics, skills, quest.

   notes: HTML for the role's page.  Notes describe what the game does and
   what each choice costs; how to play is up to the player. */
window.NH = window.NH || {};

var GNOME_NOTES = String.raw`
<h2>Gnomish characters</h2>
<p>For a gnomish hero, gnomes and dwarves are always generated peaceful. In the Gnomish Mines, 2 times in 3 a gnome placed by the level is replaced with a random monster.</p>
<p class="src">src/makemon.c peace_minded() · src/role.c "gnomehood" · src/sp_lev.c create_monster()</p>`;

NH.roles = [
  { id: 'arc', name: 'Archeologist',
    summary: 'Starts with a pick-axe, a tinning kit and a touchstone.',
    notes: String.raw`
<h2>Digging</h2>
<ul>
<li>Applying a pick-axe sideways digs through rock and most walls. Applied downward (<kbd>&gt;</kbd>), it digs a hole through the floor to the level below.</li>
<li>The bottom level of each dungeon branch cannot be dug through. Levels with a hard floor cannot be dug through either. These include the Sokoban entry level and every quest home level.</li>
<li>A shopkeeper blocks the door while you carry a pick-axe (<span class="msg">Will you please leave your pick-axe outside?</span>).</li>
</ul>
<p class="src">src/dungeon.c Can_dig_down() · dat/soko4-1.lua hardfloor · dat/Arc-strt.lua hardfloor · src/shk.c u_entered_shop()</p>

<h2>Identifying finds</h2>
<ul>
<li>Picking up an unidentified scroll identifies it unless you are blind (<span class="msg">You decipher the label on …</span>). Unlabeled scrolls are the exception.</li>
<li>Rubbing a gem on an uncursed or blessed touchstone identifies the gem. Other roles need a blessed touchstone. Gnomes of any role can use an uncursed one.</li>
<li>Putting on a fedora adds 1 to an Archeologist's Luck. While it is worn, Luck drifts back to 1 instead of 0.</li>
</ul>
<p class="src">src/invent.c addinv_core2() · src/apply.c use_stone() · src/do_wear.c Helmet_on()</p>

<h2>Graves and statues</h2>
<ul>
<li>Digging up a grave gives <span class="msg">You feel like a despicable grave-robber!</span> A lawful Archeologist loses 3 alignment points. A neutral one loses none.</li>
<li>Archeologists see some statues named as historic. Breaking one costs 1 alignment point (<span class="msg">You feel guilty about damaging such a historic statue.</span>).</li>
</ul>
<p class="src">src/dig.c dig_up_grave() · src/zap.c break_statue()</p>` + GNOME_NOTES },
  { id: 'bar', name: 'Barbarian',
    summary: 'Starts with poison resistance, ring mail and a two-handed sword or a battle-axe.',
    notes: String.raw`
<h2>Two-handed weapons</h2>
<p>A two-handed sword or battle-axe cannot be wielded while you wear a shield. A shield cannot be put on while you wield one.</p>
<p class="src">src/wield.c ready_weapon() · src/do_wear.c canwearobj()</p>` },
  { id: 'cav', name: 'Caveman',
    summary: 'Starts with a club, a sling and flint stones.',
    notes: String.raw`
<h2>Missiles</h2>
<p>Firing or throwing from a stack sends a volley. Its size is rolled from 1 up to a maximum. Skill raises the maximum. A Caveman's maximum is 1 higher with sling ammunition and with spears.</p>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c multishot_class_bonus()</p>

<h2>Food</h2>
<ul>
<li>A Caveman can eat their own race without penalty. Other roles get aggravate monster and lose 2 to 5 Luck (<span class="msg">You cannibal! You will regret this!</span>).</li>
<li>Eating a dog or cat carries no penalty for a Caveman. For other roles it gives aggravate monster.</li>
<li>A tripe ration never makes a Caveman vomit. Other non-orcs vomit half the time.</li>
<li>Orcs of any role share these three exemptions.</li>
</ul>
<p class="src">src/eat.c maybe_cannibal() · src/eat.c cprefx() · src/eat.c fprefx()</p>` + GNOME_NOTES },
  { id: 'hea', name: 'Healer',
    summary: 'Starts with healing spells, a stethoscope, a wand of sleep and over 1000 gold.',
    notes: String.raw`
<h2>Healing others</h2>
<ul>
<li>The healing spells can be cast at a monster. Healing a pet gives a Healer experience points equal to the hit points restored.</li>
<li>Healing a pet or a peaceful monster adds 1 to a Healer's alignment record.</li>
</ul>
<p class="src">src/zap.c bhitm()</p>

<h2>Medicine</h2>
<ul>
<li>Applying a stethoscope to a monster shows its level, hit points and Armor Class. The first use in each of your moves takes no time.</li>
<li>A Healer's stethoscope also tells a corpse that will revive (<span class="msg">mostly dead</span>) and a statue that is a trap.</li>
<li>A potion of sickness does a Healer no harm (<span class="msg">Fortunately, you have been immunized.</span>).</li>
<li>A Healer's melee hits with a knife or scalpel do 1 more damage for every 6 monsters of that kind that have died this game, up to 3.</li>
</ul>
<p class="src">src/apply.c use_stethoscope() · src/potion.c peffect_sickness() · src/uhitm.c hmon_hitmon_weapon_melee()</p>` + GNOME_NOTES },
  { id: 'kni', name: 'Knight',
    summary: 'Starts with a pony, a lance and a long sword.',
    notes: String.raw`
<h2>Conduct</h2>
<ul>
<li>A lawful Knight who attacks a fleeing or helpless monster gets <span class="msg">You caitiff!</span> and loses 1 alignment point. Undead are exempt.</li>
<li>Choking on food gives a Knight <span class="msg">You feel like a glutton!</span> and costs 1 alignment point. Only a meal begun while Satiated can make you choke.</li>
<li>Digging a hole in a shop floor gives <span class="msg">You feel like a common thief.</span> and costs 1 alignment point.</li>
</ul>
<p class="src">src/uhitm.c check_caitiff() · src/eat.c choke() · src/shk.c shopdig()</p>

<h2>Riding and jousting</h2>
<ul>
<li>Mounting a steed with <code>#ride</code> lowers its tameness by 1 each time, except for a Knight.</li>
<li>A melee hit with a wielded lance while riding can be a joust: 20% of hits at Unskilled, 40% at Basic, 60% at Skilled and 80% at Expert. A joust adds 2d10 damage and pushes the monster back a square.</li>
<li>At Luck 0, about 1 hit in 250 with a lance while riding shatters it.</li>
<li>A shopkeeper will not let you in while you are riding.</li>
</ul>
<p class="src">src/steed.c mount_steed() · src/uhitm.c joust() · src/uhitm.c hmon_hitmon_jousting() · src/shk.c u_entered_shop()</p>

<h2>Excalibur</h2>
<p>Dipping a long sword into a fountain at experience level 5 or higher can raise Excalibur: 1 time in 6 for a Knight and 1 in 30 for other roles. Only a lawful character receives it. For anyone else the sword is cursed and the fountain disappears.</p>
<p class="src">src/fountain.c dipfountain() · Excalibur</p>

<h2>Clerical magic</h2>
<ul>
<li>Knights and Priests can <code>#turn</code> undead.</li>
<li>Metal body armor and metal helmets, gloves and boots add nothing to a Knight's failure rate for clerical spells.</li>
</ul>
<p class="src">src/pray.c doturn() · src/spell.c percent_success()</p>` },
  { id: 'mon', name: 'Monk',
    summary: 'Starts fast, with martial arts, sleep resistance and see invisible.',
    notes: String.raw`
<h2>Bare-handed fighting</h2>
<ul>
<li>A Monk with no weapon, no shield and no body armor gets +2 to-hit plus a third of their experience level.</li>
<li>Any body armor costs a Monk 20 points of to-hit. A miss it causes shows <span class="msg">Your armor is rather cumbersome...</span> Shirts and cloaks are not body armor. Dragon scale mail is.</li>
<li>A bare-handed hit does 1d4 base damage for a martial artist and 1d2 for anyone else. Martial arts skill adds 3 damage at Basic, 4 at Skilled, 6 at Expert, 7 at Master and 9 at Grand Master.</li>
<li>An unarmed hit for more than 1 damage can knock the monster back a square (<span class="msg">… staggers from your powerful strike!</span>). The chance is 1% at Basic and rises by 1% per skill level to 5% at Grand Master. Large and thick-skinned monsters are never knocked back.</li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/uhitm.c hmon_hitmon_barehands() · src/weapon.c weapon_dam_bonus() · src/uhitm.c hmon_hitmon_stagger()</p>

<h2>Kicks and thrown weapons</h2>
<ul>
<li>A martial artist's kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>) adds from 0 to half their Dexterity in damage. One kick in 3 knocks a monster that is not large back a square (<span class="msg">… reels from the blow.</span>).</li>
<li>A kick gets the martial arts bonus whatever you are wielding.</li>
<li>Every kick wakes nearby monsters.</li>
<li>A Monk's volley maximum with shuriken is 1 higher.</li>
</ul>
<p class="src">src/dokick.c kickdmg() · src/dokick.c dokick() · src/dothrow.c multishot_class_bonus()</p>

<h2>Diet</h2>
<ul>
<li>Eating meat makes a Monk <span class="msg">feel guilty</span> and costs 1 alignment point each time.</li>
<li>While Weak from hunger, a Monk exercises Wisdom. While Satiated, a Monk abuses it.</li>
</ul>
<p class="src">src/eat.c violated_vegetarian() · src/attrib.c exerper()</p>

<h2>Monsters with passive attacks</h2>
<p>These monsters respond to melee attacks, kicks included. Paralysis, cold, fire and stunning happen 2 times in 3. They need the monster to be alive and not cancelled.</p>
<table>
<thead><tr><th>Monster</th><th>What happens</th></tr></thead>
<tbody>
<tr><td><a href="#/monster/floating-eye"><span class="g c-blue">e</span> floating eye</a></td><td>A melee attack, hit or miss, paralyzes you if you can see it and it is not blind. Reflection or free action prevents it. Eating the corpse gives telepathy. The corpse is meat.</td></tr>
<tr><td><a href="#/monster/blue-jelly"><span class="g c-blue">j</span> blue jelly</a>, brown mold</td><td>Cold damage unless you resist cold. The damage heals the monster. A monster healed past its limit divides.</td></tr>
<tr><td><a href="#/monster/spotted-jelly"><span class="g c-green">j</span> spotted jelly</a>, ochre jelly, green mold, <a href="#/monster/acid-blob"><span class="g c-green">b</span> acid blob</a></td><td>Half the time you hit, acid splashes you unless you resist acid</td></tr>
<tr><td>yellow mold</td><td>Stuns you</td></tr>
<tr><td>red mold</td><td>Fire damage unless you resist fire</td></tr>
<tr><td><a href="#/monster/cockatrice"><span class="g c-yellow">c</span> cockatrice</a></td><td>Hitting it with no weapon and no gloves, or kicking it with no boots, turns you to stone</td></tr>
<tr><td><a href="#/monster/gas-spore"><span class="g c-gray">e</span> gas spore</a></td><td>Explodes for 4d6 when it dies</td></tr>
</tbody>
</table>
<p class="src">src/uhitm.c passive() · include/monsters.h MON(NAM("floating eye") · include/monsters.h MON(NAM("gas spore") · include/mondata.h define telepathic</p>

<h2>Curing stoning</h2>
<p>A lizard corpse cures <a href="#/guide/survival/stoning">stoning</a> and is meat. An acidic corpse also cures it. Acid blobs, spotted and ochre jellies and green molds are acidic and are not meat.</p>
<p class="src">src/eat.c cprefx() · include/mondata.h define vegan</p>

<h2>Casting in armor</h2>
<ul>
<li>A robe worn with no metal body armor takes 20 off a Monk's spellcasting penalty. Over metal body armor, a robe halves the armor's 20-point penalty to 10.</li>
<li>A metal helmet adds 4 to the penalty, metal gloves 6 and metal boots 2. A non-metal helmet such as an elven leather helm adds nothing.</li>
<li>A Monk starts at Basic skill in healing spells.</li>
<li>How learning and casting work is on the <a href="#/items/spellbook">Spellbooks</a> page.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/weapon.c skill_init()</p>

<h2>Cloaks, helmets and the quest artifact</h2>
<ul>
<li>A robe gives 2 AC and magic cancellation 2. An elven cloak gives 1 AC, magic cancellation 1 and stealth. Orcish and dwarvish cloaks give 0 AC and magic cancellation 1.</li>
<li>Any helmet blocks a mind flayer's tentacle attack 7 times in 8.</li>
<li>The Eyes of the Overworld are lenses. Worn, they give X-ray vision and magic resistance.</li>
</ul>
<p class="src">include/objects.h CLOAK("robe" · include/objects.h CLOAK("elven cloak" · src/uhitm.c mhitm_ad_drin() · include/artilist.h "The Eyes of the Overworld"</p>` },
  { id: 'pri', name: 'Priest',
    summary: 'Sees whether every item is blessed, uncursed or cursed.',
    notes: String.raw`
<h2>Abilities</h2>
<ul>
<li>A Priest sees whether every item is blessed, uncursed or cursed.</li>
<li>Potions of water start identified. Holy and unholy water therefore show by name.</li>
<li>Priests can <code>#turn</code> undead.</li>
</ul>
<p class="src">src/objnam.c xname_flags() · src/u_init.c u_init_role() · src/pray.c doturn()</p>` },
  { id: 'ran', name: 'Ranger',
    summary: 'Starts with a bow, 80 to 98 arrows and a cloak of displacement.',
    notes: String.raw`
<h2>Missiles</h2>
<ul>
<li>Firing or throwing from a stack sends a volley. Its size is rolled from 1 up to a maximum. Skill raises the maximum. A Ranger's maximum is 1 higher with every missile except daggers.</li>
<li>Elves have a maximum 1 higher with elven arrows from an elven bow. Orcs get the same with orcish arrows from an orcish bow. Gnomes get it with crossbow bolts.</li>
</ul>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c multishot_class_bonus()</p>

<h2>Racial kit</h2>
<p>An elven Ranger gets an elven bow, elven arrows, an elven dagger and lembas wafers. An elven cloak replaces the cloak of displacement. An orcish Ranger gets an orcish bow, orcish arrows, an orcish dagger and tripe rations. A gnomish Ranger gets a crossbow and crossbow bolts.</p>
<p class="src">src/u_init.c inv_subs[]</p>

<h2>Trees</h2>
<p>Cutting down a tree costs a Ranger 1 alignment point. It costs an elf of any role the same.</p>
<p class="src">src/dig.c dig()</p>` + GNOME_NOTES },
  { id: 'rog', name: 'Rogue',
    summary: 'Starts with stealth, a stack of daggers, a lock pick and no gold.',
    notes: String.raw`
<h2>Daggers and backstabs</h2>
<ul>
<li>A Rogue's volley maximum with thrown daggers is 1 higher.</li>
<li>A melee weapon hit on a fleeing or helpless monster you can see adds 1d(experience level) damage (<span class="msg">You strike … from behind!</span>). Blobs, floating eyes and spheres, fungi, and amorphous, noncorporeal or whirling monsters are exempt.</li>
</ul>
<p class="src">src/dothrow.c multishot_class_bonus() · src/uhitm.c backstabbable() · src/uhitm.c hmon_hitmon_weapon_melee()</p>

<h2>Locks, traps and shops</h2>
<ul>
<li>A lock pick opens a door 3 × Dexterity + 30 percent of turns for a Rogue, against 3 × Dexterity for other roles. On a box it is 4 × Dexterity + 25, against 4 × Dexterity. Credit cards get a bonus of 20.</li>
<li>Rogues have better odds of disarming traps and trapped boxes and doors.</li>
<li>Robbing a shop does not change a Rogue's alignment record.</li>
</ul>
<p class="src">src/lock.c pick_lock() · src/trap.c untrap_prob() · src/trap.c disarm_box() · src/shk.c rob_shop()</p>` },
  { id: 'sam', name: 'Samurai',
    summary: 'Starts fast, with a katana, a bow and splint mail.',
    notes: String.raw`
<h2>Honor</h2>
<ul>
<li>Attacking a peaceful monster gives <span class="msg">You dishonorably attack the innocent!</span> and costs 1 alignment point.</li>
<li>Hitting with a poisoned weapon gives <span class="msg">You dishonorably use a poisoned weapon!</span> and costs 1 alignment point.</li>
<li>Digging up a grave gives <span class="msg">You disturb the honorable dead!</span> and costs 1 alignment point.</li>
</ul>
<p class="src">src/uhitm.c check_caitiff() · src/uhitm.c hmon_hitmon_poison() · src/dig.c dig_up_grave()</p>

<h2>Bow and bare hands</h2>
<ul>
<li>A Samurai gets +1 to-hit with any bow and +2 with a yumi.</li>
<li>Ya fired from a yumi do 1 more damage. A volley of them can hold 1 more.</li>
<li>Bare-handed hits use martial arts, with 1d4 base damage.</li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/uhitm.c hmon_hitmon_weapon_melee() · src/dothrow.c multishot_class_bonus() · include/skills.h define martial_bonus</p>

<h2>Japanese names</h2>
<p>A Samurai sees 13 items under Japanese names. A short sword is a wakizashi, a food ration is gunyoki, a lock pick is an osaku and a helmet is a kabuto. The ones that are not magical start identified.</p>
<p class="src">src/objnam.c Japanese_items[] · src/u_init.c switch to Japanese names</p>` },
  { id: 'tou', name: 'Tourist',
    summary: 'Starts with gold, magic mapping scrolls, an expensive camera and a Hawaiian shirt.',
    notes: String.raw`
<h2>Shops</h2>
<ul>
<li>Below experience level 15, shopkeepers charge a Tourist a third more. When buying from a Tourist, they offer a third of an item's base price instead of half.</li>
<li>The same applies to anyone whose shirt shows with no body armor or cloak over it, and to anyone wearing a dunce cap. See <a href="#/identify/price">Identify by price</a>.</li>
</ul>
<p class="src">src/shk.c get_cost() · src/shk.c set_cost()</p>

<h2>Experience</h2>
<ul>
<li>Arriving on a level for the first time gives a Tourist experience points equal to the level's difficulty.</li>
<li>Photographing a kind of monster for the first time with the expensive camera gives the experience points for killing one. The starting pet does not count.</li>
<li>Applying the camera at a monster can blind it.</li>
</ul>
<p class="src">src/do.c goto_level() · src/mon.c see_monster_closeup() · src/apply.c use_camera()</p>` },
  { id: 'val', name: 'Valkyrie',
    summary: 'Starts with cold resistance, a spear and a small shield.',
    notes: String.raw`
<h2>Mjollnir</h2>
<p>Mjollnir is an artifact war hammer. It has to be wielded to be thrown. Throwing it takes Strength 25. Thrown by a Valkyrie, it flies back 99 times in 100. Unless she is blind, confused, stunned, hallucinating or fumbling, it then lands in her hand 99 times in 100.</p>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c throwit() · Mjollnir</p>` },
  { id: 'wiz', name: 'Wizard',
    summary: 'Starts with force bolt, a cloak of magic resistance and random magic items.',
    notes: String.raw`
<h2>Spellbooks</h2>
<ul>
<li>A Wizard knows level 1 spellbooks of every school from the start. Basic skill in a school identifies its books up to level 3, Skilled up to level 5 and Expert up to level 7.</li>
<li>When reading an uncursed spellbook could fail, a Wizard is asked first (<span class="msg">This spellbook is difficult to comprehend. Continue?</span>). Other roles get no warning.</li>
</ul>
<p class="src">src/spell.c skill_based_spellbook_id() · src/spell.c study_book()</p>

<h2>Power and gear</h2>
<ul>
<li>A Wizard below Stressed regains energy about every (38 − level) ÷ 2 turns. Other roles take (38 − level) × 2 ÷ 3 turns.</li>
<li>A cornuthaum gives a Wizard clairvoyance and +1 Charisma. On anyone else it blocks clairvoyance and costs 1 Charisma.</li>
<li>Wielding a quarterstaff takes 3 off the spellcasting penalty for any role.</li>
</ul>
<p class="src">src/allmain.c regen_pw() · src/do_wear.c Helmet_on() · src/worn.c CORNUTHAUM · src/spell.c percent_success()</p>` + GNOME_NOTES }
];
